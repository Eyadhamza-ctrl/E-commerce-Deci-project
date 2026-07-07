require("dotenv").config();

const connectDB = require("./db/connectDB");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");
const mongoose = require("mongoose");

const seedDatabase = async () => {
  await connectDB();

  try {
    // Cleanup order matters: remove dependents before the things they reference
    await Order.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    console.log("Old data cleared (Orders, Products, Categories)");

    const categories = await Category.create([
      { name: "Electronics", description: "Gadgets, devices, and accessories" },
      { name: "Clothing", description: "Apparel for men, women, and kids" },
      { name: "Home & Kitchen", description: "Furniture, appliances, and kitchenware" },
    ]);
    console.log(`${categories.length} categories added`);

    const [electronics, clothing, homeKitchen] = categories;

    const products = await Product.create([
      {
        name: "Wireless Headphones",
        description: "Over-ear noise-cancelling wireless headphones",
        price: 89.99,
        stock: 25,
        category: electronics._id,
        images: ["https://example.com/images/headphones.jpg"],
      },
      {
        name: "Smartphone Stand",
        description: "Adjustable aluminum stand for phones and tablets",
        price: 15.5,
        stock: 100,
        category: electronics._id,
        images: ["https://example.com/images/stand.jpg"],
      },
      {
        name: "Cotton T-Shirt",
        description: "Soft 100% cotton crew neck t-shirt",
        price: 12.99,
        stock: 200,
        category: clothing._id,
        images: ["https://example.com/images/tshirt.jpg"],
      },
      {
        name: "Denim Jacket",
        description: "Classic blue denim jacket, unisex fit",
        price: 45.0,
        stock: 40,
        category: clothing._id,
        images: ["https://example.com/images/jacket.jpg"],
      },
      {
        name: "Non-Stick Frying Pan",
        description: "10-inch non-stick frying pan with heat-resistant handle",
        price: 22.75,
        stock: 60,
        category: homeKitchen._id,
        images: ["https://example.com/images/pan.jpg"],
      },
      {
        name: "Ceramic Mug Set",
        description: "Set of 4 ceramic coffee mugs, 350ml each",
        price: 18.0,
        stock: 0,
        category: homeKitchen._id,
        images: ["https://example.com/images/mugs.jpg"],
      },
    ]);
    console.log(`${products.length} products added`);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB disconnected");
  }
};

seedDatabase();
