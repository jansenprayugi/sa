const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const productController = require('../controllers/productController');
const { authenticateToken, requireRole } = require('../middlewares/authMiddleware');

const uploadDir = path.join(__dirname, '../../uploads/products');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
 destination: (req,file,cb)=>cb(null,uploadDir),
 filename: (req,file,cb)=>cb(null,`${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const fileFilter=(req,file,cb)=>{
 if(['image/jpeg','image/png','image/webp'].includes(file.mimetype)) return cb(null,true);
 const error=new Error('Format foto harus JPG, PNG, atau WEBP'); error.status=400; error.isUploadError=true; cb(error);
};
const upload=multer({storage,fileFilter,limits:{fileSize:5*1024*1024}});
router.get('/',productController.getAllProducts);
router.get('/:id',productController.getProductById);
router.post('/bulk',authenticateToken,requireRole('admin'),productController.bulkCreateProducts);
router.post('/',authenticateToken,requireRole('admin'),upload.single('image'),productController.createProduct);
router.put('/:id',authenticateToken,requireRole('admin'),upload.single('image'),productController.updateProduct);
router.delete('/:id',authenticateToken,requireRole('admin'),productController.deleteProduct);
router.use((error,req,res,next)=>{
 if(error instanceof multer.MulterError||error.isUploadError) return res.status(400).json({success:false,message:error.code==='LIMIT_FILE_SIZE'?'Ukuran foto maksimal 5 MB':error.message});
 next(error);
});
module.exports=router;
