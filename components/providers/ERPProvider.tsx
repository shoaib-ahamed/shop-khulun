// ERPProvider wraps PowerSync for ERP routes (dashboard, orders, etc.)
'use client';

import React, { useEffect } from 'react';
import { PowerSyncContext } from '@powersync/react';
import { powersync, initPowerSync } from '@/lib/powersync/client';

export const ERPProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    useEffect(() => {
        initPowerSync();
    }, []);

    return (
        <PowerSyncContext.Provider value={powersync}>
            {children}
        </PowerSyncContext.Provider>
    );
};

export default ERPProvider;
