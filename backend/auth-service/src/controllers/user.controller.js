const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const { successResponse, errorResponse } = require('../../../shared/utils/response.helper');

class UserController {

  // Obtener todos los usuarios (Solo Admin)
  static async getAll(req, res) {
    try {
      const users = await UserModel.getAll();
      return successResponse(res, { users });
    } catch (error) {
      console.error('Error en getAll:', error);
      return errorResponse(res, 'Error al obtener usuarios');
    }
  }

  // Obtener usuario por ID (Solo Admin)
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const user = await UserModel.findById(id);

      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      return successResponse(res, { user });
    } catch (error) {
      console.error('Error en getById:', error);
      return errorResponse(res, 'Error al obtener usuario');
    }
  }

  // Actualizar usuario (Solo Admin)
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { username, email, full_name, role_id, is_active } = req.body;

      // Verificar que el usuario exista
      const user = await UserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      // Verificar username duplicado (si cambió)
      if (username !== user.username) {
        const existingUsername = await UserModel.findByUsername(username);
        if (existingUsername) {
          return errorResponse(res, 'El nombre de usuario ya está en uso', 400);
        }
      }

      // Verificar email duplicado (si cambió)
      if (email !== user.email) {
        const existingEmail = await UserModel.findByEmail(email);
        if (existingEmail) {
          return errorResponse(res, 'El email ya está registrado', 400);
        }
      }

      // Actualizar
      await UserModel.update(id, {
        username,
        email,
        full_name,
        role_id,
        is_active: is_active !== undefined ? is_active : user.is_active
      });

      const updatedUser = await UserModel.findById(id);
      return successResponse(res, { user: updatedUser }, 'Usuario actualizado exitosamente');

    } catch (error) {
      console.error('Error en update:', error);
      return errorResponse(res, 'Error al actualizar usuario');
    }
  }

  // Desactivar usuario (Solo Admin)
  static async deactivate(req, res) {
    try {
      const { id } = req.params;

      const user = await UserModel.findById(id);
      if (!user) {
        return errorResponse(res, 'Usuario no encontrado', 404);
      }

      // No permitir desactivar al propio usuario
      if (parseInt(id) === req.user.id) {
        return errorResponse(res, 'No puedes desactivar tu propio usuario', 400);
      }

      await UserModel.deactivate(id);
      return successResponse(res, null, 'Usuario desactivado exitosamente');

    } catch (error) {
      console.error('Error en deactivate:', error);
      return errorResponse(res, 'Error al desactivar usuario');
    }
  }

  // Cambiar contraseña
  static async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { current_password, new_password } = req.body;

      // Verificar que sea el mismo usuario o admin
      if (parseInt(id) !== req.user.id && req.user.role !== 'ADMINISTRADOR') {
        return errorResponse(res, 'No tienes permiso para cambiar esta contraseña', 403);
      }

      // Obtener usuario con password
      const user = await UserModel.findByUsername(req.user.username);

      // Verificar contraseña actual
      const isValid = await bcrypt.compare(current_password, user.password);
      if (!isValid) {
        return errorResponse(res, 'Contraseña actual incorrecta', 400);
      }

      // Hash nueva contraseña
      const hashedPassword = await bcrypt.hash(new_password, 10);
      await UserModel.updatePassword(id, hashedPassword);

      return successResponse(res, null, 'Contraseña actualizada exitosamente');

    } catch (error) {
      console.error('Error en changePassword:', error);
      return errorResponse(res, 'Error al cambiar contraseña');
    }
  }

  // Obtener roles
  static async getRoles(req, res) {
    try {
      const roles = await UserModel.getRoles();
      return successResponse(res, { roles });
    } catch (error) {
      console.error('Error en getRoles:', error);
      return errorResponse(res, 'Error al obtener roles');
    }
  }
}

module.exports = UserController;