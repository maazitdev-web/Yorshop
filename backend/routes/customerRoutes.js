
const express = require("express");
const router = express.Router();

const {
    getAllCustomers,
    getCustomerById,
    getCustomerOrders
} = require("../controllers/customerController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Get all customers
router.get("/", protect, adminOnly, getAllCustomers);

// Get one customer
router.get("/:id", protect, adminOnly, getCustomerById);

// Get customer's order history
router.get("/:id/orders", protect, adminOnly, getCustomerOrders);

module.exports = router;
