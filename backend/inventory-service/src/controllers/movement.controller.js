const MovementModel = require('../models/movement.model');
const ProductModel = require('../models/product.model');
const { successResponse, errorResponse } = require('../../../shared/utils/response.helper');

class MovementController {

  // Obtener todos los movimientos
  static async getAll(req, res) {
    try {
      const limit = parseInt(req.query.limit) || 50;
      const movements = await MovementModel.getAll(limit);
      return successResponse(res, { movements, total: movements.length });
    } catch (error) {
      console.error('Error en getAll:', error);
      return errorResponse(res, 'Error al obtener movimientos');
    }
  }

  // Obtener movimiento por ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const movement = await MovementModel.findById(id);

      if (!movement) {
        return errorResponse(res, 'Movimiento no encontrado', 404);
      }

      return successResponse(res, { movement });
    } catch (error) {
      console.error('Error en getById:', error);
      return errorResponse(res, 'Error al obtener movimiento');
    }
  }

  // Obtener movimientos por producto
  static async getByProduct(req, res) {
    try {
      const { productId } = req.params;
      const limit = parseInt(req.query.limit) || 20;

      // Verificar que el producto exista
      const product = await ProductModel.findById(productId);
      if (!product) {
        return errorResponse(res, 'Producto no encontrado', 404);
      }

      const movements = await MovementModel.getByProduct(productId, limit);
      return successResponse(res, { 
        product_name: product.name,
        movements, 
        total: movements.length 
      });

    } catch (error) {
      console.error('Error en getByProduct:', error);
      return errorResponse(res, 'Error al obtener movimientos del producto');
    }
  }

  // Registrar movimiento
  static async create(req, res) {
    try {
      const { product_id, type, quantity, reason, notes } = req.body;
      const user_id = req.user.id;

      // Validar campos requeridos
      if (!product_id || !type || !quantity) {
        return errorResponse(res, 'Producto, tipo y cantidad son requeridos', 400);
      }

      // Validar tipo
      if (!['ENTRADA', 'SALIDA'].includes(type)) {
        return errorResponse(res, 'El tipo debe ser ENTRADA o SALIDA', 400);
      }

      // Validar cantidad
      if (quantity <= 0) {
        return errorResponse(res, 'La cantidad debe ser mayor a 0', 400);
      }

      // Verificar que el producto exista
      const product = await ProductModel.findById(product_id);
      if (!product) {
        return errorResponse(res, 'Producto no encontrado', 404);
      }

      // Validar permisos según rol
      if (type === 'ENTRADA' && req.user.role === 'VENDEDOR') {
        return errorResponse(res, 'Los vendedores solo pueden registrar salidas', 403);
      }

      // Registrar movimiento
      try {
        const movementId = await MovementModel.create({
          product_id,
          user_id,
          type,
          quantity,
          reason,
          notes
        });

        const newMovement = await MovementModel.findById(movementId);
        return successResponse(res, { movement: newMovement }, 'Movimiento registrado exitosamente', 201);

      } catch (error) {
        if (error.message === 'Stock insuficiente para realizar la salida') {
          return errorResponse(res, error.message, 400);
        }
        throw error;
      }

    } catch (error) {
      console.error('Error en create:', error);
      return errorResponse(res, 'Error al registrar movimiento');
    }
  }

  // Obtener resumen de movimientos del día
  static async getSummary(req, res) {
    try {
      const summary = await MovementModel.getSummary();
      return successResponse(res, { summary });
    } catch (error) {
      console.error('Error en getSummary:', error);
      return errorResponse(res, 'Error al obtener resumen');
    }
  }
}

module.exports = MovementController;
