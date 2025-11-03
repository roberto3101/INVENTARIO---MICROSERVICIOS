import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import styles from './Navbar.module.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContent}>
        <div className={styles.navbarLeft}>
          <h2 className={styles.logo}>📦 Sistema de Inventario</h2>
        </div>
        
        <div className={styles.navbarRight}>
          <span className={styles.userName}>
            👤 {user?.full_name}
          </span>
          <span className={styles.userRole}>
            {user?.role}
          </span>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;