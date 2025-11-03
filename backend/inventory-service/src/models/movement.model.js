const db = require('../../../shared/config/database');

class MovementModel {

  // Obtener todos los movimientos
  static async getAll(limit = 50) {
    const [rows] = await db.query(
      `SELECT m.*, p.name as product_name, p.code as product_code, 
              u.full_name as user_name
       FROM inventory_movements m
       INNER JOIN products p ON m.product_id = p.id
       INNER JOIN users u ON m.user_id = u.id
       ORDER BY m.movement_date DESC
       LIMIT ?`,
      [limit]
    );
    return rows;
  }

  // Obtener movimiento por ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT m.*, p.name as product_name, p.code as product_code,
              u.full_name as user_name
       FROM inventory_movements m
       INNER JOIN products p ON m.product_id = p.id
       INNER JOIN users u ON m.user_id = u.id
       WHERE m.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Obtener movimientos por producto
  static async getByProduct(productId, limit = 20) {
    const [rows] = await db.query(
      `SELECT m.*, u.full_name as user_name
       FROM inventory_movements m
       INNER JOIN users u ON m.user_id = u.id
       WHERE m.product_id = ?
       ORDER BY m.movement_date DESC
       LIMIT ?`,
      [productId, limit]
    );
    return rows;
  }

  // Registrar movimiento (usando transacción)
  static async create(movementData) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();

      const { product_id, user_id, type, quantity, reason, notes } = movementData;

      // Obtener stock actual del producto
      const [product] = await connection.query(
        'SELECT stock_current FROM products WHERE id = ?',
        [product_id]
      );

      if (!product || product.length === 0) {
        throw new Error('Producto no encontrado');
      }

      const currentStock = product[0].stock_current;
      let newStock;

      // Calcular nuevo stock
      if (type === 'ENTRADA') {
        newStock = currentStock + quantity;
      } else if (type === 'SALIDA') {
        newStock = currentStock - quantity;
        
        // Validar que no quede negativo
        if (newStock < 0) {
          throw new Error('Stock insuficiente para realizar la salida');
        }
      } else {
        throw new Error('Tipo de movimiento inválido');
      }

      // Registrar el movimiento
      const [result] = await connection.query(
        `INSERT INTO inventory_movements 
         (product_id, user_id, type, quantity, previous_stock, new_stock, reason, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [product_id, user_id, type, quantity, currentStock, newStock, reason, notes]
      );

      // Actualizar stock del producto
      await connection.query(
        'UPDATE products SET stock_current = ? WHERE id = ?',
        [newStock, product_id]
      );

      await connection.commit();
      connection.release();

      return result.insertId;

    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  }

  // Obtener resumen de movimientos
  static async getSummary() {
    const [rows] = await db.query(
      `SELECT 
         COUNT(*) as total_movements,
         SUM(CASE WHEN type = 'ENTRADA' THEN quantity ELSE 0 END) as total_entradas,
         SUM(CASE WHEN type = 'SALIDA' THEN quantity ELSE 0 END) as total_salidas
       FROM inventory_movements
       WHERE DATE(movement_date) = CURDATE()`
    );
    return rows[0];
  }
}

module.exports = MovementModel;
