import React, { Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RouteLoading } from './RouteLoading';
import { paths } from './paths';
import {
  AdminInventoryPage,
  AdminLayout,
  AdminSpeciesPage,
  AdminTanksPage,
  Dashboard,
  ManagementModule,
  StaffManagementPage,
} from './route-pages/admin';

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<RouteLoading />}>{element}</Suspense>
);

export const adminRoutes: RouteObject[] = [
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        path: paths.admin,
        element: withSuspense(<AdminLayout />),
        children: [
          { index: true, element: withSuspense(<Dashboard />) },
          { path: 'species', element: withSuspense(<AdminSpeciesPage />) },
          { path: 'tanks', element: withSuspense(<AdminTanksPage />) },
          { path: 'inventory', element: withSuspense(<AdminInventoryPage />) },
          { path: 'customers', element: withSuspense(<ManagementModule module="customers" />) },
          { path: 'orders', element: withSuspense(<ManagementModule module="orders" />) },
          { path: 'staff', element: withSuspense(<StaffManagementPage />) },
          { path: 'reports', element: withSuspense(<ManagementModule module="reports" />) },
        ],
      },
    ],
  },
];
