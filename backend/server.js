const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const menuRoutes = require('./routes/menu');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const reviewRoutes = require('./routes/reviews');

const app = express();
const frontendDistPath = path.join(__dirname, '../frontend/dist');
const uploadsPath = path.join(__dirname, 'uploads');
const requiredEnv = ['MONGODB_URI', 'JWT_SECRET'];

fs.mkdirSync(uploadsPath, { recursive: true });

app.locals.uploadsPath = uploadsPath;
app.locals.uploadsUrlBase = '/uploads';

app.use('/uploads', express.static(uploadsPath));

const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length) {
  throw new Error(`Missing required environment variables: ${missingEnv.join(', ')}`);
}

app.use(cors());
app.use(express.json());
app.use(express.static(frontendDistPath));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/reviews', reviewRoutes);

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Visit http://127.0.0.1:${PORT}`);
});
