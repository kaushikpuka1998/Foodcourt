const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { validateCheckout, validateStatus } = require('../middleware/validate');

const router = express.Router();
const TAX_RATE = Number(process.env.TAX_RATE || 0.08);
const DELIVERY_FEE = Number(process.env.DELIVERY_FEE || 3.99);
const CANCELLABLE_STATUSES = ['pending', 'confirmed'];
const ORDER_STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
const CANCEL_WINDOW_MS = 3 * 60 * 1000;

function getCancelState(order) {
  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    return {
      canCancel: false,
      cancelMessage: order.status === 'cancelled'
        ? 'This order has already been cancelled.'
        : 'This order can no longer be cancelled.'
    };
  }

  const createdAt = new Date(order.createdAt).getTime();
  if (!createdAt || Number.isNaN(createdAt)) {
    return {
      canCancel: false,
      cancelMessage: 'This order can no longer be cancelled.'
    };
  }

  if (Date.now() - createdAt > CANCEL_WINDOW_MS) {
    return {
      canCancel: false,
      cancelMessage: 'This order can no longer be cancelled after 3 minutes.'
    };
  }

  return { canCancel: true, cancelMessage: '' };
}

function getAllowedNextStatuses(status) {
  if (status === 'cancelled') return ['cancelled'];
  const statusIndex = ORDER_STATUS_FLOW.indexOf(status);
  if (statusIndex === -1) return [];
  return [...ORDER_STATUS_FLOW.slice(statusIndex), 'cancelled'];
}

router.get('/', auth, async (req, res) => {
  try {
    const filter = req.user.isAdmin ? {} : { user: req.user._id };
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate('items.menuItem', 'name image price')
      .populate('user', 'name email');

    const orderIds = orders.map((order) => order._id);
    const reviews = orderIds.length
      ? await Review.find({ order: { $in: orderIds }, user: req.user._id }).select('order menuItem')
      : [];
    const reviewedKeys = new Set(reviews.map((review) => `${review.order}:${review.menuItem}`));

    res.json(orders.map((order) => {
      const cancelState = getCancelState(order);
      return {
        ...order.toObject(),
        ...cancelState,
        allowedNextStatuses: req.user.isAdmin ? getAllowedNextStatuses(order.status) : undefined,
        items: order.items.map((item) => ({
          ...item.toObject(),
          canReview: order.status === 'delivered' && !reviewedKeys.has(`${order._id}:${item.menuItem?._id || item.menuItem}`)
        }))
      };
    }));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (!req.user.isAdmin) query.user = req.user._id;

    const order = await Order.findOne(query)
      .populate('items.menuItem', 'name image price description')
      .populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', auth, validateCheckout, async (req, res) => {
  try {
    const { items, deliveryAddress, paymentMethod, notes } = req.body;

    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ error: `Menu item ${item.menuItem} not found` });
      }
      if (!menuItem.isAvailable) {
        return res.status(400).json({ error: `${menuItem.name} is not available` });
      }

      orderItems.push({
        menuItem: item.menuItem,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions
      });

      subtotal += menuItem.price * item.quantity;
    }

    const tax = Number((subtotal * TAX_RATE).toFixed(2));
    const deliveryFee = DELIVERY_FEE;
    const total = Number((subtotal + tax + deliveryFee).toFixed(2));

    const order = new Order({
      user: req.user._id,
      items: orderItems,
      deliveryAddress,
      paymentMethod,
      subtotal,
      tax,
      deliveryFee,
      total,
      notes,
      estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000)
    });

    await order.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/:id/status', auth, admin, validateStatus, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const nextStatus = req.body.status;
    const allowedNextStatuses = getAllowedNextStatuses(order.status);

    if (!allowedNextStatuses.includes(nextStatus)) {
      return res.status(400).json({
        error: order.status === 'cancelled'
          ? 'Cancelled orders cannot change status.'
          : 'Order status cannot move backward.'
      });
    }

    order.status = nextStatus;
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const cancelState = getCancelState(order);
    if (!cancelState.canCancel) {
      return res.status(400).json({ error: cancelState.cancelMessage || 'This order can no longer be cancelled.' });
    }

    order.status = 'cancelled';
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
