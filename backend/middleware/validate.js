const mongoose = require('mongoose');

function fail(res, message) {
  return res.status(400).json({ error: message });
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isUrl(value) {
  try {
    new URL(value);
    return true;
  } catch (error) {
    return false;
  }
}

function validateRegister(req, res, next) {
  const { name, email, password, phone } = req.body;

  if (!name || name.trim().length < 2) return fail(res, 'Name must be at least 2 characters');
  if (!email || !isEmail(email.trim().toLowerCase())) return fail(res, 'Enter a valid email address');
  if (!password || password.length < 6) return fail(res, 'Password must be at least 6 characters');
  if (phone && phone.trim().length < 7) return fail(res, 'Enter a valid phone number');

  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.phone = phone ? phone.trim() : '';
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !isEmail(email.trim().toLowerCase())) return fail(res, 'Enter a valid email address');
  if (!password) return fail(res, 'Password is required');

  req.body.email = email.trim().toLowerCase();
  next();
}

function parseListField(value) {
  if (value === undefined || value === null || value === '') return undefined;
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : value;
  } catch (error) {
    return value;
  }
}

function parseBooleanField(value) {
  if (value === undefined) return undefined;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value === 'true';
  return Boolean(value);
}

function validateMenuItem(req, res, next) {
  const { name, description, price, category, image, preparationTime, calories, spicyLevel } = req.body;
  const ingredients = parseListField(req.body.ingredients);
  const allergens = parseListField(req.body.allergens);
  const categories = ['burgers', 'pizza', 'asian', 'mexican', 'salads', 'desserts', 'beverages', 'sides'];
  const uploadedImage = req.file ? `${req.app.locals.uploadsUrlBase}/${req.file.filename}` : '';
  const nextImage = uploadedImage || (image ? String(image).trim() : '');

  if (!name || name.trim().length < 2) return fail(res, 'Name must be at least 2 characters');
  if (!description || description.trim().length < 10) return fail(res, 'Description must be at least 10 characters');
  if (!Number.isFinite(Number(price)) || Number(price) <= 0) return fail(res, 'Price must be greater than 0');
  if (!categories.includes(category)) return fail(res, 'Category is invalid');
  if (nextImage && !nextImage.startsWith('/uploads/') && !isUrl(nextImage)) return fail(res, 'Image must be a valid URL');
  if (preparationTime !== undefined && (!Number.isInteger(Number(preparationTime)) || Number(preparationTime) < 1)) return fail(res, 'Preparation time must be at least 1 minute');
  if (calories !== undefined && (!Number.isInteger(Number(calories)) || Number(calories) < 0)) return fail(res, 'Calories must be 0 or more');
  if (spicyLevel !== undefined && ![0, 1, 2, 3].includes(Number(spicyLevel))) return fail(res, 'Spicy level must be between 0 and 3');
  if (ingredients && !Array.isArray(ingredients)) return fail(res, 'Ingredients must be an array');
  if (allergens && !Array.isArray(allergens)) return fail(res, 'Allergens must be an array');

  req.body.name = name.trim();
  req.body.description = description.trim();
  req.body.price = Number(price);
  req.body.image = nextImage;
  req.body.featured = parseBooleanField(req.body.featured);
  req.body.isAvailable = parseBooleanField(req.body.isAvailable);
  req.body.isVegetarian = parseBooleanField(req.body.isVegetarian);
  req.body.isVegan = parseBooleanField(req.body.isVegan);
  if (preparationTime !== undefined) req.body.preparationTime = Number(preparationTime);
  if (calories !== undefined) req.body.calories = Number(calories);
  if (spicyLevel !== undefined) req.body.spicyLevel = Number(spicyLevel);
  if (ingredients) req.body.ingredients = ingredients.map((item) => String(item).trim()).filter(Boolean);
  if (allergens) req.body.allergens = allergens.map((item) => String(item).trim()).filter(Boolean);
  next();
}

function validateCheckout(req, res, next) {
  const { items, deliveryAddress, paymentMethod, notes } = req.body;

  if (!Array.isArray(items) || !items.length) return fail(res, 'Add at least one item to the order');

  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item.menuItem)) return fail(res, 'Order contains an invalid menu item');
    if (!Number.isInteger(Number(item.quantity)) || Number(item.quantity) < 1) return fail(res, 'Each item quantity must be at least 1');
    if (item.specialInstructions && String(item.specialInstructions).length > 200) {
      return fail(res, 'Special instructions must be 200 characters or fewer');
    }
  }

  if (!deliveryAddress?.street || deliveryAddress.street.trim().length < 4) return fail(res, 'Street address is required');
  if (!deliveryAddress?.city || deliveryAddress.city.trim().length < 2) return fail(res, 'City is required');
  if (!deliveryAddress?.zipCode || deliveryAddress.zipCode.trim().length < 3) return fail(res, 'ZIP code is required');
  if (!deliveryAddress?.phone || deliveryAddress.phone.trim().length < 7) return fail(res, 'Phone number is required');
  if (!['card', 'cash', 'wallet'].includes(paymentMethod)) return fail(res, 'Payment method is invalid');
  if (notes && notes.trim().length > 300) return fail(res, 'Notes must be 300 characters or fewer');

  req.body.items = items.map((item) => ({
    menuItem: item.menuItem,
    quantity: Number(item.quantity),
    specialInstructions: item.specialInstructions ? String(item.specialInstructions).trim() : ''
  }));
  req.body.deliveryAddress = {
    street: deliveryAddress.street.trim(),
    city: deliveryAddress.city.trim(),
    zipCode: deliveryAddress.zipCode.trim(),
    phone: deliveryAddress.phone.trim()
  };
  req.body.notes = notes ? notes.trim() : '';
  next();
}

function validateAddress(req, res, next) {
  const { label, street, city, zipCode, isDefault } = req.body;

  if (label && label.trim().length > 30) return fail(res, 'Address label must be 30 characters or fewer');
  if (!street || street.trim().length < 4) return fail(res, 'Street address is required');
  if (!city || city.trim().length < 2) return fail(res, 'City is required');
  if (!zipCode || zipCode.trim().length < 3) return fail(res, 'ZIP code is required');
  if (isDefault !== undefined && typeof isDefault !== 'boolean') return fail(res, 'Default address must be true or false');

  req.body.label = label ? label.trim() : 'Home';
  req.body.street = street.trim();
  req.body.city = city.trim();
  req.body.zipCode = zipCode.trim();
  req.body.isDefault = Boolean(isDefault);
  next();
}

function validateStatus(req, res, next) {
  const allowed = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
  if (!allowed.includes(req.body.status)) return fail(res, 'Status is invalid');
  next();
}

function validateReview(req, res, next) {
  const { rating, comment } = req.body;

  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
    return fail(res, 'Rating must be between 1 and 5');
  }

  if (comment && comment.trim().length > 500) return fail(res, 'Review comment must be 500 characters or fewer');

  req.body.rating = Number(rating);
  req.body.comment = comment ? comment.trim() : '';
  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateMenuItem,
  validateCheckout,
  validateAddress,
  validateStatus,
  validateReview
};
