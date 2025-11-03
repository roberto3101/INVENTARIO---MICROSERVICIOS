import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import styles from './Sidebar.module.css';

const Sidebar = () => {
  const { isAdmin } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard', roles: ['all'] },
    { path: '/products', icon: '📦', label: 'Productos', roles: ['all'] },
    { path: '/categories', icon: '📁', label: 'Categorías', roles: ['all'] },
    { path: '/movements', icon: '🔄', label: 'Movimientos', roles: ['all'] },
    { path: '/users', icon: '👥', label: 'Usuarios', roles: ['ADMINISTRADOR'] },
  ];

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
      <button className={styles.toggleBtn} onClick={toggleSidebar}>
        {isCollapsed ? '☰' : '✕'}
      </button>

      <div className={styles.sidebarContent}>
        {menuItems.map((item) => {
          if (item.roles[0] !== 'all' && !isAdmin()) {
            return null;
          }

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                isActive ? `${styles.menuItem} ${styles.active}` : styles.menuItem
              }
              title={item.label}
            >
              <span className={styles.icon}>{item.icon}</span>
              {!isCollapsed && <span className={styles.label}>{item.label}</span>}
            </NavLink>
          );
        })}
      </div>
    </aside>
  );
};

export default Sidebar;