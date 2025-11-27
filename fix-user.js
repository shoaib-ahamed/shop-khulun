const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixUser() {
    const userId = 'c993fe01-1c2a-48d4-801f-4e7ad95ba107';
    const tenantId = 'b46eceaf-5243-4b76-a9e1-24b822c894fc'; // mystore

    console.log(`Creating user ${userId} for tenant ${tenantId}...`);

    const { data, error } = await supabase
        .from('users')
        .insert({
            id: userId,
            tenant_id: tenantId,
            role: 'owner',
            email: 'manual_fix@example.com', // Placeholder
            name: 'Manual Fix User',
            phone: '01700000000' // Placeholder
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating user:', error);
    } else {
        console.log('User created successfully:', data);
    }
}

fixUser();
