const db = require('../../../shared/config/database');

class UserModel {
  
  // Buscar usuario por email
  static async findByEmail(email) {
    const [rows] = await db.query(
      `SELECT u.*, r.name as role_name 
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.email = ?`,
      [email]
    );
    return rows[0];
  }

  // Buscar usuario por username
  static async findByUsername(username) {
    const [rows] = await db.query(
      `SELECT u.*, r.name as role_name 
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.username = ?`,
      [username]
    );
    return rows[0];
  }

  // Buscar usuario por ID
  static async findById(id) {
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.email, u.full_name, u.is_active, 
              u.created_at, u.updated_at, r.name as role_name, r.id as role_id
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       WHERE u.id = ?`,
      [id]
    );
    return rows[0];
  }

  // Obtener todos los usuarios
  static async getAll() {
    const [rows] = await db.query(
      `SELECT u.id, u.username, u.email, u.full_name, u.is_active, 
              u.created_at, r.name as role_name
       FROM users u 
       INNER JOIN roles r ON u.role_id = r.id 
       ORDER BY u.created_at DESC`
    );
    return rows;
  }

  // Crear nuevo usuario
  static async create(userData) {
    const { username, email, password, full_name, role_id } = userData;
    const [result] = await db.query(
      'INSERT INTO users (username, email, password, full_name, role_id) VALUES (?, ?, ?, ?, ?)',
      [username, email, password, full_name, role_id]
    );
    return result.insertId;
  }

  // Actualizar usuario
  static async update(id, userData) {
    const { username, email, full_name, role_id, is_active } = userData;
    const [result] = await db.query(
      `UPDATE users 
       SET username = ?, email = ?, full_name = ?, role_id = ?, is_active = ?
       WHERE id = ?`,
      [username, email, full_name, role_id, is_active, id]
    );
    return result.affectedRows;
  }

  // Actualizar contraseña
  static async updatePassword(id, hashedPassword) {
    const [result] = await db.query(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id]
    );
    return result.affectedRows;
  }

  // Desactivar usuario
  static async deactivate(id) {
    const [result] = await db.query(
      'UPDATE users SET is_active = FALSE WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  }

  // Obtener roles
  static async getRoles() {
    const [rows] = await db.query('SELECT * FROM roles');
    return rows;
  }
}

module.exports = UserModel;