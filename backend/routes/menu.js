const express = require('express');
const path = require('path');
const multer = require('multer');
const MenuItem = require('../models/MenuItem');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { validateMenuItem } = require('../middleware/validate');

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, req.app.locals.uploadsPath);
  },
  filename(req, file, cb) {
    const extension = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeBase = path.basename(file.originalname || 'menu-item', extension)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'menu-item';
    cb(null, `${Date.now()}-${safeBase}${extension}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      cb(new Error('Only image uploads are allowed'));
      return;
    }
    cb(null, true);
  }
});

function handleUpload(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Image must be 5MB or smaller' });
      return;
    }

    res.status(400).json({ error: error.message || 'Image upload failed' });
  });
}

router.get('/', async (req, res) => {
  try {
    const { category, search, featured, limit = 50, page = 1 } = req.query;

    const parsedLimit = Math.min(parseInt(limit, 10) || 50, 100);
    const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
    const query = {};

    if (!req.user?.isAdmin) query.isAvailable = true;
    if (category) query.category = category;
    if (featured) query.featured = featured === 'true';

    let menuItems;
    if (search) {
      menuItems = await MenuItem.find(
        { $text: { $search: search }, ...query },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(parsedLimit);
    } else {
      menuItems = await MenuItem.find(query)
        .sort({ featured: -1, rating: -1 })
        .limit(parsedLimit)
        .skip((parsedPage - 1) * parsedLimit);
    }

    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/categories', async (req, res) => {
  try {
    const categories = await MenuItem.distinct('category');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/config/pricing', (req, res) => {
  res.json({
    taxRate: Number(process.env.TAX_RATE || 0.08),
    deliveryFee: Number(process.env.DELIVERY_FEE || 3.99)
  });
});

router.get('/:id', async (req, res) => {
  try {
    const query = { _id: req.params.id };
    if (!req.user?.isAdmin) query.isAvailable = true;

    const menuItem = await MenuItem.findOne(query);
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(menuItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', auth, admin, handleUpload, validateMenuItem, async (req, res) => {
  try {
    const menuItem = new MenuItem(req.body);
    await menuItem.save();
    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', auth, admin, handleUpload, validateMenuItem, async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(menuItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/upload', auth, admin, handleUpload, (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Choose an image file to upload' });
  }

  res.status(201).json({
    image: `${req.app.locals.uploadsUrlBase}/${req.file.filename}`
  });
});

router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
