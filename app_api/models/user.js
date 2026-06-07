const mongoose = require('mongoose');
const crypto   = require('crypto');
const jwt      = require('jsonwebtoken');

// PBKDF2 config — NIST SP 800-132 recommends ≥100,000 iterations for SHA-512
const PBKDF2_ITERATIONS = 100000;
const PBKDF2_KEYLEN     = 64;
const PBKDF2_DIGEST     = 'sha512';

// Lockout config: 5 failed attempts → 15-minute lock
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME_MS       = 15 * 60 * 1000;

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    unique: true,
    required: true,
    trim: true,
    lowercase: true,
    // Schema-level email format validation
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  hash: { type: String, select: false },   // excluded from queries by default
  salt: { type: String, select: false },
  createdAt:     { type: Date, default: Date.now },
  loginAttempts: { type: Number, default: 0 },
  lockUntil:     { type: Date }
});

// Returns true if account is currently locked
userSchema.virtual('isLocked').get(function () {
  return this.lockUntil && this.lockUntil > Date.now();
});

// Hashes password with a fresh random salt using PBKDF2-SHA512
userSchema.methods.setPassword = function (password) {
  this.salt = crypto.randomBytes(16).toString('hex');
  this.hash = crypto.pbkdf2Sync(
    password, this.salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST
  ).toString('hex');
};

// Compares candidate password against stored hash; constant-time via timingSafeEqual
userSchema.methods.validPassword = function (password) {
  const candidate = crypto.pbkdf2Sync(
    password, this.salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN, PBKDF2_DIGEST
  );
  return crypto.timingSafeEqual(Buffer.from(this.hash, 'hex'), candidate);
};

/**
 * Records a failed login attempt. Locks the account after MAX_LOGIN_ATTEMPTS.
 * Returns a promise resolving to { locked: true } if the account is now locked.
 */
userSchema.methods.recordFailedLogin = async function () {
  this.loginAttempts += 1;
  if (this.loginAttempts >= MAX_LOGIN_ATTEMPTS) {
    this.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
  }
  await this.save();
  return { locked: this.isLocked };
};

/** Resets failed login counter and lock on successful authentication. */
userSchema.methods.resetLoginAttempts = async function () {
  this.loginAttempts = 0;
  this.lockUntil     = undefined;
  await this.save();
};

// Signs a JWT with 7-day expiry; payload carries _id, email, name
userSchema.methods.generateJwt = function () {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 7);
  return jwt.sign(
    { _id: this._id, email: this.email, name: this.name, exp: parseInt(expiry.getTime() / 1000, 10) },
    process.env.JWT_SECRET
  );
};

module.exports = mongoose.model('users', userSchema);