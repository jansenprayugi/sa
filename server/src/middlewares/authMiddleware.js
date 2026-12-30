const jwt = require('../utils/jwt');
const { dbGet } = require('../middlewares_helpers/sqlite3_helpers');

const authenticateToken = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token autentikasi diperlukan.',
    });
  }

  let secret;

  try {
    secret = jwt.getSecret();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }

  try {
    const payload = jwt.verify(token, secret);
    const user = await dbGet(
      'SELECT id,full_name,email,role,token_version FROM users WHERE id=?',
      [payload.sub]
    );

    if (
      !user ||
      Number(user.token_version || 0) !== Number(payload.ver || 0)
    ) {
      return res.status(401).json({
        success: false,
        message: 'Sesi tidak berlaku. Silakan login kembali.',
      });
    }

    req.user = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token tidak valid atau kedaluwarsa.',
    });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Anda tidak memiliki izin untuk mengakses fitur ini.',
    });
  }

  return next();
};

module.exports = { authenticateToken, requireRole };
