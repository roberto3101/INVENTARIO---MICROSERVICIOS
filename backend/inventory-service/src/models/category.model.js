const db = require('../../../shared/config/database');

class CategoryModel {

  // Obtener todas las categorías
  static async getAll() {
    const [rows] = await db.query(
      `SELECT * FROM categories WHERE is_active = TRUE ORDER BY name ASC`
    );
    return rows;
  }

  // Obtener categoría por ID
  static async findById(id) {
    const [rows] = await db.query(
      'SELECT * FROM categories WHERE id = ? AND is_active = TRUE',
      [id]
    );
    return rows[0];
  }

  // Buscar categoría por nombre
  static async findByName(name) {
    const [rows] = await db.query(
      'SELECT * FROM categories WHERE name = ?',
      [name]
    );
    return rows[0];
  }

  // Crear categoría
  static async create(categoryData) {
    const { name, description } = categoryData;
    const [result] = await db.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description]
    );
    return result.insertId;
  }

  // Actualizar categoría
  static async update(id, categoryData) {
    const { name, description } = categoryData;
    const [result] = await db.query(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      [name, description, id]
    );
    return result.affectedRows;
  }

  // Eliminar categoría (soft delete)
  static async delete(id) {
    const [result] = await db.query(
      'UPDATE categories SET is_active = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  }

  // Contar productos por categoría
  static async countProducts(id) {
    const [rows] = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_active = TRUE',
      [id]
    );
    return rows[0].count;
  }
}

module.exports = CategoryModel;
