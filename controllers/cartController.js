const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// This is a single-cart demo project (no user auth), so we use one shared
// cart document and create it lazily on first use.
const getOrCreateCart = async () => {
  let cart = await Cart.findOne();
  if (!cart) {
    cart = await Cart.create({ items: [], totalPrice: 0 });
  }
  return cart;
};

const recalcTotal = (cart) => {
  cart.totalPrice = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

// @desc    Get cart (populated with product info)
// @route   GET /api/cart
exports.getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Cart retrieved successfully",
    data: cart,
  });
});

// @desc    Add item to cart
// @route   POST /api/cart/items
exports.addItem = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;

  if (!productId || !quantity || quantity < 1) {
    return next(new AppError("productId and a valid quantity are required", 400));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError(`Product not found with id of ${productId}`, 404));
  }

  const cart = await getOrCreateCart();
  const existingItem = cart.items.find((item) => item.product.toString() === productId);

  const requestedQty = existingItem ? existingItem.quantity + Number(quantity) : Number(quantity);

  if (requestedQty > product.stock) {
    return next(new AppError(`Insufficient stock for product ${product.name}`, 400));
  }

  if (existingItem) {
    existingItem.quantity += Number(quantity);
    existingItem.price = product.price;
  } else {
    cart.items.push({ product: product._id, quantity: Number(quantity), price: product.price });
  }

  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Item added to cart successfully",
    data: cart,
  });
});

// @desc    Update quantity of an item in the cart
// @route   PATCH /api/cart/items/:productId
exports.updateItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    return next(new AppError("A valid quantity is required", 400));
  }

  const product = await Product.findById(productId);
  if (!product) {
    return next(new AppError(`Product not found with id of ${productId}`, 404));
  }

  if (quantity > product.stock) {
    return next(new AppError(`Insufficient stock for product ${product.name}`, 400));
  }

  const cart = await getOrCreateCart();
  const item = cart.items.find((i) => i.product.toString() === productId);

  if (!item) {
    return next(new AppError(`Item not found in cart for product ${productId}`, 404));
  }

  item.quantity = Number(quantity);
  item.price = product.price;

  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Cart item updated successfully",
    data: cart,
  });
});

// @desc    Remove an item from the cart
// @route   DELETE /api/cart/items/:productId
exports.removeItem = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const cart = await getOrCreateCart();

  const itemExists = cart.items.some((i) => i.product.toString() === productId);
  if (!itemExists) {
    return next(new AppError(`Item not found in cart for product ${productId}`, 404));
  }

  cart.items = cart.items.filter((i) => i.product.toString() !== productId);

  recalcTotal(cart);
  await cart.save();
  await cart.populate("items.product");

  res.status(200).json({
    status: "success",
    message: "Item removed from cart successfully",
    data: cart,
  });
});

// @desc    Clear the entire cart
// @route   DELETE /api/cart
exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart();
  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(200).json({
    status: "success",
    message: "Cart cleared successfully",
    data: cart,
  });
});
