const mongoose = require('mongoose');

/**
 * Mongoose schema for the trips collection.
 * All fields required; code and name are indexed for fast lookups.
 * perPerson stored as String to preserve pre-formatted currency (e.g. "$1,995.00").
 */
const tripSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    index: true,
    trim: true
  },
  length: {
    type: String,
    required: true,
    trim: true
  },
  start: {
    type: Date,
    required: true
  },
  resort: {
    type: String,
    required: true,
    trim: true
  },
  perPerson: {
    type: String,
    required: true,
    trim: true
  },
  image: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  }
});

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;