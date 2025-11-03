import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Layout/Navbar';
import Sidebar from '../components/Layout/Sidebar';
import ProductTable from '../components/Products/ProductTable';
import ProductModal from '../components/Products/ProductModal';
import productService from '../services/productService';
import categoryService from '../services/categoryService';
import styles from './Products.module.css';

const Products = () => {
  const { isAdmin } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getAll();
      setProducts(response.data?.products || []);
    } catch (error) {
      console.error('Error al cargar productos:', error);
      alert('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await categoryService.getAll();
      setCategories(response.data?.categories || []);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este producto?')) return;

    try {
      await productService.delete(id);
      alert('Producto eliminado exitosamente');
      loadProducts();
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      alert('Error al eliminar producto');
    }
  };

  const handleSave = async (productData) => {
    try {
      if (editingProduct) {
        await productService.update(editingProduct.id, productData);
        alert('Producto actualizado exitosamente');
      } else {
        await productService.create(productData);
        alert('Producto creado exitosamente');
      }
      setShowModal(false);
      loadProducts();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      throw error;
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.productsContainer}>
      <Navbar />
      <Sidebar />

      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div>
            <h1>📦 Productos</h1>
            <p>Gestiona el inventario de productos</p>
          </div>
          {isAdmin() && (
            <button onClick={handleCreate} className={styles.createBtn}>
              ➕ Nuevo Producto
            </button>
          )}
        </div>

        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando productos...</div>
        ) : (
          <ProductTable
            products={filteredProducts}
            onEdit={handleEdit}
            onDelete={handleDelete}
            canEdit={isAdmin()}
          />
        )}

        {showModal && (
          <ProductModal
            product={editingProduct}
            categories={categories}
            onClose={() => setShowModal(false)}
            onSave={handleSave}
          />
        )}
      </main>
    </div>
  );
};

export default Products;