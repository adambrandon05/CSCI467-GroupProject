
const express = require('express');
const router = express.Router();

const requireAdmin = require('../middleware/adminMiddleware');
const adminController = require('../controllers/adminController');

// All routes in this file require admin access
router.use(requireAdmin);

// Verify admin session
router.get('/me', adminController.me);

// View and search orders
router.get('/orders', adminController.getOrders);

// View complete order details
router.get('/orders/:id', adminController.getOrderById);

// Shipping rate management
router.get('/shipping', adminController.getShippingRates);
router.post('/shipping', adminController.addShippingRate);
router.put('/shipping/:id', adminController.updateShippingRate);
router.delete('/shipping/:id', adminController.deleteShippingRate);

module.exports = router;
