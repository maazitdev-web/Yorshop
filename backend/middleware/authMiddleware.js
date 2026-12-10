
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};

// Customer-only access
const customerOnly = (req, res, next) => {
    if (!req.user || req.user.accountType !== "customer") {
        return res.status(403).json({
            success: false,
            message: "Customer access only."
        });
    }

    next();
};

// Admin-only access
const adminOnly = (req, res, next) => {
    if (!req.user || req.user.accountType !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access only."
        });
    }

    next();
};

module.exports = {
    protect,
    customerOnly,
    adminOnly
};
