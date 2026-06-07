const passport   = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const mongoose   = require('mongoose');
const User       = mongoose.model('users');

passport.use(new LocalStrategy(
  { usernameField: 'email' },
  async (email, password, done) => {
    try {
      // select: false fields (hash, salt) must be explicitly re-requested
      const user = await User.findOne({ email }).select('+hash +salt');
      if (!user) return done(null, false, { message: 'Incorrect email.' });

      // Reject locked accounts before checking password
      if (user.isLocked) {
        return done(null, false, { message: 'Account temporarily locked. Try again later.' });
      }

      if (!user.validPassword(password)) {
        await user.recordFailedLogin();
        const msg = user.isLocked
          ? 'Too many failed attempts. Account locked for 15 minutes.'
          : 'Incorrect password.';
        return done(null, false, { message: msg });
      }

      await user.resetLoginAttempts();
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }
));