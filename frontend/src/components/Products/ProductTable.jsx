import styles from './ProductTable.module.css';

const ProductTable = ({ products, onEdit, onDelete, canEdit }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
    }).format(price);
  };

  const getStockClass = (current, min) => {
    if (current <= min) return styles.stockLow;
    if (current <= min * 1.5) return styles.stockMedium;
    return styles.stockGood;
  };

  return (
    <div className={styles.tableContainer}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Stock Mín.</th>
            <th>Unidad</th>
            {canEdit && <th>Acciones</th>}
          </tr>
        </thead>
        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={canEdit ? 8 : 7} className={styles.noData}>
                No hay productos registrados
              </td>
            </tr>
          ) : (
            products.map((product) => (
              <tr key={product.id}>
                <td>{product.code}</td>
                <td className={styles.productName}>{product.name}</td>
                <td>{product.category_name}</td>
                <td>{formatPrice(product.price)}</td>
                <td>
                  <span className={getStockClass(product.stock_current, product.stock_min)}>
                    {product.stock_current}
                  </span>
                </td>
                <td>{product.stock_min}</td>
                <td>{product.unit}</td>
                {canEdit && (
                  <td className={styles.actions}>
                    <button
                      onClick={() => onEdit(product)}
                      className={styles.editBtn}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => onDelete(product.id)}
                      className={styles.deleteBtn}
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;