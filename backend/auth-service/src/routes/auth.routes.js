const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { authMiddleware } = require('../../../shared/middlewares/auth.middleware');

// Rutas públicas
router.post('/login', AuthController.login);
router.post('/register', AuthController.register);

// Rutas protegidas
router.get('/profile', authMiddleware, AuthController.getProfile);

module.exports = router;
