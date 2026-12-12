
const { pool } = require("../config/db");

// ==========================================
// GET ALL ORDERS (Admin)
// ==========================================
exports.getAllOrders = async (req, res) => {
    try {
        const [orders] = await pool.execute(
            `SELECT *
             FROM orders
             ORDER BY created_at DESC`
        );

        if (orders.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No orders found.",
                count: 0,
                orders: []
            });
        }

        const orderIds = orders.map(order => order.id);
        const placeholders = orderIds.map(() => "?").join(",");

        const [items] = await pool.execute(
            `SELECT *
             FROM order_items
             WHERE order_id IN (${placeholders})
             ORDER BY id ASC`,
            orderIds
        );

        const ordersWithItems = orders.map(order => ({
            ...order,
            items: items.filter(item => item.order_id === order.id)
        }));

        return res.status(200).json({
            success: true,
            message: "Orders retrieved successfully.",
            count: orders.length,
            orders: ordersWithItems
        });

    } catch (error) {
        console.error("Get all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve orders."
        });
    }
};


// ==========================================
// GET SINGLE ORDER (Admin)
// ==========================================
exports.getOrderById = async (req, res) => {
    try {
        const orderId = Number(req.params.id);

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const [orders] = await pool.execute(
            "SELECT * FROM orders WHERE id = ?",
            [orderId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const [items] = await pool.execute(
            "SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC",
            [orderId]
        );

        return res.status(200).json({
            success: true,
            message: "Order details retrieved successfully.",
            order: {
                ...orders[0],
                items
            }
        });

    } catch (error) {
        console.error("Get order details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve order details."
        });
    }
};

// ==========================================
// UPDATE ORDER STATUS (Admin)
// ==========================================
exports.updateOrderStatus = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const allowedStatuses = {
            pending: "Pending",
            shipped: "shipped",
            cancelled: "cancelled"
        };

        const normalizedStatus =
            typeof status === "string" ? status.trim().toLowerCase() : "";

        if (!allowedStatuses[normalizedStatus]) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Use Pending, shipped, or cancelled."
            });
        }

        const [existingOrders] = await pool.execute(
            "SELECT id FROM orders WHERE id = ?",
            [orderId]
        );

        if (existingOrders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const newStatus = allowedStatuses[normalizedStatus];

        await pool.execute(
            "UPDATE orders SET status = ? WHERE id = ?",
            [newStatus, orderId]
        );

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order: {
                id: orderId,
                status: newStatus
            }
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
};
