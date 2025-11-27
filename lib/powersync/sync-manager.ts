import { PowerSyncDatabase } from '@powersync/web';
import { AppSchema, POWERSYNC_URL } from './config';
import { createClient } from '@/lib/supabase/client';
import { AbstractPowerSyncDatabase, PowerSyncBackendConnector, PowerSyncCredentials } from '@powersync/web';

class SupabaseConnector implements PowerSyncBackendConnector {
    constructor() { }

    async fetchCredentials(): Promise<PowerSyncCredentials | null> {
        const supabase = createClient();
        const {
            data: { session },
        } = await supabase.auth.getSession();

        if (!session) return null;

        return {
            endpoint: POWERSYNC_URL,
            token: session.access_token,
        };
    }

    async uploadData(database: AbstractPowerSyncDatabase): Promise<void> {
        // TODO: Implement upload logic
        console.log('Upload data called');
    }
}

export class PowerSyncManager {
    db: PowerSyncDatabase;
    connector: SupabaseConnector;

    constructor() {
        this.db = new PowerSyncDatabase({
            schema: AppSchema,
            database: {
                dbFilename: 'shop_khulun_db.sqlite',
            },
        });
        this.connector = new SupabaseConnector();
    }

    async init() {
        await this.db.init();
        await this.connect();
    }

    async connect() {
        await this.db.connect(this.connector);
    }

    async disconnect() {
        await this.db.disconnect();
    }
}

export const powerSync = new PowerSyncManager();