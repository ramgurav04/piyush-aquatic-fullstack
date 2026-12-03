import { lazy } from 'react';

export const AdminLayout = lazy(() => import('@/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })));
export const Dashboard = lazy(() => import('@/pages/Dashboard').then((m) => ({ default: m.Dashboard })));
export const ManagementModule = lazy(() => import('@/pages/ManagementModule').then((m) => ({ default: m.ManagementModule })));
export const AdminSpeciesPage = lazy(() => import('@/pages/AdminSpeciesPage').then((m) => ({ default: m.AdminSpeciesPage })));
export const AdminInventoryPage = lazy(() => import('@/pages/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })));
export const AdminTanksPage = lazy(() => import('@/pages/AdminTanksPage').then((m) => ({ default: m.AdminTanksPage })));
export const StaffManagementPage = lazy(() => import('@/pages/StaffManagementPage').then((m) => ({ default: m.StaffManagementPage })));
