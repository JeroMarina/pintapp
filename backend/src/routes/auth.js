const express = require('express');
const authController = require('../controllers/authController');
const { autenticar } = require('../middleware/auth');

const router = express.Router();

// Rutas públicas
router.post('/registro', authController.registro);
router.post('/login', authController.login);

// Rutas protegidas
router.get('/perfil', autenticar, authController.obtenerPerfil);

module.exports = router;
