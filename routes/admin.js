const express = require('express');
const User = require('../models/User');
const Listing = require('../models/Listing');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

// View all users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// Remove a user
router.delete('/users/:id', async (req, res) => {
  const result = await User.findByIdAndDelete(req.params.id);
  if (!result) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User removed' });
});

// View all listings platform-wide
router.get('/listings', async (req, res) => {
  const listings = await Listing.find().populate('farmerId', 'name email');
  res.json(listings);
});

// Remove any listing
router.delete('/listings/:id', async (req, res) => {
  const result = await Listing.findByIdAndDelete(req.params.id);
  if (!result) return res.status(404).json({ message: 'Listing not found' });
  res.json({ message: 'Listing removed' });
});

module.exports = router;