# E-Commerce API

A RESTful E-Commerce API built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose**. It provides full CRUD for Categories and Products (with dynamic filtering), a shopping Cart, and an Orders/checkout flow with server-side price calculation and stock management.

## Features

- MVC architecture (models, controllers, routes, middleware)
- Categories CRUD
- Products CRUD with filtering by category, price range, stock status, and text search
- Cart: add, update quantity, remove item, view, clear
- Orders: checkout from cart, view all/by id, update status
- Centralized error handling with custom `AppError` and `asyncHandler`
- Input sanitization against NoSQL injection (`express-mongo-sanitize`)
- Database seeding script with sample data
- Postman collection for full API testing

## Tech Stack

- **Node.js** — JavaScript runtime
- **Express.js** — Web framework
- **MongoDB** — NoSQL database
- **Mongoose** — MongoDB ODM

## Prerequisites

- Node.js (v18 or later)
- MongoDB (local instance or a MongoDB Atlas connection string)
- npm

## Installation Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd ecommerce-api

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# then edit .env with your own values

# 4. Seed the database with sample data
npm run seed

# 5. Run the development server
npm run dev
```

The API will be available at `http://localhost:5000` (or whichever `PORT` you configured).

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the server listens on | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/ecommerce-api` |

## API Endpoints

### Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| GET | `/api/categories/:id` | Get a single category |
| POST | `/api/categories` | Create a category |
| PATCH | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products (supports `category`, `minPrice`, `maxPrice`, `inStock`, `search` query params) |
| GET | `/api/products/:id` | Get a single product |
| POST | `/api/products` | Create a product (validates category exists) |
| PATCH | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

### Cart

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | View the cart |
| POST | `/api/cart/items` | Add an item to the cart |
| PATCH | `/api/cart/items/:productId` | Update quantity of an item |
| DELETE | `/api/cart/items/:productId` | Remove an item from the cart |
| DELETE | `/api/cart` | Clear the entire cart |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Checkout — create an order from the current cart |
| GET | `/api/orders` | Get all orders |
| GET | `/api/orders/:id` | Get a single order |
| PATCH | `/api/orders/:id/status` | Update order status only |

## Project Structure

```
ecommerce-api/
├── config/
├── controllers/
│   ├── categoryController.js
│   ├── productController.js
│   ├── cartController.js
│   └── orderController.js
├── db/
│   └── connectDB.js
├── middleware/
│   └── errorHandler.js
├── models/
│   ├── Category.js
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── postman/
│   └── ecommerce-api.postman_collection.json
├── routes/
│   ├── categoryRoutes.js
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── utils/
│   ├── AppError.js
│   └── asyncHandler.js
├── .env.example
├── .gitignore
├── app.js
├── package.json
├── README.md
├── README.txt
└── seed.js
```

## Testing with Postman

Import `postman/ecommerce-api.postman_collection.json` into Postman. It includes an environment with `baseUrl`, `categoryId`, `productId`, and `orderId` variables, organized into Categories, Products, Cart, and Orders folders with example request bodies for all POST/PATCH requests.
# E-commerce-Deci-project
