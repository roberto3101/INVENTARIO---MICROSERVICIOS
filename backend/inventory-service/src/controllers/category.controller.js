const CategoryModel = require('../models/category.model');
const { successResponse, errorResponse } = require('../../../shared/utils/response.helper');

class CategoryController {

  // Obtener todas las categorías
  static async getAll(req, res) {
    try {
      const categories = await CategoryModel.getAll();
      return successResponse(res, { categories, total: categories.length });
    } catch (error) {
      console.error('Error en getAll:', error);
      return errorResponse(res, 'Error al obtener categorías');
    }
  }

  // Obtener categoría por ID
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const category = await CategoryModel.findById(id);

      if (!category) {
        return errorResponse(res, 'Categoría no encontrada', 404);
      }

      // Contar productos de esta categoría
      const productCount = await CategoryModel.countProducts(id);

      return successResponse(res, { 
        category: { ...category, product_count: productCount }
      });
    } catch (error) {
      console.error('Error en getById:', error);
      return errorResponse(res, 'Error al obtener categoría');
    }
  }

  // Crear categoría
  static async create(req, res) {
    try {
      const { name, description } = req.body;

      // Validar campo requerido
      if (!name) {
        return errorResponse(res, 'El nombre es requerido', 400);
      }

      // Verificar que el nombre no exista
      const existingCategory = await CategoryModel.findByName(name);
      if (existingCategory) {
        return errorResponse(res, 'Ya existe una categoría con ese nombre', 400);
      }

      // Crear categoría
      const categoryId = await CategoryModel.create({ name, description });
      const newCategory = await CategoryModel.findById(categoryId);

      return successResponse(res, { category: newCategory }, 'Categoría creada exitosamente', 201);

    } catch (error) {
      console.error('Error en create:', error);
      return errorResponse(res, 'Error al crear categoría');
    }
  }

  // Actualizar categoría
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      // Verificar que exista
      const category = await CategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Categoría no encontrada', 404);
      }

      // Verificar nombre duplicado (si cambió)
      if (name !== category.name) {
        const existingName = await CategoryModel.findByName(name);
        if (existingName) {
          return errorResponse(res, 'Ya existe una categoría con ese nombre', 400);
        }
      }

      // Actualizar
      await CategoryModel.update(id, { name, description });
      const updatedCategory = await CategoryModel.findById(id);

      return successResponse(res, { category: updatedCategory }, 'Categoría actualizada exitosamente');

    } catch (error) {
      console.error('Error en update:', error);
      return errorResponse(res, 'Error al actualizar categoría');
    }
  }

  // Eliminar categoría
  static async delete(req, res) {
    try {
      const { id } = req.params;

      const category = await CategoryModel.findById(id);
      if (!category) {
        return errorResponse(res, 'Categoría no encontrada', 404);
      }

      // Verificar si tiene productos asociados
      const productCount = await CategoryModel.countProducts(id);
      if (productCount > 0) {
        return errorResponse(res, 
          `No se puede eliminar la categoría porque tiene ${productCount} producto(s) asociado(s)`, 
          400
        );
      }

      await CategoryModel.delete(id);
      return successResponse(res, null, 'Categoría eliminada exitosamente');

    } catch (error) {
      console.error('Error en delete:', error);
      return errorResponse(res, 'Error al eliminar categoría');
    }
  }
}

module.exports = CategoryController;
