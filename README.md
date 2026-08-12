# FoodHub - Full Stack Food Ordering Website

A dynamic food ordering website built with **Node.js backend**, **MongoDB**, and a powerful modern UI.

## Stack
- **Backend:** Node.js, Express.js, MongoDB, Mongoose
- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Authentication:** JWT
- **Database:** Local MongoDB

## Features
- User registration and login
- Dynamic menu from MongoDB
- Search and category filtering
- Cart and checkout flow
- Order placement and tracking UI
- Dark/light mode
- Responsive premium design

## Run locally

### 1. Start MongoDB locally
Make sure MongoDB is running on:
```bash
mongodb://localhost:27017
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Seed sample food data
```bash
npm run seed
```

### 4. Start backend server
```bash
npm start
```

### 5. Open website
Visit:
```bash
http://localhost:5000
```

## API Routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/menu`
- `GET /api/menu/categories`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/users/profile`

## Notes
- Uses local MongoDB by default.
- Update `backend/.env` if your MongoDB URL is different.
# Foodcourt
