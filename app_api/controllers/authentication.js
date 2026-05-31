const passport = require('passport');
const mongoose = require('mongoose');
const User = mongoose.model('users');

/**
 * @module authentication
 * Controllers for POST /api/register and POST /api/login.
 * Both return a signed JWT on success.
 * Passwords are hashed via PBKDF2-SHA512 — never stored in plain text.
 */

/** POST /api/register — creates a user and returns a JWT. */
const register = async (req, res) => {
  if (!req.body.email || !req.body.password || !req.body.name) {
    return res.status(400).json({ message: 'All fields required: name, email, password' });
  }
  const user = new User();
  user.name  = req.body.name;
  user.email = req.body.email;
  user.setPassword(req.body.password); // salts and hashes — plain text discarded
  try {
    await user.save();
    const token = user.generateJwt();
    return res.status(200).json({ token });
  } catch (err) {
    // Covers duplicate email and schema validation failures
    return res.status(400).json({ message: err.message || err });
  }
};

/** POST /api/login — verifies credentials via Passport local strategy and returns a JWT. */
const login = (req, res) => {
  if (!req.body.email || !req.body.password) {
    return res.status(400).json({ message: 'All fields required: email, password' });
  }
  passport.authenticate('local', (err, user, info) => {
    if (err)   return res.status(404).json(err);
    if (user)  return res.status(200).json({ token: user.generateJwt() });
    return res.status(401).json(info);
  })(req, res);
};

module.exports = { register, login };