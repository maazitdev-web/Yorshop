
const { pool } = require("../config/db");

// ==========================================
// GET ALL CUSTOMERS (Admin)
// ==========================================
exports.getAllCustomers = async (req, res) => {
    try {
        const [customers] = await pool.execute(
            `SELECT id, name, email, phone, created_at
             FROM users
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Customers retrieved successfully.",
            count: customers.length,
            customers
        });

    } catch (error) {
        console.error("Get customers error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve customers."
        });
    }
};


// ==========================================
// GET SINGLE CUSTOMER (Admin)
// ==========================================
exports.getCustomerById = async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID."
            });
        }

        const [customers] = await pool.execute(
            `SELECT id, name, email, phone, created_at
             FROM users
             WHERE id = ?`,
            [customerId]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer details retrieved successfully.",
            customer: customers[0]
        });

    } catch (error) {
        console.error("Get customer details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve customer details."
        });
    }
};


// ==========================================
// GET CUSTOMER ORDER HISTORY (Admin)
// ==========================================
exports.getCustomerOrders = async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (!Number.isInteger(customerId) || customerId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID."
            });
        }

        const [customers] = await pool.execute(
            "SELECT id, name, email FROM users WHERE id = ?",
            [customerId]
        );

        if (customers.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Customer not found."
            });
        }

        const customer = customers[0];

        const [orders] = await pool.execute(
            `SELECT id, customer_name, email, phone, address,
                    city, postal_code, payment_method, subtotal,
                    shipping_cost, total_amount, status, created_at
             FROM orders
             WHERE LOWER(email) = LOWER(?)
             ORDER BY created_at DESC`,
            [customer.email]
        );

        return res.status(200).json({
            success: true,
            message: "Customer order history retrieved successfully.",
            customer: {
                id: customer.id,
                name: customer.name,
                email: customer.email
            },
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Customer order history error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve customer order history."
        });
    }
};
