const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUser() {
    const userId = 'c993fe01-1c2a-48d4-801f-4e7ad95ba107';

    console.log(`Checking user ${userId}...`);

    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.log('User query result:', error.message);
    } else {
        console.log('User found:', user);
    }

    console.log('Checking recent tenants...');
    const { data: tenants, error: tenantError } = await supabase
        .from('tenants')
        .select('id, name_en, subdomain, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

    if (tenantError) {
        console.error('Error fetching tenants:', tenantError);
    } else {
        console.log('Recent tenants:', tenants);
    }
}

checkUser();
