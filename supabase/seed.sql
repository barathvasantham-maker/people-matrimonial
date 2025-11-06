-- Seed script for diverse Indian matrimonial profiles
-- This creates 200 profiles across major Indian cities with varied demographics

-- First, create test users (50 regular users + 10 agents)
-- Note: In production, these would be created through auth.users via signup
-- For seed data, we'll create users in the public.users table directly

DO $$
DECLARE
  user_ids uuid[] := ARRAY[
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()
  ];
  agent_ids uuid[] := ARRAY[
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(),
    gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()
  ];
  
  cities text[] := ARRAY['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Surat', 'Kochi', 'Chandigarh', 'Indore', 'Coimbatore'];
  states text[] := ARRAY['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Telangana', 'Maharashtra', 'Gujarat', 'Rajasthan', 'Uttar Pradesh', 'Gujarat', 'Kerala', 'Punjab', 'Madhya Pradesh', 'Tamil Nadu'];
  religions text[] := ARRAY['Hindu', 'Muslim', 'Christian', 'Sikh', 'Buddhist', 'Jain'];
  hindu_castes text[] := ARRAY['Brahmin', 'Kshatriya', 'Vaishya', 'Rajput', 'Reddy', 'Nair', 'Gowda', 'Maratha', 'Jat', 'Patel', 'Yadav', 'Scheduled Caste', 'Scheduled Tribe'];
  muslim_castes text[] := ARRAY['Sunni', 'Shia', 'Ansari', 'Sheikh', 'Syed'];
  christian_castes text[] := ARRAY['Catholic', 'Protestant', 'Syrian Christian', 'CSI', 'Pentecostal'];
  sikh_castes text[] := ARRAY['Jat Sikh', 'Ramgarhia', 'Khatri', 'Arora'];
  languages text[] := ARRAY['Hindi', 'English', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Marathi', 'Bengali', 'Gujarati', 'Punjabi', 'Odia', 'Urdu'];
  professions text[] := ARRAY['Software Engineer', 'Doctor', 'Teacher', 'Business Owner', 'Chartered Accountant', 'Civil Engineer', 'Lawyer', 'Banker', 'Government Employee', 'Marketing Manager', 'HR Manager', 'Architect', 'Designer', 'Consultant', 'Sales Manager', 'Data Analyst', 'Product Manager', 'Entrepreneur', 'Professor', 'Pharmacist'];
  income_ranges text[] := ARRAY['3-5 Lakhs', '5-7 Lakhs', '7-10 Lakhs', '10-15 Lakhs', '15-20 Lakhs', '20-30 Lakhs', '30-50 Lakhs', '50+ Lakhs'];
  education_levels text[] := ARRAY['B.Tech', 'M.Tech', 'MBBS', 'B.Com', 'M.Com', 'MBA', 'BBA', 'BA', 'MA', 'B.Sc', 'M.Sc', 'BCA', 'MCA', 'LLB', 'B.Pharm', 'PhD', 'Diploma'];
  
  i integer;
  profile_id uuid;
  current_user_id uuid;
  current_agent_id uuid;
  city_idx integer;
  religion text;
  caste text;
  gender text;
  privacy_val text;
BEGIN
  -- Insert regular users
  FOR i IN 1..60 LOOP
    INSERT INTO public.users (id, email, role, phone, country)
    VALUES (
      user_ids[i],
      'user' || i || '@example.com',
      'user',
      '+919' || lpad((floor(random() * 1000000000)::bigint)::text, 9, '0'),
      'IN'
    );
  END LOOP;
  
  -- Insert agent users
  FOR i IN 1..10 LOOP
    INSERT INTO public.users (id, email, role, phone, country)
    VALUES (
      agent_ids[i],
      'agent' || i || '@example.com',
      'agent',
      '+919' || lpad((floor(random() * 1000000000)::bigint)::text, 9, '0'),
      'IN'
    );
    
    -- Create wallet for each agent
    INSERT INTO public.wallets (owner_id, owner_type, currency, balance_minor_units)
    VALUES (agent_ids[i], 'agent', 'INR', floor(random() * 50000)::integer);
  END LOOP;
  
  -- Create 200 diverse profiles
  FOR i IN 1..200 LOOP
    profile_id := gen_random_uuid();
    city_idx := (i % 15) + 1;
    
    -- Randomly assign user ownership or agent management
    IF random() < 0.7 THEN
      -- User-owned (70%)
      current_user_id := user_ids[(i % 60) + 1];
      current_agent_id := NULL;
    ELSE
      -- Agent-managed (30%)
      current_user_id := user_ids[(i % 60) + 1];
      current_agent_id := agent_ids[(i % 10) + 1];
    END IF;
    
    -- Select religion and appropriate caste
    religion := religions[(i % 6) + 1];
    IF religion = 'Hindu' THEN
      caste := hindu_castes[(i % 13) + 1];
    ELSIF religion = 'Muslim' THEN
      caste := muslim_castes[(i % 5) + 1];
    ELSIF religion = 'Christian' THEN
      caste := christian_castes[(i % 5) + 1];
    ELSIF religion = 'Sikh' THEN
      caste := sikh_castes[(i % 4) + 1];
    ELSE
      caste := NULL;
    END IF;
    
    -- Alternate gender
    gender := CASE WHEN i % 2 = 0 THEN 'male' ELSE 'female' END;
    
    -- 20% blurred, 10% private, 70% public
    IF random() < 0.2 THEN
      privacy_val := 'blurred';
    ELSIF random() < 0.125 THEN
      privacy_val := 'private';
    ELSE
      privacy_val := 'public';
    END IF;
    
    INSERT INTO public.profiles (
      id,
      owner_user_id,
      managed_by_agent_id,
      status,
      gender,
      date_of_birth,
      height_cm,
      marital_status,
      privacy,
      religion,
      caste,
      mother_tongue,
      languages,
      education,
      profession,
      income_range,
      country,
      state,
      city,
      about,
      contact_phone,
      contact_email,
      contact_whatsapp
    ) VALUES (
      profile_id,
      current_user_id,
      current_agent_id,
      'active',
      gender::gender,
      CURRENT_DATE - (INTERVAL '1 year' * (22 + (i % 15))),
      150 + (i % 40),
      CASE WHEN i % 10 = 0 THEN 'divorced'::marital_status WHEN i % 20 = 0 THEN 'widowed'::marital_status ELSE 'never_married'::marital_status END,
      privacy_val::privacy_level,
      religion,
      caste,
      languages[(i % 12) + 1],
      ARRAY[languages[(i % 12) + 1], languages[((i + 1) % 12) + 1]],
      education_levels[(i % 17) + 1],
      professions[(i % 20) + 1],
      income_ranges[(i % 8) + 1],
      'IN',
      states[city_idx],
      cities[city_idx],
      'Looking for a life partner who shares similar values and interests. Family-oriented and career-focused individual seeking meaningful connection.',
      '+919' || lpad((floor(random() * 1000000000)::bigint)::text, 9, '0'),
      'user' || i || '_contact@example.com',
      '+919' || lpad((floor(random() * 1000000000)::bigint)::text, 9, '0')
    );
  END LOOP;
  
  -- Create 300 contact unlocks to populate dashboards
  -- These represent historical transactions
  DECLARE
    profile_ids uuid[];
    unlock_buyer_id uuid;
    unlock_profile_id uuid;
    price integer;
  BEGIN
    -- Get all profile IDs
    SELECT ARRAY_AGG(id) INTO profile_ids FROM public.profiles LIMIT 200;
    
    FOR i IN 1..300 LOOP
      unlock_buyer_id := user_ids[(i % 60) + 1];
      unlock_profile_id := profile_ids[(i % 200) + 1];
      price := 9900; -- ₹99 in minor units
      
      -- Skip if buyer is viewing their own profile
      CONTINUE WHEN EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = unlock_profile_id 
        AND owner_user_id = unlock_buyer_id
      );
      
      -- Create payment metadata
      INSERT INTO public.payments_meta (
        order_id,
        buyer_user_id,
        profile_id,
        amount_minor_units,
        currency
      ) VALUES (
        'order_seed_' || i || '_' || floor(random() * 1000000)::text,
        unlock_buyer_id,
        unlock_profile_id,
        price,
        'INR'
      ) ON CONFLICT DO NOTHING;
      
      -- Create contact unlock
      INSERT INTO public.contact_unlocks (
        buyer_user_id,
        profile_id,
        provider,
        payment_order_id,
        payment_receipt_id,
        price_minor_units,
        currency,
        status,
        unlocked_at,
        created_at
      ) VALUES (
        unlock_buyer_id,
        unlock_profile_id,
        'razorpay'::payment_provider,
        'order_seed_' || i || '_' || floor(random() * 1000000)::text,
        'pay_seed_' || i || '_' || floor(random() * 1000000)::text,
        price,
        'INR',
        'success'::payment_status,
        CURRENT_TIMESTAMP - (INTERVAL '1 day' * floor(random() * 90)::integer),
        CURRENT_TIMESTAMP - (INTERVAL '1 day' * floor(random() * 90)::integer)
      ) ON CONFLICT DO NOTHING;
      
      -- Credit agent commission if profile is agent-managed
      DECLARE
        agent_wallet_id uuid;
        commission_amount integer;
      BEGIN
        SELECT w.id, (p.price_minor_units * 0.3)::integer
        INTO agent_wallet_id, commission_amount
        FROM public.profiles p
        JOIN public.wallets w ON w.owner_id = p.managed_by_agent_id
        WHERE p.id = unlock_profile_id 
        AND p.managed_by_agent_id IS NOT NULL;
        
        IF agent_wallet_id IS NOT NULL THEN
          -- Add commission transaction
          INSERT INTO public.wallet_txns (
            wallet_id,
            direction,
            amount_minor_units,
            source,
            reference_id,
            note,
            created_at
          ) VALUES (
            agent_wallet_id,
            'credit'::txn_direction,
            commission_amount,
            'contact_unlock'::txn_source,
            unlock_profile_id,
            'Commission from contact unlock',
            CURRENT_TIMESTAMP - (INTERVAL '1 day' * floor(random() * 90)::integer)
          );
          
          -- Update wallet balance
          UPDATE public.wallets
          SET balance_minor_units = balance_minor_units + commission_amount
          WHERE id = agent_wallet_id;
        END IF;
      EXCEPTION
        WHEN OTHERS THEN
          -- Skip commission if any error
          NULL;
      END;
    END LOOP;
  END;
  
  -- Create some profile views for analytics
  DECLARE
    profile_ids uuid[];
    viewer_id uuid;
    viewed_profile_id uuid;
  BEGIN
    SELECT ARRAY_AGG(id) INTO profile_ids FROM public.profiles LIMIT 200;
    
    FOR i IN 1..500 LOOP
      viewer_id := user_ids[(i % 60) + 1];
      viewed_profile_id := profile_ids[(i % 200) + 1];
      
      INSERT INTO public.profile_views (
        viewer_user_id,
        profile_id,
        viewed_at
      ) VALUES (
        viewer_id,
        viewed_profile_id,
        CURRENT_TIMESTAMP - (INTERVAL '1 day' * floor(random() * 60)::integer)
      );
    END LOOP;
  EXCEPTION
    WHEN OTHERS THEN
      NULL;
  END;
  
END $$;
