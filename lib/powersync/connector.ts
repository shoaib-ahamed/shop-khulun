import { PowerSyncBackendConnector, AbstractPowerSyncDatabase } from '@powersync/web';
import { createClient } from '@/lib/supabase/client';

export class SupabaseConnector implements PowerSyncBackendConnector {
    readonly client = createClient();

    async fetchCredentials() {
        const { data: { session }, error } = await this.client.auth.getSession();
        if (!session || error) {
            // If no session, we might want to throw or return null depending on auth state
            // For now, assuming authenticated access is required
            throw new Error(`Could not fetch Supabase credentials: ${error?.message || 'No session'}`);
        }

        return {
            endpoint: process.env.NEXT_PUBLIC_POWERSYNC_URL || 'https://foo.powersync.journeyapps.com', // Replace with actual URL or env var
            token: session.access_token,
        };
    }

    async uploadData(database: AbstractPowerSyncDatabase) {
        const transaction = await database.getNextCrudTransaction();
        if (!transaction) return;

        try {
            for (const operation of transaction.crud) {
                const { op, table, id, opData } = operation;

                // Handle different operations
                if (op === 'PUT') {
                    // Upsert (Insert or Replace)
                    const { error } = await this.client
                        .from(table)
                        .upsert({ ...opData, id });
                    if (error) throw error;
                } else if (op === 'PATCH') {
                    // Update
                    const { error } = await this.client
                        .from(table)
                        .update(opData)
                        .eq('id', id);
                    if (error) throw error;
                } else if (op === 'DELETE') {
                    // Delete
                    const { error } = await this.client
                        .from(table)
                        .delete()
                        .eq('id', id);
                    if (error) throw error;
                }
            }
            await transaction.complete();
        } catch (ex) {
            console.error('PowerSync upload error:', ex);
            // Do not complete transaction so it retries
        }
    }
}
