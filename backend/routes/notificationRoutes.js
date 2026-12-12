
const express = require("express");
const router = express.Router();

const {
    getCustomerNotifications,
    createNotification,
    markNotificationAsRead,
    deleteNotification
} = require("../controllers/notificationController");

const {
    protect,
    adminOnly,
    customerOnly
} = require("../middleware/authMiddleware");

// Customer: Get own notifications
router.get("/", protect, customerOnly, getCustomerNotifications);

// Admin: Create notification
router.post("/", protect, adminOnly, createNotification);

// Customer: Mark own notification as read
router.patch("/:id/read", protect, customerOnly, markNotificationAsRead);

// Customer: Delete own notification
router.delete("/:id", protect, customerOnly, deleteNotification);

module.exports = router;
