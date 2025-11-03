const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authMiddleware, isAdmin } = require('../../../shared/middlewares/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas de usuarios (Solo Admin excepto changePassword)
router.get('/', isAdmin, UserController.getAll);
router.get('/roles', UserController.getRoles);
router.get('/:id', isAdmin, UserController.getById);
router.put('/:id', isAdmin, UserController.update);
router.delete('/:id', isAdmin, UserController.deactivate);
router.post('/:id/change-password', UserController.changePassword);

module.exports = router;
