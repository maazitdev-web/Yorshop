
const { pool } = require("../config/db");

// ---------- Get All Products ----------
exports.getAllProducts = async (req, res) => {
    try {
        const [products] = await pool.execute(
            "SELECT * FROM products ORDER BY created_at DESC"
        );

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        console.error("Get products error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve products."
        });
    }
};

// ---------- Get Single Product ----------
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await pool.execute(
            "SELECT * FROM products WHERE id = ?",
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            product: products[0]
        });

    } catch (error) {
        console.error("Get product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve product."
        });
    }
};

// ---------- Create Product ----------
exports.createProduct = async (req, res) => {
    try {
        const {
            name,
            category,
            price,
            discount = 0,
            rating = 0,
            stock = 0,
            image = null,
            images = null
        } = req.body;

        if (!name || !category || price === undefined || price === null) {
            return res.status(400).json({
                success: false,
                message: "Name, category and price are required."
            });
        }

        if (
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            !Number.isFinite(Number(discount)) ||
            Number(discount) < 0 ||
            Number(discount) > 100 ||
            !Number.isFinite(Number(rating)) ||
            Number(rating) < 0 ||
            Number(rating) > 5 ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product values."
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO products
            (name, category, price, discount, rating, stock, image, images)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                category.trim(),
                Number(price),
                Number(discount),
                Number(rating),
                Number(stock),
                image,
                images ? JSON.stringify(images) : null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product created successfully.",
            productId: result.insertId
        });

    } catch (error) {
        console.error("Create product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create product."
        });
    }
};


// ---------- Update Product ----------
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            category,
            price,
            discount,
            rating,
            stock,
            image,
            images
        } = req.body;

        const [existing] = await pool.execute(
            "SELECT * FROM products WHERE id = ?",
            [id]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        const current = existing[0];

        const updated = {
            name: name ?? current.name,
            category: category ?? current.category,
            price: price ?? current.price,
            discount: discount ?? current.discount,
            rating: rating ?? current.rating,
            stock: stock ?? current.stock,
            image: image ?? current.image,
            images: images ?? current.images
        };

        if (
            typeof updated.name !== "string" ||
            !updated.name.trim() ||
            typeof updated.category !== "string" ||
            !updated.category.trim() ||
            !Number.isFinite(Number(updated.price)) ||
            Number(updated.price) < 0 ||
            !Number.isFinite(Number(updated.discount)) ||
            Number(updated.discount) < 0 ||
            Number(updated.discount) > 100 ||
            !Number.isFinite(Number(updated.rating)) ||
            Number(updated.rating) < 0 ||
            Number(updated.rating) > 5 ||
            !Number.isInteger(Number(updated.stock)) ||
            Number(updated.stock) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product values."
            });
        }

        const [result] = await pool.execute(
            `UPDATE products SET
                name = ?,
                category = ?,
                price = ?,
                discount = ?,
                rating = ?,
                stock = ?,
                image = ?,
                images = ?
            WHERE id = ?`,
            [
                updated.name.trim(),
                updated.category.trim(),
                Number(updated.price),
                Number(updated.discount),
                Number(updated.rating),
                Number(updated.stock),
                updated.image,
                updated.images
                    ? typeof updated.images === "string"
                        ? updated.images
                        : JSON.stringify(updated.images)
                    : null,
                id
            ]
        );

        res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            changed: result.affectedRows > 0
        });

    } catch (error) {
        console.error("Update product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update product."
        });
    }
};


// ---------- Delete Product ----------
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.execute(
            "DELETE FROM products WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        console.error("Delete product error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete product."
        });
    }
};
