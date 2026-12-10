
const express = require("express");
const router = express.Router();

const {
    registerCustomer,
    loginCustomer,
    loginAdmin
} = require("../controllers/authController");

// Customer authentication
router.post("/register", registerCustomer);
router.post("/login", loginCustomer);

// Separate admin authentication
router.post("/admin/login", loginAdmin);

module.exports = router;
