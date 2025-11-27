'use client';
import React from 'react';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import ErrorBoundary from '../ErrorBoundary';
// import ErrorBoundary from '@/co';
import { useDashboardStats } from '@/hooks/queries/useDashboard';


export const DashboardShell: React.FC = () => {
    const { data: stats, isLoading, error } = useDashboardStats();

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton height={30} />
                <Skeleton height={30} />
                <Skeleton height={30} />
                <Skeleton height={30} />
            </div>
        );
    }

    if (error) {
        return <div className="text-red-500">Error loading dashboard: {error.message}</div>;
    }

    return (
        <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white rounded shadow">
                <h3 className="font-bold">Today's Sales</h3>
                <p>{stats?.today_sales ?? 0} BDT</p>
            </div>
            <div className="p-4 bg-white rounded shadow">
                <h3 className="font-bold">Pending Orders</h3>
                <p>{stats?.pending_orders ?? 0}</p>
            </div>
            <div className="p-4 bg-white rounded shadow">
                <h3 className="font-bold">Low Stock Products</h3>
                <p>{stats?.low_stock_products ?? 0}</p>
            </div>
            <div className="p-4 bg-white rounded shadow">
                <h3 className="font-bold">New Customers Today</h3>
                <p>{stats?.new_customers_today ?? 0}</p>
            </div>
        </div>
    );
};

export default function DashboardWrapper() {
    return (
        <ErrorBoundary>
            <DashboardShell />
        </ErrorBoundary>
    );
}
