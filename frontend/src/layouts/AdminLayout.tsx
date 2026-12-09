import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { BarChart3, Boxes, Fish, Layers, LayoutDashboard, LogOut, ShoppingBag, UserCheck, Users } from 'lucide-react';
import { apiConfig } from '../services/apiConfig';
import { ThemeToggle } from '../components/ThemeToggle';
import { SkipLink } from '../components/SkipLink';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/management/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Species & breeding', path: '/admin/species', icon: Fish },
    { label: 'Tank management', path: '/admin/tanks', icon: Layers },
    { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Orders & enquiries', path: '/admin/orders', icon: ShoppingBag },
    { label: 'Staff', path: '/admin/staff', icon: UserCheck },
    { label: 'Reports', path: '/admin/reports', icon: BarChart3 },
  ];

  return (
    <div className="management-shell">
      <SkipLink targetId="workspace-main" />
      {/* Sidebar */}
      <aside className="management-sidebar">
        <div>
          <div className="management-brand-wrap">
            <div className="brand-mark">PA</div>
            <div className="management-brand-name"><h1>Piyush Aquatic</h1><span>Farm management</span></div>
          </div>

          <nav className="management-nav" aria-label="Administrator navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/admin'}
                  className={({ isActive }) => `management-nav-link${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="management-user">
          <span className="management-user-icon"><UserCheck size={18} /></span>
          <span className="management-user-details"><b>{user?.name}</b><small>ADMIN · Full access</small></span>
          <button type="button" aria-label="Sign out" onClick={handleLogout}><LogOut size={17} /></button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="management-main">
        {/* Top Header */}
        <header className="management-header">
          <div><span className="eyebrow">ADMINISTRATOR WORKSPACE</span><strong>Management operations</strong></div>
          <div className="management-header-actions"><span className="demo-pill">{apiConfig.isMockMode ? 'DEMO DATA' : 'API MODE'}</span><ThemeToggle /><button type="button" className="management-mobile-logout" onClick={handleLogout}><LogOut size={16} /><span>Sign out</span></button></div>
        </header>

        {/* Page Content */}
        <main id="workspace-main" className="management-content" tabIndex={-1}>
          <div className="demo-banner">
            {apiConfig.isMockMode
              ? 'Entries are saved in this browser only. No live farm backend is connected.'
              : 'Species, breeding, stock, staff, customer accounts, and customer enquiries use the backend. Other operational modules remain demo data.'}
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
};