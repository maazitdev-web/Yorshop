
const { pool } = require("../config/db");

// ==========================================
// GET CUSTOMER NOTIFICATIONS
// ==========================================
exports.getCustomerNotifications = async (req, res) => {
    try {
        const customerEmail = req.user.email;

        const [notifications] = await pool.execute(
            `SELECT *
             FROM customer_notifications
             WHERE customer_email = ?
             ORDER BY created_at DESC`,
            [customerEmail]
        );

        return res.status(200).json({
            success: true,
            message: "Notifications retrieved successfully.",
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve notifications."
        });
    }
};


// ==========================================
// CREATE NOTIFICATION (Admin)
// ==========================================
exports.createNotification = async (req, res) => {
    try {
        const {
            customer_email,
            order_id,
            title,
            message,
            category
        } = req.body;

        if (
            !customer_email ||
            !order_id ||
            !title ||
            !message
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer email, order ID, title, and message are required."
            });
        }

        const email = String(customer_email).trim().toLowerCase();
        const parsedOrderId = Number(order_id);
        const notificationTitle = String(title).trim();
        const notificationMessage = String(message).trim();
        const notificationCategory = category
            ? String(category).trim()
            : "orders";

        if (
            !Number.isInteger(parsedOrderId) ||
            parsedOrderId <= 0 ||
            !notificationTitle ||
            !notificationMessage ||
            notificationTitle.length > 150 ||
            notificationMessage.length > 500 ||
            !notificationCategory ||
            notificationCategory.length > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification details."
            });
        }

        const [orders] = await pool.execute(
            `SELECT id
             FROM orders
             WHERE id = ? AND LOWER(email) = LOWER(?)`,
            [parsedOrderId, email]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found for this customer."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO customer_notifications
             (customer_email, order_id, title, message, category)
             VALUES (?, ?, ?, ?, ?)`,
            [
                email,
                parsedOrderId,
                notificationTitle,
                notificationMessage,
                notificationCategory
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Notification created successfully.",
            notification: {
                id: result.insertId,
                customer_email: email,
                order_id: parsedOrderId,
                title: notificationTitle,
                message: notificationMessage,
                category: notificationCategory,
                is_read: 0
            }
        });

    } catch (error) {
        console.error("Create notification error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create notification."
        });
    }
};


// ==========================================
// MARK NOTIFICATION AS READ
// ==========================================
exports.markNotificationAsRead = async (req, res) => {
    try {
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const [result] = await pool.execute(
            `UPDATE customer_notifications
             SET is_read = 1
             WHERE id = ? AND customer_email = ?`,
            [notificationId, req.user.email]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read."
        });

    } catch (error) {
        console.error("Mark notification read error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notification."
        });
    }
};


// ==========================================
// DELETE CUSTOMER NOTIFICATION
// ==========================================
exports.deleteNotification = async (req, res) => {
    try {
        const notificationId = Number(req.params.id);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const [result] = await pool.execute(
            `DELETE FROM customer_notifications
             WHERE id = ? AND customer_email = ?`,
            [notificationId, req.user.email]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });

    } catch (error) {
        console.error("Delete notification error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete notification."
        });
    }
};
