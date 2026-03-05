const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { verifyToken } = require('../middleware/auth');

// All invoice routes require a valid JWT
router.use(verifyToken);

router.get('/:id/pdf', invoiceController.downloadPDF);
router.get('/:id', invoiceController.getInvoiceDetails);
router.post('/:id/payments', invoiceController.addPayment);
router.patch('/:id/archive', invoiceController.archiveInvoice);
router.patch('/:id/restore', invoiceController.restoreInvoice);
router.post('/', invoiceController.createInvoice);

module.exports = router;
