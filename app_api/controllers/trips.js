const mongoose = require('mongoose');
const Trip = mongoose.model('trips');

// Allowlist: prevents arbitrary field injection into .sort()
const SORTABLE_FIELDS = new Set(['name', 'perPerson', 'start', 'resort', 'length']);

// GET /api/trips — paginated, sorted, keyword-filtered
// Query params: sortBy, order, page, limit, q
const tripsList = async (req, res) => {
  try {
    const { sortBy = 'start', order = 'asc', page = 1, limit = 10, q } = req.query;

    const sortField = SORTABLE_FIELDS.has(sortBy) ? sortBy : 'start'; // reject unlisted fields
    const sortDir   = order === 'desc' ? -1 : 1;
    const pageNum   = Math.max(1, parseInt(page, 10) || 1);
    const limitNum  = Math.min(50, Math.max(1, parseInt(limit, 10) || 10)); // cap at 50
    const skip      = (pageNum - 1) * limitNum;

    // Case-insensitive regex filter on name and resort when q is supplied
    const query = q
      ? { $or: [{ name: { $regex: q, $options: 'i' } }, { resort: { $regex: q, $options: 'i' } }] }
      : {};

    const trips = await Trip.find(query).sort({ [sortField]: sortDir }).skip(skip).limit(limitNum);
    if (!trips.length) return res.status(404).json({ message: 'No trips found' });
    return res.status(200).json(trips);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// GET /api/trips/:tripCode — index-backed O(log n) lookup
const tripsFindByCode = async (req, res) => {
  try {
    const trip = await Trip.find({ code: req.params.tripCode });
    if (!trip.length) return res.status(404).json({ message: 'Trip not found' });
    return res.status(200).json(trip);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

// POST /api/trips — create; JWT required
const tripsAddTrip = async (req, res) => {
  try {
    const trip = await Trip.create({
      code: req.body.code, name: req.body.name, length: req.body.length,
      start: req.body.start, resort: req.body.resort, perPerson: req.body.perPerson,
      image: req.body.image, description: req.body.description
    });
    return res.status(201).json(trip);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

// PUT /api/trips/:tripCode — update; JWT required
const tripsUpdateTrip = async (req, res) => {
  try {
    const trip = await Trip.findOneAndUpdate(
      { code: req.params.tripCode },
      { code: req.body.code, name: req.body.name, length: req.body.length,
        start: req.body.start, resort: req.body.resort, perPerson: req.body.perPerson,
        image: req.body.image, description: req.body.description },
      { new: true, runValidators: true }
    );
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    return res.status(200).json(trip);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

// DELETE /api/trips/:tripCode — delete; JWT required
const tripsDeleteTrip = async (req, res) => {
  try {
    const result = await Trip.findOneAndDelete({ code: req.params.tripCode });
    if (!result) return res.status(404).json({ message: 'Trip not found' });
    return res.status(200).json({ message: `Trip ${req.params.tripCode} deleted successfully` });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = { tripsList, tripsFindByCode, tripsAddTrip, tripsUpdateTrip, tripsDeleteTrip };