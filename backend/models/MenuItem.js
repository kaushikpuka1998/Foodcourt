const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: {
    type: String,
    required: true,
    enum: ['burgers', 'pizza', 'asian', 'mexican', 'salads', 'desserts', 'beverages', 'sides']
  },
  image: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  preparationTime: { type: Number, default: 15 },
  calories: Number,
  ingredients: [String],
  allergens: [String],
  rating: { type: Number, default: 4.5 },
  totalReviews: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  spicyLevel: { type: Number, min: 0, max: 3, default: 0 },
  isVegetarian: { type: Boolean, default: false },
  isVegan: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

menuItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('MenuItem', menuItemSchema);
