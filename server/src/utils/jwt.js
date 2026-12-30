const crypto = require('crypto');

// Secret bawaan hanya untuk menjalankan proyek di lingkungan lokal.
// Pada production, JWT_SECRET wajib disediakan melalui environment.
const DEVELOPMENT_SECRET = 'jsonut-local-development-secret-not-for-production';

const getSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET wajib dikonfigurasi pada environment production.');
  }

  return DEVELOPMENT_SECRET;
};

const encode = value =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

const sign = (payload, secret, expiresIn = '8h') => {
  const match = /^(\d+)(s|m|h|d)$/.exec(String(expiresIn));
  const seconds = match
    ? Number(match[1]) * ({ s: 1, m: 60, h: 3600, d: 86400 }[match[2]])
    : 28800;

  const now = Math.floor(Date.now() / 1000);
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const body = encode({ ...payload, iat: now, exp: now + seconds });
  const data = header + '.' + body;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64url');

  return data + '.' + signature;
};

const verify = (token, secret) => {
  const parts = String(token).split('.');
  if (parts.length !== 3) {
    throw new Error('Token format invalid');
  }

  const data = parts[0] + '.' + parts[1];
  const expected = crypto.createHmac('sha256', secret).update(data).digest();
  const actual = Buffer.from(parts[2], 'base64url');

  if (
    actual.length !== expected.length ||
    !crypto.timingSafeEqual(actual, expected)
  ) {
    throw new Error('Token signature invalid');
  }

  const header = JSON.parse(
    Buffer.from(parts[0], 'base64url').toString()
  );
  const payload = JSON.parse(
    Buffer.from(parts[1], 'base64url').toString()
  );

  if (
    header.alg !== 'HS256' ||
    !payload.exp ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new Error('Token expired or unsupported');
  }

  return payload;
};

module.exports = { sign, verify, getSecret };
