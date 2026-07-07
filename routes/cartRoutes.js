const express = require("express");
const router = express.Router();
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
} = require("../controllers/cartController");

router.route("/").get(getCart).delete(clearCart);

router.route("/items").post(addItem);

router.route("/items/:productId").patch(updateItem).delete(removeItem);

module.exports = router;
