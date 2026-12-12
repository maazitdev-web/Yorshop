
const { pool } = require("../config/db");

// ---------- Admin Dashboard Statistics ----------
exports.getDashboardStats = async (req, res) => {
    try {
        const [[customerResult]] = await pool.execute(
            "SELECT COUNT(*) AS totalCustomers FROM users"
        );

        const [[productResult]] = await pool.execute(
            "SELECT COUNT(*) AS totalProducts FROM products"
        );

        const [[orderResult]] = await pool.execute(
            "SELECT COUNT(*) AS totalOrders FROM orders"
        );

        const [[revenueResult]] = await pool.execute(
            "SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue FROM orders WHERE LOWER(status) = 'shipped'"
        );

        const [[pendingResult]] = await pool.execute(
            "SELECT COUNT(*) AS pendingOrders FROM orders WHERE LOWER(status) = 'pending'"
        );

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully.",
            stats: {
                totalCustomers: customerResult.totalCustomers,
                totalProducts: productResult.totalProducts,
                totalOrders: orderResult.totalOrders,
                totalRevenue: Number(revenueResult.totalRevenue),
                pendingOrders: pendingResult.pendingOrders
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics."
        });
    }
};
