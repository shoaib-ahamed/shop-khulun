const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTestUser() {
    const email = 'shoaibahamedshafi@gmail.com';

    // We can't query auth.users directly with the JS client easily without admin API, 
    // but we can check public.users if the record exists there.
    const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

    if (user) {
        console.log(`User found in public.users: ID=${user.id}, Email=${user.email}`);
    } else {
        console.log('User not found in public.users');
    }
}

checkTestUser();
