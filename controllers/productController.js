const Product = require("../models/Product");
const Category = require("../models/Category");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get all products with optional filtering
// @route   GET /api/products?category=&minPrice=&maxPrice=&inStock=true&search=
exports.getProducts = asyncHandler(async (req, res) => {
  const { category, minPrice, maxPrice, inStock, search } = req.query;
  const filter = {};

  if (category) filter.category = category;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (inStock === "true") filter.inStock = true;
  if (inStock === "false") filter.inStock = false;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const products = await Product.find(filter).populate("category", "name description");

  res.status(200).json({
    status: "success",
    message: "Products retrieved successfully",
    results: products.length,
    data: products,
  });
});

// @desc    Get single product by id
// @route   GET /api/products/:id
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate(
    "category",
    "name description"
  );

  if (!product) {
    return next(new AppError(`Product not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    status: "success",
    message: "Product retrieved successfully",
    data: product,
  });
});

// @desc    Create new product
// @route   POST /api/products
exports.createProduct = asyncHandler(async (req, res, next) => {
  const { category } = req.body;

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    return next(new AppError(`Category not found with id of ${category}`, 404));
  }

  const product = await Product.create(req.body);

  res.status(201).json({
    status: "success",
    message: "Product created successfully",
    data: product,
  });
});

// @desc    Update product
// @route   PATCH /api/products/:id
exports.updateProduct = asyncHandler(async (req, res, next) => {
  if (req.body.category) {
    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) {
      return next(new AppError(`Category not found with id of ${req.body.category}`, 404));
    }
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new AppError(`Product not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    status: "success",
    message: "Product updated successfully",
    data: product,
  });
});

// @desc    Delete product
// @route   DELETE /api/products/:id
exports.deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    return next(new AppError(`Product not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    status: "success",
    message: "Product deleted successfully",
    data: {},
  });
});
