const jwt = require('jsonwebtoken');

function generateToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not set.');
  }

  return jwt.sign({ id: userId.toString() }, secret, {
    expiresIn: '7d',
  });
}

module.exports = generateToken;
