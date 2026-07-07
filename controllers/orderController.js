const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const VALID_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const generateOrderNumber = () => {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${timestamp}-${random}`;
};

// @desc    Checkout - create an order from the current cart
// @route   POST /api/orders
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { shippingAddress } = req.body;

  if (
    !shippingAddress ||
    !shippingAddress.street ||
    !shippingAddress.city ||
    !shippingAddress.state ||
    !shippingAddress.postalCode ||
    !shippingAddress.country
  ) {
    return next(new AppError("A complete shippingAddress is required", 400));
  }

  const cart = await Cart.findOne().populate("items.product");

  if (!cart || cart.items.length === 0) {
    return next(new AppError("Cart is empty. Add items before checking out", 400));
  }

  // Validate stock for every item before committing anything
  for (const item of cart.items) {
    const product = await Product.findById(item.product._id);
    if (!product || product.stock < item.quantity) {
      return next(
        new AppError(
          `Insufficient stock for product ${item.product.name || item.product._id}`,
          400
        )
      );
    }
  }

  // Build order items and calculate totalPrice server-side (never trust client price)
  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
  }));

  const totalPrice = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    items: orderItems,
    totalPrice,
    shippingAddress,
  });

  // Reduce stock for each product
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear the cart after successful checkout
  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(201).json({
    status: "success",
    message: "Order placed successfully",
    data: order,
  });
});

// @desc    Get all orders
// @route   GET /api/orders
exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort("-createdAt");

  res.status(200).json({
    status: "success",
    message: "Orders retrieved successfully",
    results: orders.length,
    data: orders,
  });
});

// @desc    Get single order by id
// @route   GET /api/orders/:id
exports.getOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError(`Order not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    status: "success",
    message: "Order retrieved successfully",
    data: order,
  });
});

// @desc    Update order status only
// @route   PATCH /api/orders/:id/status
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return next(
      new AppError(`Status must be one of: ${VALID_STATUSES.join(", ")}`, 400)
    );
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!order) {
    return next(new AppError(`Order not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    status: "success",
    message: "Order status updated successfully",
    data: order,
  });
});
