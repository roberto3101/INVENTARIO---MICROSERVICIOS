import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';
import movementService from '../services/movementService';
import productService from '../services/productService';
import styles from './Movements.module.css';

const Movements = () => {
  const { user, isAdmin } = useAuth();
  const [movements, setMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    product_id: '',
    type: 'ENTRADA',
    quantity: '',
    reason: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadMovements();
    loadProducts();
  }, []);

  const loadMovements = async () => {
    try {
      setLoading(true);
      const response = await movementService.getAll(100);
      setMovements(response.data?.movements || []);
    } catch (error) {
      console.error('Error al cargar movimientos:', error);
      alert('Error al cargar movimientos');
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productService.getAll();
      setProducts(response.data?.products || []);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    }
  };

  const handleCreate = () => {
    setFormData({
      product_id: '',
      type: isAdmin() ? 'ENTRADA' : 'SALIDA',
      quantity: '',
      reason: '',
      notes: '',
    });
    setErrors({});
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.product_id) newErrors.product_id = 'Selecciona un producto';
    if (!formData.type) newErrors.type = 'Selecciona el tipo de movimiento';
    if (!formData.quantity || formData.quantity <= 0)
      newErrors.quantity = 'La cantidad debe ser mayor a 0';
    if (!formData.reason.trim()) newErrors.reason = 'La razón es requerida';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await movementService.create({
        ...formData,
        product_id: parseInt(formData.product_id),
        quantity: parseInt(formData.quantity),
      });
      alert('Movimiento registrado exitosamente');
      setShowModal(false);
      loadMovements();
    } catch (error) {
      console.error('Error al registrar movimiento:', error);
      alert(error.response?.data?.message || 'Error al registrar movimiento');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={styles.movementsContainer}>
      <Navbar />
      <Sidebar />

      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div>
            <h1>🔄 Movimientos de Inventario</h1>
            <p>Registro de entradas y salidas de productos</p>
          </div>
          <button onClick={handleCreate} className={styles.createBtn}>
            ➕ Nuevo Movimiento
          </button>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando movimientos...</div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Tipo</th>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Stock Anterior</th>
                  <th>Stock Nuevo</th>
                  <th>Usuario</th>
                  <th>Razón</th>
                </tr>
              </thead>
              <tbody>
                {movements.length === 0 ? (
                  <tr>
                    <td colSpan="8" className={styles.noData}>
                      No hay movimientos registrados
                    </td>
                  </tr>
                ) : (
                  movements.map((movement) => (
                    <tr key={movement.id}>
                      <td>{formatDate(movement.movement_date)}</td>
                      <td>
                        <span
                          className={
                            movement.type === 'ENTRADA'
                              ? styles.typeEntrada
                              : styles.typeSalida
                          }
                        >
                          {movement.type === 'ENTRADA' ? '📥 Entrada' : '📤 Salida'}
                        </span>
                      </td>
                      <td>{movement.product_name}</td>
                      <td className={styles.quantity}>{movement.quantity}</td>
                      <td>{movement.previous_stock}</td>
                      <td>{movement.new_stock}</td>
                      <td>{movement.user_name}</td>
                      <td>{movement.reason}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>➕ Nuevo Movimiento</h2>
                <button onClick={() => setShowModal(false)} className={styles.closeBtn}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                  <label htmlFor="product_id">Producto *</label>
                  <select
                    id="product_id"
                    name="product_id"
                    value={formData.product_id}
                    onChange={handleChange}
                  >
                    <option value="">Selecciona un producto</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} (Stock: {product.stock_current})
                      </option>
                    ))}
                  </select>
                  {errors.product_id && (
                    <span className={styles.error}>{errors.product_id}</span>
                  )}
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="type">Tipo *</label>
                    <select
                      id="type"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      disabled={!isAdmin() && formData.type === 'SALIDA'}
                    >
                      {isAdmin() && <option value="ENTRADA">📥 Entrada</option>}
                      <option value="SALIDA">📤 Salida</option>
                    </select>
                    {errors.type && <span className={styles.error}>{errors.type}</span>}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="quantity">Cantidad *</label>
                    <input
                      type="number"
                      id="quantity"
                      name="quantity"
                      value={formData.quantity}
                      onChange={handleChange}
                      placeholder="0"
                      min="1"
                    />
                    {errors.quantity && (
                      <span className={styles.error}>{errors.quantity}</span>
                    )}
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="reason">Razón *</label>
                  <input
                    type="text"
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Motivo del movimiento"
                  />
                  {errors.reason && <span className={styles.error}>{errors.reason}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="notes">Notas</label>
                  <textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Notas adicionales (opcional)"
                    rows="3"
                  />
                </div>

                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className={styles.cancelBtn}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className={styles.saveBtn}>
                    Registrar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Movements;