const express = require('express');
const Listing = require('../models/Listing');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public: search/filter listings
router.get('/', async (req, res) => {
  const { category, location } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (location) filter.location = new RegExp(location, 'i');
  const listings = await Listing.find(filter).populate('farmerId', 'name');
  res.json(listings);
});

// Farmer: create listing
router.post('/', protect, authorize('farmer'), async (req, res) => {
  try {
    const listing = await Listing.create({ ...req.body, farmerId: req.user.id });
    res.status(201).json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Farmer: update own listing
router.put('/:id', protect, authorize('farmer'), async (req, res) => {
  const listing = await Listing.findOne({ _id: req.params.id, farmerId: req.user.id });
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  Object.assign(listing, req.body);
  await listing.save();
  res.json(listing);
});

// Farmer: delete own listing
router.delete('/:id', protect, authorize('farmer'), async (req, res) => {
  const result = await Listing.findOneAndDelete({ _id: req.params.id, farmerId: req.user.id });
  if (!result) return res.status(404).json({ message: 'Listing not found' });
  res.json({ message: 'Listing deleted' });
});

// Farmer: view own listings
router.get('/mine', protect, authorize('farmer'), async (req, res) => {
  const listings = await Listing.find({ farmerId: req.user.id });
  res.json(listings);
});

module.exports = router;