const express = require('express');
const router = express.Router();
const DocumentController = require('../controllers/documentController');

// Rutas sin autenticación para desarrollo
router.post('/generate', DocumentController.generateDocument);
router.get('/verify/:hash', DocumentController.verifyDocument);

module.exports = router;
