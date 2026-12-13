const express=require('express');
const router=express.Router();
const controller=require('../controllers/userController');
const {authenticateToken,requireRole}=require('../middlewares/authMiddleware');

router.post('/login',controller.login);
router.post('/customer-login',controller.customerLogin);
router.post('/',controller.createUser); // registrasi publik selalu role pelanggan
router.post('/logout',authenticateToken,controller.logout);
router.get('/',authenticateToken,requireRole('admin'),controller.getAllUsers);
router.get('/:id',authenticateToken,requireRole('admin'),controller.getUserById);
router.put('/:id',authenticateToken,requireRole('admin'),controller.updateUser);
router.delete('/:id',authenticateToken,requireRole('admin'),controller.deleteUser);
module.exports=router;
