const { dbRun, dbGet, dbAll } = require('../middlewares_helpers/sqlite3_helpers');
const bcrypt = require('bcrypt');

const findAllUsers = () => dbAll('SELECT id, full_name, email, role, created_at FROM users ORDER BY id DESC');
const findUserById = (id) => dbGet('SELECT id, full_name, email, role, created_at FROM users WHERE id = ?', [id]);
const findUserByEmail = (email) => dbGet('SELECT id, full_name, email, password, role, token_version, created_at FROM users WHERE email = ?', [email]);
const findAuthUserById = (id) => dbGet('SELECT id, full_name, email, role, token_version FROM users WHERE id = ?', [id]);
const createUser = async (body) => {
  const hash = await bcrypt.hash(body.password, 10);
  const result = await dbRun('INSERT INTO users (full_name,email,password,role) VALUES (?,?,?,?)',
    [body.full_name, body.email, hash, body.role || 'pelanggan']);
  return findUserById(result.lastID);
};
const updateUser = async (id, body) => {
  const existing = await findUserById(id);
  if (!existing) return null;
  await dbRun('UPDATE users SET full_name = ?, email = ? WHERE id = ?',
    [body.full_name ?? existing.full_name, body.email ?? existing.email, id]);
  return findUserById(id);
};
const updateUserPassword = async (id, password) => {
  const hash = await bcrypt.hash(password, 10);
  const result = await dbRun('UPDATE users SET password = ?, token_version = COALESCE(token_version,0) + 1 WHERE id = ?', [hash, id]);
  return result.changes > 0;
};
const revokeUserTokens = async (id) => dbRun('UPDATE users SET token_version = COALESCE(token_version,0) + 1 WHERE id = ?', [id]);
const deleteUser = async (id) => {
  const result = await dbRun('DELETE FROM users WHERE id = ?', [id]);
  return result.changes > 0;
};

module.exports = { findAllUsers, findUserById, findUserByEmail, findAuthUserById, createUser, updateUser, updateUserPassword, revokeUserTokens, deleteUser };
