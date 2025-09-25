const HashService = require('../services/hashService');
const QRService = require('../services/qrService');

// Simulación simple sin base de datos
let documents = new Map();

class DocumentController {
  static async generateDocument(req, res) {
    try {
      const { title, description, documentType, content, metadata } = req.body;
      const institutionId = req.user ? req.user.institutionId : 'test';

      if (!title || !documentType || !content) {
        return res.status(400).json({
          success: false,
          message: 'Faltan campos requeridos'
        });
      }

      const hash = HashService.generateHashLLL(content, {
        ...metadata,
        institutionId,
        documentType,
        timestamp: Date.now()
      });

      if (documents.has(hash)) {
        return res.status(409).json({
          success: false,
          message: 'Documento ya existe'
        });
      }

      const qrData = await QRService.generateQRLLL(hash, institutionId, documentType);

      documents.set(hash, {
        id: Date.now(),
        hash,
        title,
        description,
        documentType,
        institutionId,
        createdAt: new Date(),
        isRevoked: false
      });

      res.status(201).json({
        success: true,
         {
          id: Date.now(),
          hash,
          qrCode: qrData.qrCode,
          verificationUrl: qrData.verificationUrl,
          createdAt: new Date()
        }
      });

    } catch (error) {
      console.error('Error generating document:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  static async verifyDocument(req, res) {
    try {
      const { hash } = req.params;

      if (!HashService.validateHash(hash)) {
        return res.status(400).json({
          success: false,
          message: 'Hash inválido'
        });
      }

      const document = documents.get(hash);
      if (!document) {
        return res.status(404).json({
          success: false,
          message: 'Documento no encontrado'
        });
      }

      res.json({
        success: true,
         {
          isValid: !document.isRevoked,
          document: {
            hash: document.hash,
            title: document.title,
            type: document.documentType,
            institution: document.institutionId,
            description: document.description,
            createdAt: document.createdAt,
            isRevoked: document.isRevoked
          }
        }
      });

    } catch (error) {
      console.error('Error verifying document:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = DocumentController;
