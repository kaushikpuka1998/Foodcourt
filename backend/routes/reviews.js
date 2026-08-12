const express = require('express');
const Review = require('../models/Review');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const { validateReview } = require('../middleware/validate');

const router = express.Router();

router.get('/menu/:menuItemId', async (req, res) => {
  try {
    const reviews = await Review.find({ menuItem: req.params.menuItemId })
      .sort({ createdAt: -1 })
      .populate('user', 'name');

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/orders/:orderId/items/:menuItemId', auth, validateReview, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({ error: 'Reviews are available after delivery' });
    }

    const orderedItem = order.items.find((item) => String(item.menuItem) === req.params.menuItemId);
    if (!orderedItem) {
      return res.status(400).json({ error: 'This item is not part of the order' });
    }

    const review = await Review.findOneAndUpdate(
      {
        order: order._id,
        menuItem: req.params.menuItemId,
        user: req.user._id
      },
      {
        rating: req.body.rating,
        comment: req.body.comment,
        isVerified: true
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
