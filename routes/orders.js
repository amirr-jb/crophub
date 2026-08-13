const express = require('express');
const Listing = require('../models/Listing');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Buyer: place an order (atomic stock check + deduction)
router.post('/', protect, authorize('buyer'), async (req, res) => {
  try {
    const { listingId, quantityOrdered } = req.body;

    const listing = await Listing.findOneAndUpdate(
      { _id: listingId, quantity: { $gte: quantityOrdered } },
      { $inc: { quantity: -quantityOrdered } },
      { new: true }
    );

    if (!listing) {
      return res.status(409).json({ message: 'Insufficient stock or listing not found' });
    }

    const order = await Order.create({
      buyerId: req.user.id,
      listingId: listing._id,
      quantityOrdered,
      totalPrice: listing.price * quantityOrdered,
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Farmer: view orders on their listings
router.get('/received', protect, authorize('farmer'), async (req, res) => {
  const myListings = await Listing.find({ farmerId: req.user.id }).select('_id');
  const listingIds = myListings.map(l => l._id);
  const orders = await Order.find({ listingId: { $in: listingIds } })
    .populate('listingId', 'cropName')
    .populate('buyerId', 'name');
  res.json(orders);
});

// Buyer: view their own orders
router.get('/mine', protect, authorize('buyer'), async (req, res) => {
  const orders = await Order.find({ buyerId: req.user.id }).populate('listingId', 'cropName price');
  res.json(orders);
});

module.exports = router;