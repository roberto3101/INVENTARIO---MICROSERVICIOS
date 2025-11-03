const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/product.controller');
const { authMiddleware, isAdmin } = require('../../../shared/middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas de productos
router.get('/', ProductController.getAll);
router.get('/low-stock', ProductController.getLowStock);
router.get('/search', ProductController.search);
router.get('/:id', ProductController.getById);

// Solo admin puede crear, actualizar y eliminar
router.post('/', isAdmin, ProductController.create);
router.put('/:id', isAdmin, ProductController.update);
router.delete('/:id', isAdmin, ProductController.delete);

module.exports = router;
