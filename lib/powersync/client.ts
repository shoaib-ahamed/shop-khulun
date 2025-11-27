import { PowerSyncDatabase } from '@powersync/web';
import { schema } from './schema';
import { SupabaseConnector } from './connector';

export const powersync = new PowerSyncDatabase({
    schema,
    database: {
        dbFilename: 'shop_korun.db',
    },
});

export const connector = new SupabaseConnector();

export const initPowerSync = async () => {
    await powersync.connect(connector);
};

export default powersync;
