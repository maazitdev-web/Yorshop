
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");

const { testDatabaseConnection } = require("./config/db");

const app = express();

// ---------- Middleware ----------
app.use(cors({
    origin: true,
    credentials: true
}));
app.use("/api/auth", authRoutes);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
