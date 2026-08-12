const mongoose = require('mongoose');
require('dotenv').config();
const MenuItem = require('./models/MenuItem');

const menuItems = [
  {
    name: 'Classic Beef Burger',
    description: 'Juicy beef patty with fresh lettuce, tomatoes, cheese, and our special sauce on a toasted brioche bun.',
    price: 14.99,
    category: 'burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600',
    preparationTime: 15,
    calories: 650,
    ingredients: ['beef patty', 'cheddar cheese', 'lettuce', 'tomato', 'onion', 'special sauce'],
    allergens: ['gluten', 'dairy'],
    rating: 4.8,
    totalReviews: 234,
    featured: true
  },
  {
    name: 'Margherita Pizza',
    description: 'Traditional Italian pizza with fresh mozzarella, basil leaves, and San Marzano tomato sauce.',
    price: 18.99,
    category: 'pizza',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600',
    preparationTime: 20,
    calories: 850,
    ingredients: ['pizza dough', 'mozzarella', 'basil', 'tomato sauce', 'olive oil'],
    allergens: ['gluten', 'dairy'],
    rating: 4.9,
    totalReviews: 189,
    featured: true,
    isVegetarian: true
  },
  {
    name: 'Spicy Ramen Bowl',
    description: 'Rich tonkotsu broth with tender pork belly, soft-boiled egg, bamboo shoots, and spicy miso paste.',
    price: 16.99,
    category: 'asian',
    image: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=600',
    preparationTime: 18,
    calories: 720,
    ingredients: ['ramen noodles', 'pork belly', 'egg', 'bamboo shoots', 'miso broth'],
    allergens: ['gluten', 'eggs', 'soy'],
    rating: 4.7,
    totalReviews: 156,
    featured: true,
    spicyLevel: 2
  },
  {
    name: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with a molten center, served with vanilla ice cream and fresh berries.',
    price: 9.99,
    category: 'desserts',
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=600',
    preparationTime: 10,
    calories: 480,
    ingredients: ['dark chocolate', 'flour', 'eggs', 'butter', 'vanilla ice cream'],
    allergens: ['gluten', 'dairy', 'eggs'],
    rating: 4.9,
    totalReviews: 298,
    featured: true,
    isVegetarian: true
  },
  {
    name: 'Caesar Salad',
    description: 'Crisp romaine lettuce with parmesan, croutons, and creamy Caesar dressing.',
    price: 11.99,
    category: 'salads',
    image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=600',
    preparationTime: 8,
    calories: 320,
    ingredients: ['romaine lettuce', 'parmesan', 'croutons', 'caesar dressing'],
    allergens: ['gluten', 'dairy'],
    rating: 4.5,
    totalReviews: 92,
    isVegetarian: true
  },
  {
    name: 'Loaded Nachos',
    description: 'Crispy tortilla chips topped with melted cheese, jalapeños, guacamole, and sour cream.',
    price: 12.99,
    category: 'mexican',
    image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=600',
    preparationTime: 12,
    calories: 590,
    ingredients: ['tortilla chips', 'cheese', 'jalapeños', 'guacamole', 'sour cream'],
    allergens: ['dairy'],
    rating: 4.6,
    totalReviews: 145,
    spicyLevel: 1,
    isVegetarian: true
  },
  {
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice, packed with vitamin C and served chilled.',
    price: 4.99,
    category: 'beverages',
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd5bba3f?w=600',
    preparationTime: 5,
    calories: 110,
    ingredients: ['fresh oranges'],
    allergens: [],
    rating: 4.4,
    totalReviews: 67,
    isVegan: true,
    isVegetarian: true
  },
  {
    name: 'Garlic Bread',
    description: 'Crispy artisan bread brushed with garlic butter and herbs, baked to golden perfection.',
    price: 6.99,
    category: 'sides',
    image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=600',
    preparationTime: 7,
    calories: 280,
    ingredients: ['artisan bread', 'garlic butter', 'parsley', 'olive oil'],
    allergens: ['gluten', 'dairy'],
    rating: 4.7,
    totalReviews: 123,
    isVegetarian: true
  }
];

async function seedDatabase() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is required');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await MenuItem.deleteMany({});
    console.log('Cleared existing menu items');

    await MenuItem.insertMany(menuItems);
    console.log('Added sample menu items');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
