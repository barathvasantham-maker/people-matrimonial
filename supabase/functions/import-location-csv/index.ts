import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { type, data } = await req.json();
    console.log(`Importing ${type} data, ${data.length} rows`);

    if (type === 'districts') {
      // Expected format: [{ state_name, district_name }]
      const results = [];
      
      for (const row of data) {
        // Find state by name
        const { data: state, error: stateError } = await supabase
          .from('states')
          .select('id')
          .eq('name', row.state_name)
          .single();

        if (stateError || !state) {
          results.push({ row, error: `State not found: ${row.state_name}` });
          continue;
        }

        // Insert district
        const { error: districtError } = await supabase
          .from('districts')
          .insert({
            state_id: state.id,
            name: row.district_name,
            is_active: true
          });

        if (districtError) {
          results.push({ row, error: districtError.message });
        } else {
          results.push({ row, success: true });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          imported: results.filter(r => r.success).length,
          failed: results.filter(r => r.error).length,
          results 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } 
    else if (type === 'local_bodies') {
      // Expected format: [{ state_name, district_name, local_body_name, type, pin_code }]
      const results = [];
      
      for (const row of data) {
        // Find state
        const { data: state, error: stateError } = await supabase
          .from('states')
          .select('id')
          .eq('name', row.state_name)
          .single();

        if (stateError || !state) {
          results.push({ row, error: `State not found: ${row.state_name}` });
          continue;
        }

        // Find district
        const { data: district, error: districtError } = await supabase
          .from('districts')
          .select('id')
          .eq('state_id', state.id)
          .eq('name', row.district_name)
          .single();

        if (districtError || !district) {
          results.push({ row, error: `District not found: ${row.district_name}` });
          continue;
        }

        // Insert local body
        const { error: localBodyError } = await supabase
          .from('local_bodies')
          .insert({
            district_id: district.id,
            name: row.local_body_name,
            type: row.type,
            pin_code: row.pin_code || null,
            is_active: true
          });

        if (localBodyError) {
          results.push({ row, error: localBodyError.message });
        } else {
          results.push({ row, success: true });
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          imported: results.filter(r => r.success).length,
          failed: results.filter(r => r.error).length,
          results 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } else {
      throw new Error('Invalid import type. Must be "districts" or "local_bodies"');
    }
  } catch (error) {
    console.error('Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
