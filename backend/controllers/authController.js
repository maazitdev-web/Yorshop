
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const generateToken = require("../utils/generateToken");

// CUSTOMER REGISTRATION
exports.registerCustomer = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existingUsers] = await pool.execute(
            "SELECT id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [result] = await pool.execute(
            `INSERT INTO users (name, email, phone, password_hash)
             VALUES (?, ?, ?, ?)`,
            [
                name.trim(),
                normalizedEmail,
                phone ? phone.trim() : null,
                passwordHash
            ]
        );

        const user = {
            id: result.insertId,
            name: name.trim(),
            email: normalizedEmail,
            phone: phone || null,
            accountType: "customer",
            role: "customer"
        };

        const token = generateToken(user);

        return res.status(201).json({
            success: true,
            message: "Customer account created successfully.",
            token,
            user
        });

    } catch (error) {
        console.error("Customer registration error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to register customer."
        });
    }
};


// CUSTOMER LOGIN
exports.loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.execute(
            "SELECT * FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const passwordMatches = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const account = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            accountType: "customer",
            role: "customer"
        };

        const token = generateToken(account);

        return res.status(200).json({
            success: true,
            message: "Customer login successful.",
            token,
            user: account
        });

    } catch (error) {
        console.error("Customer login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};


// ADMIN LOGIN
exports.loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [admins] = await pool.execute(
            "SELECT * FROM admins WHERE email = ?",
            [normalizedEmail]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const admin = admins[0];

        const passwordMatches = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const account = {
            id: admin.id,
            name: admin.name,
            email: admin.email,
            accountType: "admin",
            role: admin.role
        };

        const token = generateToken(account);

        return res.status(200).json({
            success: true,
            message: "Admin login successful.",
            token,
            user: account
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};
