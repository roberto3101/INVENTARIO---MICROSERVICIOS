const express = require('express');
const router = express.Router();
const MovementController = require('../controllers/movement.controller');
const { authMiddleware } = require('../../../shared/middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas de movimientos
router.get('/', MovementController.getAll);
router.get('/summary', MovementController.getSummary);
router.get('/product/:productId', MovementController.getByProduct);
router.get('/:id', MovementController.getById);
router.post('/', MovementController.create);

module.exports = router;
