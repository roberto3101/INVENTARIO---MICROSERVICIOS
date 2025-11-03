const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/category.controller');
const { authMiddleware, isAdmin } = require('../../../shared/middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas de categorías
router.get('/', CategoryController.getAll);
router.get('/:id', CategoryController.getById);

// Solo admin puede crear, actualizar y eliminar
router.post('/', isAdmin, CategoryController.create);
router.put('/:id', isAdmin, CategoryController.update);
router.delete('/:id', isAdmin, CategoryController.delete);

module.exports = router;
