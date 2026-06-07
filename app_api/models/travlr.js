const mongoose = require('mongoose');

// Review subdocument — embedded inside Trip for locality of reads
const reviewSchema = new mongoose.Schema({
  author:    { type: String, required: true, trim: true },
  rating:    { type: Number, required: true, min: 1, max: 5 },
  body:      { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
});

const tripSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,   // enforces no duplicate codes at DB level
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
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
  // Migrated from String → Number for correct numeric queries and sorting
  perPerson: {
    type: Number,
    required: true,
    min: [0, 'Price must be a positive number']
  },
  image: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  reviews: [reviewSchema]   // embedded array; good for read-heavy, small review sets
});

// Compound index: supports sort-by-date queries that also filter/lookup by code
tripSchema.index({ start: 1, code: 1 });

// Virtual: returns perPerson formatted as USD string (e.g. "$4,999.00")
tripSchema.virtual('perPersonFormatted').get(function () {
  return `$${this.perPerson.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
});

const Trip = mongoose.model('trips', tripSchema);
module.exports = Trip;