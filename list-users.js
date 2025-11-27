const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function listUsers() {
    console.log('Listing all users in public.users...');

    const { data: users, error } = await supabase
        .from('users')
        .select('*');

    if (error) {
        console.error('Error fetching users:', error);
    } else {
        console.log(`Found ${users.length} users in 'users':`);
        users.forEach(u => {
            console.log(`- ID: ${u.id}, Email: ${u.email}, Name: ${u.name}, Tenant: ${u.tenant_id}`);
        });
    }

    console.log('\nListing all profiles in public.user_profiles...');
    const { data: profiles, error: profileError } = await supabase
        .from('user_profiles')
        .select('*');

    if (profileError) {
        console.error('Error fetching user_profiles:', profileError.message);
    } else {
        console.log(`Found ${profiles.length} profiles in 'user_profiles':`);
        profiles.forEach(p => {
            console.log(`- ID: ${p.id}, Email: ${p.email}, Name: ${p.full_name}, Tenant: ${p.tenant_id}`);
        });
    }
}

listUsers();
