import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';
import type { SidebarData } from '../../Type/type';
import { logoutUser } from '../../services/authservices';
import useAuthStore from '../../store/authstore';

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {refreshToken, clearTokens}= useAuthStore(); 

  const navItems: SidebarData[] = [
    { icon: '☑', label: 'Dashboard', path: '/' },
    { icon: '🗒', label: 'All Notes', path: '/notes' },
    { icon: '🖄', label: 'Shared', path: '/notes/shared' },
    { icon: '📓', label: 'Send Email', path: '/notes/sendemail' },
    { icon: '🗠', label: 'Statistics', path: '/notes/statistics' },
  ];

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await logoutUser(refreshToken);
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearTokens();
      navigate('/login');
    }
  };


  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <div>
            <h3>Notes App</h3>
            <p>Personal Workspace</p>
          </div>
        </div>

        <button className="new-note-btn" onClick={() => navigate('/notes/create')}>
          + New Note
        </button>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <div
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div
          className="nav-item"
          onClick={() => navigate('/files')}
        >
          <span>Files Upload</span>
        </div>

        <div className="nav-item logout" onClick={handleLogout}>
          <span>Logout</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;