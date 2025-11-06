-- Create storage buckets for profile photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('profile-photos-original', 'profile-photos-original', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('profile-photos-public', 'profile-photos-public', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- RLS policies for profile-photos-original (private originals)
CREATE POLICY "Users can upload their own profile photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'profile-photos-original' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own original photos"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'profile-photos-original' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Admins can view all original photos"
  ON storage.objects
  FOR SELECT
  USING (
    bucket_id = 'profile-photos-original' AND
    is_admin(auth.uid())
  );

-- RLS policies for profile-photos-public (processed/blurred)
CREATE POLICY "Authenticated users can view public photos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'profile-photos-public');

CREATE POLICY "Service role can manage public photos"
  ON storage.objects
  FOR ALL
  USING (bucket_id = 'profile-photos-public');