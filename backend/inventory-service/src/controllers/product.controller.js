const ProductModel = require('../models/product.model');
const { successResponse, errorResponse } = require('../../../shared/utils/response.helper');

class ProductController {

  // Obtener todos los productos
  static async getAll(req, res) {
    try {
      const products = await ProductModel.getAll();
      return successResponse(res, { products, total: products.length });
    } catch (error) {
      console.error('Error en getAll:', error);
      return errorResponse(res, 'Error al obtener productos');
    }
  }

  // Obtener producto por ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductModel.findById(id);

      if (!product) {
        return errorResponse(res, 'Producto no encontrado', 404);
      }

      return successResponse(res, { product });
    } catch (error) {
      console.error('Error en getById:', error);
      return errorResponse(res, 'Error al obtener producto');
    }
  }

  // Crear producto
  static async create(req, res) {
    try {
      const { code, name, description, category_id, price, stock_current, stock_min, unit } = req.body;

      // Validar campos requeridos
      if (!code || !name || !category_id || !price) {
        return errorResponse(res, 'Código, nombre, categoría y precio son requeridos', 400);
      }

      // Verificar que el código no exista
      const existingProduct = await ProductModel.findByCode(code);
      if (existingProduct) {
        return errorResponse(res, 'El código del producto ya existe', 400);
      }

      // Crear producto
      const productId = await ProductModel.create({
        code,
        name,
        description,
        category_id,
        price,
        stock_current,
        stock_min,
        unit
      });

      const newProduct = await ProductModel.findById(productId);
      return successResponse(res, { product: newProduct }, 'Producto creado exitosamente', 201);

    } catch (error) {
      console.error('Error en create:', error);
      return errorResponse(res, 'Error al crear producto');
    }
  }

  // Actualizar producto
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { code, name, description, category_id, price, stock_min, unit } = req.body;

      // Verificar que exista
      const product = await ProductModel.findById(id);
      if (!product) {
        return errorResponse(res, 'Producto no encontrado', 404);
      }

      // Verificar código duplicado (si cambió)
      if (code !== product.code) {
        const existingCode = await ProductModel.findByCode(code);
        if (existingCode) {
          return errorResponse(res, 'El código del producto ya existe', 400);
        }
      }

      // Actualizar
      await ProductModel.update(id, {
        code,
        name,
        description,
        category_id,
        price,
        stock_min,
        unit
      });

      const updatedProduct = await ProductModel.findById(id);
      return successResponse(res, { product: updatedProduct }, 'Producto actualizado exitosamente');

    } catch (error) {
      console.error('Error en update:', error);
      return errorResponse(res, 'Error al actualizar producto');
    }
  }

  // Eliminar producto
  static async delete(req, res) {
    try {
      const { id } = req.params;

      const product = await ProductModel.findById(id);
      if (!product) {
        return errorResponse(res, 'Producto no encontrado', 404);
      }

      await ProductModel.delete(id);
      return successResponse(res, null, 'Producto eliminado exitosamente');

    } catch (error) {
      console.error('Error en delete:', error);
      return errorResponse(res, 'Error al eliminar producto');
    }
  }

  // Productos con stock bajo
  static async getLowStock(req, res) {
    try {
      const products = await ProductModel.getLowStock();
      return successResponse(res, { 
        products, 
        total: products.length,
        message: products.length > 0 ? 'Productos con stock bajo' : 'No hay productos con stock bajo'
      });
    } catch (error) {
      console.error('Error en getLowStock:', error);
      return errorResponse(res, 'Error al obtener productos con stock bajo');
    }
  }

  // Buscar productos
  static async search(req, res) {
    try {
      const { q } = req.query;

      if (!q) {
        return errorResponse(res, 'El parámetro de búsqueda "q" es requerido', 400);
      }

      const products = await ProductModel.search(q);
      return successResponse(res, { products, total: products.length });

    } catch (error) {
      console.error('Error en search:', error);
      return errorResponse(res, 'Error al buscar productos');
    }
  }
}

module.exports = ProductController;
