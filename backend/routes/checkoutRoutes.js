const express = require('express');
const router = express.Router();

const checkoutController = require('../controllers/checkoutController');
const requireAuth = require('../middleware/authMiddleware');

router.use(requireAuth);

router.get('/summary', checkoutController.getSummary);
router.post('/', checkoutController.placeOrder);

module.exports = router;