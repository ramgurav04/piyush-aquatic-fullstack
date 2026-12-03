import { lazy } from 'react';

export const StaffLayout = lazy(() => import('@/layouts/StaffLayout').then((m) => ({ default: m.StaffLayout })));
export const StaffTasksPage = lazy(() => import('@/pages/StaffTasksPage').then((m) => ({ default: m.StaffTasksPage })));
export const ManagementModule = lazy(() => import('@/pages/ManagementModule').then((m) => ({ default: m.ManagementModule })));
