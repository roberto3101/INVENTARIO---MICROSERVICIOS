import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';
import productService from '../services/productService';
import movementService from '../services/movementService';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockProducts: 0,
    todayMovements: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Obtener productos
      const productsRes = await productService.getAll();
      const allProducts = productsRes.data?.products || [];
      
      // Obtener productos con stock bajo
      const lowStockRes = await productService.getLowStock();
      const lowStock = lowStockRes.data?.products || [];
      
      // Obtener resumen de movimientos
      const summaryRes = await movementService.getSummary();
      const summary = summaryRes.data?.summary || {};

      setStats({
        totalProducts: allProducts.length,
        lowStockProducts: lowStock.length,
        todayMovements: (summary.total_entradas || 0) + (summary.total_salidas || 0),
      });

      setLowStockProducts(lowStock.slice(0, 5)); // Solo mostrar los primeros 5
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.dashboardContainer}>
      <Navbar />
      <Sidebar />
      
      <main className={styles.mainContent}>
        <div className={styles.dashboardHeader}>
          <h1>Bienvenido, {user?.full_name} 👋</h1>
          <p>Dashboard del Sistema de Inventario</p>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando datos...</div>
        ) : (
          <>
            {/* Cards de Estadísticas */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>📦</div>
                <div className={styles.statInfo}>
                  <h3>{stats.totalProducts}</h3>
                  <p>Total Productos</p>
                </div>
              </div>

              <div className={`${styles.statCard} ${styles.warning}`}>
                <div className={styles.statIcon}>⚠️</div>
                <div className={styles.statInfo}>
                  <h3>{stats.lowStockProducts}</h3>
                  <p>Stock Bajo</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🔄</div>
                <div className={styles.statInfo}>
                  <h3>{stats.todayMovements}</h3>
                  <p>Movimientos Hoy</p>
                </div>
              </div>
            </div>

            {/* Productos con Stock Bajo */}
            {lowStockProducts.length > 0 && (
              <div className={styles.lowStockSection}>
                <div className={styles.sectionHeader}>
                  <h2>⚠️ Productos con Stock Bajo</h2>
                  <Link to="/products" className={styles.viewAllLink}>
                    Ver todos →
                  </Link>
                </div>

                <div className={styles.tableContainer}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Stock Actual</th>
                        <th>Stock Mínimo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lowStockProducts.map((product) => (
                        <tr key={product.id}>
                          <td>{product.code}</td>
                          <td>{product.name}</td>
                          <td>{product.category_name}</td>
                          <td>
                            <span className={styles.stockBadge}>
                              {product.stock_current}
                            </span>
                          </td>
                          <td>{product.stock_min}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Accesos Rápidos */}
            <div className={styles.quickActions}>
              <h2>Accesos Rápidos</h2>
              <div className={styles.actionsGrid}>
                <Link to="/products" className={styles.actionCard}>
                  <span className={styles.actionIcon}>📦</span>
                  <span>Ver Productos</span>
                </Link>
                <Link to="/movements" className={styles.actionCard}>
                  <span className={styles.actionIcon}>🔄</span>
                  <span>Registrar Movimiento</span>
                </Link>
                <Link to="/categories" className={styles.actionCard}>
                  <span className={styles.actionIcon}>📁</span>
                  <span>Categorías</span>
                </Link>
                {user?.role === 'ADMINISTRADOR' && (
                  <Link to="/users" className={styles.actionCard}>
                    <span className={styles.actionIcon}>👥</span>
                    <span>Usuarios</span>
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;