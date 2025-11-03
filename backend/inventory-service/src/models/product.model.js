const db = require('../../../shared/config/database');

class ProductModel {

  // Obtener todos los productos
  static async getAll() {
    const [rows] = await db.query(
      `SELECT p.*, c.name as category_name
       FROM products p
       INNER JOIN categories c ON p.category_id = c.id
       WHERE p.is_active = TRUE
       ORDER BY p.created_at DESC`
    );
    return rows;
  }

  // Obtener producto por ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT p.*, c.name as category_name
       FROM products p
       INNER JOIN categories c ON p.category_id = c.id
       WHERE p.id = ? AND p.is_active = TRUE`,
      [id]
    );
    return rows[0];
  }

  // Buscar producto por código
  static async findByCode(code) {
    const [rows] = await db.query(
      'SELECT * FROM products WHERE code = ?',
      [code]
    );
    return rows[0];
  }

  // Crear producto
  static async create(productData) {
    const { code, name, description, category_id, price, stock_current, stock_min, unit } = productData;
    const [result] = await db.query(
      `INSERT INTO products (code, name, description, category_id, price, stock_current, stock_min, unit)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, name, description, category_id, price, stock_current || 0, stock_min || 10, unit || 'unidad']
    );
    return result.insertId;
  }

  // Actualizar producto
  static async update(id, productData) {
    const { code, name, description, category_id, price, stock_min, unit } = productData;
    const [result] = await db.query(
      `UPDATE products
       SET code = ?, name = ?, description = ?, category_id = ?, 
           price = ?, stock_min = ?, unit = ?
       WHERE id = ?`,
      [code, name, description, category_id, price, stock_min, unit, id]
    );
    return result.affectedRows;
  }

  // Actualizar stock
  static async updateStock(id, newStock) {
    const [result] = await db.query(
      'UPDATE products SET stock_current = ? WHERE id = ?',
      [newStock, id]
    );
    return result.affectedRows;
  }

  // Eliminar producto (soft delete)
  static async delete(id) {
    const [result] = await db.query(
      'UPDATE products SET is_active = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  }

  // Productos con stock bajo
  static async getLowStock() {
    const [rows] = await db.query(
      `SELECT p.*, c.name as category_name
       FROM products p
       INNER JOIN categories c ON p.category_id = c.id
       WHERE p.stock_current <= p.stock_min AND p.is_active = TRUE
       ORDER BY p.stock_current ASC`
    );
    return rows;
  }

  // Buscar productos
  static async search(searchTerm) {
    const [rows] = await db.query(
      `SELECT p.*, c.name as category_name
       FROM products p
       INNER JOIN categories c ON p.category_id = c.id
       WHERE (p.name LIKE ? OR p.code LIKE ?) AND p.is_active = TRUE
       ORDER BY p.name ASC`,
      [`%${searchTerm}%`, `%${searchTerm}%`]
    );
    return rows;
  }
}

module.exports = ProductModel;
