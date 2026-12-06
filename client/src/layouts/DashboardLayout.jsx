import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { FaBars } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const roleTitle =
    user?.role === 'patient'
      ? 'Patient Portal'
      : user?.role === 'doctor'
      ? 'Physician Portal'
      : user?.role === 'admin'
      ? 'Administrator Portal'
      : 'Receptionist Console';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--slate-50)' }}>
      <Navbar />

      {/* Mobile Sidebar Bar */}
      <div className="sidebar-mobile-bar">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="btn btn-secondary btn-sm"
          aria-label="Open portal navigation menu"
        >
          <FaBars aria-hidden="true" />
          <span>Portal Menu</span>
        </button>
        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0f766e' }}>
          {roleTitle}
        </span>
      </div>

      <div className="dashboard-shell">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="dashboard-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
