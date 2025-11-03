const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const { successResponse, errorResponse } = require('../../../shared/utils/response.helper');

class AuthController {

  // Login
  static async login(req, res) {
    try {
      const { username, password } = req.body;

      // Validar que vengan los datos
      if (!username || !password) {
        return errorResponse(res, 'Usuario y contraseña son requeridos', 400);
      }

      // Buscar usuario
      const user = await UserModel.findByUsername(username);
      
      if (!user) {
        return errorResponse(res, 'Credenciales inválidas', 401);
      }

      // Verificar que esté activo
      if (!user.is_active) {
        return errorResponse(res, 'Usuario inactivo. Contacte al administrador', 403);
      }

      // Verificar contraseña
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        return errorResponse(res, 'Credenciales inválidas', 401);
      }

      // Generar JWT
      const token = jwt.sign(
        { 
          id: user.id, 
          username: user.username, 
          email: user.email,
          role: user.role_name 
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );

      // Respuesta exitosa
      return successResponse(res, {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          full_name: user.full_name,
          role: user.role_name
        }
      }, 'Login exitoso');

    } catch (error) {
      console.error('Error en login:', error);
      return errorResponse(res, 'Error al iniciar sesión');
    }
  }

  // Register
  static async register(req, res) {
    try {
      const { username, email, password, full_name, role_id } = req.body;

      // Validar campos requeridos
      if (!username || !email || !password || !full_name) {
        return errorResponse(res, 'Todos los campos son requeridos', 400);
      }

      // Verificar si el usuario ya existe
      const existingUser = await UserModel.findByUsername(username);
      if (existingUser) {
        return errorResponse(res, 'El nombre de usuario ya está en uso', 400);
      }

      const existingEmail = await UserModel.findByEmail(email);
      if (existingEmail) {
        return errorResponse(res, 'El email ya está registrado', 400);
      }

      // Hash de la contraseña
      const hashedPassword = await bcrypt.hash(password, 10);

      // Crear usuario
      const userId = await UserModel.create({
        username,
        email,
        password: hashedPassword,
        full_name,
        role_id: role_id || 2 // Por defecto VENDEDOR
      });

      // Obtener usuario creado
      const newUser = await UserModel.findById(userId);

      return successResponse(res, {
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          full_name: newUser.full_name,
          role: newUser.role_name
        }
      }, 'Usuario registrado exitosamente', 201);

    } catch (error) {
      console.error('Error en register:', error);
      return errorResponse(res, 'Error al registrar usuario');
    }
  }

  // Ver perfil
  static async getProfile(req, res) {
    try {
      const userId = req.user.id;
      const user = await UserModel.findById(userId);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      return successResponse(res, { user });

    } catch (error) {
      console.error('Error en getProfile:', error);
      return errorResponse(res, 'Error al obtener perfil');
    }
  }
}

module.exports = AuthController;