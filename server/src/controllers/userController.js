const bcrypt = require('bcrypt');
const jwt = require('../utils/jwt');
const userModel = require('../models/userModel');
const { issueWelcomeCoupon } = require('./couponController');

const success = (res, code, message, data = null) => res.status(code).json({ success: true, message, data });
const fail = (res, code, message, error = null) => res.status(code).json({ success: false, message, error });
const isValidEmail = email => typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const issueToken = user => jwt.sign(
  {
    sub: String(user.id),
    role: user.role,
    ver: Number(user.token_version || 0),
  },
  jwt.getSecret(),
  process.env.JWT_EXPIRES_IN || '8h'
);

const getAllUsers = async (req,res) => { try { return success(res,200,'Berhasil mengambil semua pengguna',await userModel.findAllUsers()); } catch(e){ console.error(e); return fail(res,500,'Server Error'); } };
const getUserById = async (req,res) => { try { const u=await userModel.findUserById(req.params.id); return u?success(res,200,'Berhasil mengambil pengguna',u):fail(res,404,'Pengguna tidak ditemukan'); } catch(e){ console.error(e); return fail(res,500,'Server Error'); } };
const createUser = async (req,res) => {
 try {
  const {full_name,email,password}=req.body||{};
  if(typeof full_name!=='string'||!full_name.trim()||!isValidEmail(email)||typeof password!=='string'||password.length<8) return fail(res,400,'Nama, email valid, dan password minimal 8 karakter wajib diisi.');
  const created=await userModel.createUser({full_name:full_name.trim(),email:email.trim().toLowerCase(),password,role:'pelanggan'});
  await issueWelcomeCoupon(created.id);
  return success(res,201,'Akun pelanggan berhasil dibuat',created);
 } catch(e){ if(e.message?.includes('UNIQUE constraint failed')) return fail(res,409,'Email sudah terdaftar'); console.error(e); return fail(res,500,'Server Error'); }
};
const updateUser = async (req,res) => {
 try {
  const {full_name,email}=req.body||{};
  if((full_name!==undefined&&(typeof full_name!=='string'||!full_name.trim()))||(email!==undefined&&!isValidEmail(email))) return fail(res,400,'Data nama atau email tidak valid.');
  if(full_name===undefined&&email===undefined) return fail(res,400,'Tidak ada data yang diperbarui.');
  const updated=await userModel.updateUser(req.params.id,{full_name:full_name?.trim(),email:email?.trim().toLowerCase()});
  return updated?success(res,200,'Pengguna berhasil diperbarui',updated):fail(res,404,'Pengguna tidak ditemukan');
 } catch(e){ if(e.message?.includes('UNIQUE constraint failed')) return fail(res,409,'Email sudah terdaftar'); console.error(e); return fail(res,500,'Server Error'); }
};
const deleteUser = async (req,res) => { try { const ok=await userModel.deleteUser(req.params.id); return ok?success(res,200,'Pengguna berhasil dihapus'):fail(res,404,'Pengguna tidak ditemukan'); } catch(e){ console.error(e); return fail(res,409,'Pengguna masih memiliki transaksi terkait'); } };
const login = async (req,res) => {
 try {
  const {email,password}=req.body||{};
  if(!isValidEmail(email)||typeof password!=='string'||!password) return fail(res,400,'Email dan password wajib diisi dengan benar.');
  const user=await userModel.findUserByEmail(email.trim().toLowerCase());
  if(!user||!(await bcrypt.compare(password,user.password))) return fail(res,401,'Email atau password salah.');
  if(user.role!=='admin') return fail(res,403,'Akun tidak memiliki akses admin.');
  const token=issueToken(user);
  return success(res,200,'Login berhasil',{token,user:{id:user.id,full_name:user.full_name,email:user.email,role:user.role}});
 } catch(e){ console.error('[login]',e); return fail(res,500,e.message.includes('JWT_SECRET')?e.message:'Server Error'); }
};
const customerLogin = async (req,res) => {
 try {
  const {email,password}=req.body||{};
  if(!isValidEmail(email)||typeof password!=='string'||!password) return fail(res,400,'Email dan password wajib diisi dengan benar.');
  const user=await userModel.findUserByEmail(email.trim().toLowerCase());
  if(!user||!(await bcrypt.compare(password,user.password))) return fail(res,401,'Email atau password salah.');
  if(user.role!=='pelanggan') return fail(res,403,'Akun bukan akun pelanggan.');
  return success(res,200,'Login pelanggan berhasil',{token:issueToken(user),user:{id:user.id,full_name:user.full_name,email:user.email,role:user.role}});
 } catch(e){ console.error(e); return fail(res,500,e.message.includes('JWT_SECRET')?e.message:'Server Error'); }
};
const logout = async (req,res) => { try { await userModel.revokeUserTokens(req.user.id); return success(res,200,'Logout berhasil.'); } catch(e){ console.error(e); return fail(res,500,'Server Error'); } };
module.exports={getAllUsers,getUserById,createUser,updateUser,deleteUser,login,customerLogin,logout};
