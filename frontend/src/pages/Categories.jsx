import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';
import categoryService from '../services/categoryService';
import styles from './Categories.module.css';

const Categories = () => {
  const { isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryService.getAll();
      setCategories(response.data?.categories || []);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      alert('Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setErrors({});
    setShowModal(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
    });
    setErrors({});
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta categoría?')) return;

    try {
      await categoryService.delete(id);
      alert('Categoría eliminada exitosamente');
      loadCategories();
    } catch (error) {
      console.error('Error al eliminar categoría:', error);
      alert(error.response?.data?.message || 'Error al eliminar categoría');
    }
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
    if (!formData.name.trim()) newErrors.name = 'El nombre es requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      if (editingCategory) {
        await categoryService.update(editingCategory.id, formData);
        alert('Categoría actualizada exitosamente');
      } else {
        await categoryService.create(formData);
        alert('Categoría creada exitosamente');
      }
      setShowModal(false);
      loadCategories();
    } catch (error) {
      console.error('Error al guardar categoría:', error);
      alert(error.response?.data?.message || 'Error al guardar categoría');
    }
  };

  return (
    <div className={styles.categoriesContainer}>
      <Navbar />
      <Sidebar />

      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div>
            <h1>📁 Categorías</h1>
            <p>Gestiona las categorías de productos</p>
          </div>
          {isAdmin() && (
            <button onClick={handleCreate} className={styles.createBtn}>
              ➕ Nueva Categoría
            </button>
          )}
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando categorías...</div>
        ) : (
          <div className={styles.categoriesGrid}>
            {categories.length === 0 ? (
              <div className={styles.noData}>No hay categorías registradas</div>
            ) : (
              categories.map((category) => (
                <div key={category.id} className={styles.categoryCard}>
                  <div className={styles.categoryIcon}>📁</div>
                  <div className={styles.categoryInfo}>
                    <h3>{category.name}</h3>
                    <p>{category.description || 'Sin descripción'}</p>
                  </div>
                  {isAdmin() && (
                    <div className={styles.categoryActions}>
                      <button
                        onClick={() => handleEdit(category)}
                        className={styles.editBtn}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(category.id)}
                        className={styles.deleteBtn}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>{editingCategory ? '✏️ Editar Categoría' : '➕ Nueva Categoría'}</h2>
                <button onClick={() => setShowModal(false)} className={styles.closeBtn}>
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGroup}>
                  <label htmlFor="name">Nombre *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Nombre de la categoría"
                  />
                  {errors.name && <span className={styles.error}>{errors.name}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="description">Descripción</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Descripción de la categoría"
                    rows="4"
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
                    Guardar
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

export default Categories;