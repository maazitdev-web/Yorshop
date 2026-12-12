
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { testDatabaseConnection } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const { protect, adminOnly } = require("./middleware/authMiddleware");
const adminRoutes = require("./routes/adminRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const app = express();


// ---------- Middleware ----------
app.use(cors({
    origin: true,
    credentials: true
}));

// Parse request bodies BEFORE mounting routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- API Routes ----------
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/notifications", notificationRoutes);

// ---------- Protected Admin Test ----------
app.get("/api/admin/test", protect, adminOnly, (req, res) => {
    res.json({
        success: true,
        message: "Admin authentication verified successfully.",
        admin: {
            id: req.user.id,
            email: req.user.email,
            role: req.user.role
        }
    });
});

// ---------- Health Check ----------
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "YourShop API is running!",
        version: "1.0.0"
    });
});

// ---------- API Status ----------
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "YourShop backend is operational.",
        database: "Connected"
    });
});

// ---------- 404 Handler ----------
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found."
    });
});

// ---------- Start Server ----------
const PORT = process.env.PORT || 5000;

async function startServer() {
    await testDatabaseConnection();

    app.listen(PORT, () => {
        console.log("--------------------------------");
        console.log("YOURSHOP BACKEND STARTED");
        console.log(`Server: http://localhost:${PORT}`);
        console.log("--------------------------------");
    });
}

startServer();
