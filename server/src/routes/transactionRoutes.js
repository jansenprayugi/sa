const express=require('express');
const router=express.Router();
const controller=require('../controllers/transactionController');
const {authenticateToken,requireRole}=require('../middlewares/authMiddleware');
const offline=require('../controllers/offlineTransactionController');

router.use(authenticateToken,requireRole('admin'));
router.get('/',controller.getAllTransactions);
router.get('/:id',controller.getTransactionById);
router.post('/offline',offline.createOfflineTransaction);
// Transaksi online hanya dibuat melalui konversi pesanan. Offline melalui endpoint khusus.
router.put('/:id',controller.updateTransaction);
router.delete('/:id',controller.deleteTransaction);
module.exports=router;
