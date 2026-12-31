const express = require('express');
const router = express.Router();
const controller = require('../controllers/couponController');
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');

router.use(authenticateToken);
router.get('/my', requireRole('pelanggan'), controller.listMyCoupons);
router.get('/', requireRole('admin'), controller.listCoupons);
router.post('/', requireRole('admin'), controller.createCoupon);
router.patch('/:id', requireRole('admin'), controller.updateCoupon);

module.exports = router;
