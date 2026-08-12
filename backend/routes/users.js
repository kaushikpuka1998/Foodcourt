const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { validateAddress } = require('../middleware/validate');

const router = express.Router();

router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch('/profile', auth, async (req, res) => {
  try {
    const updates = {};

    if (typeof req.body.name === 'string') {
      if (req.body.name.trim().length < 2) {
        return res.status(400).json({ error: 'Name must be at least 2 characters' });
      }
      updates.name = req.body.name.trim();
    }

    if (typeof req.body.phone === 'string') {
      if (req.body.phone.trim() && req.body.phone.trim().length < 7) {
        return res.status(400).json({ error: 'Enter a valid phone number' });
      }
      updates.phone = req.body.phone.trim();
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/address', auth, validateAddress, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (req.body.isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    user.addresses.push(req.body);
    await user.save();

    res.status(201).json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/address/:index', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const index = Number(req.params.index);

    if (!Number.isInteger(index) || index < 0 || index >= user.addresses.length) {
      return res.status(404).json({ error: 'Address not found' });
    }

    user.addresses.splice(index, 1);
    await user.save();

    res.json(user.toSafeObject());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
