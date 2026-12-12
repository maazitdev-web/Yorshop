
const express = require("express");
const router = express.Router();

const {
    getAllOrders,
    getOrderById,
    updateOrderStatus
} = require("../controllers/orderController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

router.get("/", protect, adminOnly, getAllOrders);
router.get("/:id", protect, adminOnly, getOrderById);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
