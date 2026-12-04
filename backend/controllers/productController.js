const db = require('../config/database');

// Get all parts

// Get all parts
exports.getAllProducts = async (req, res) => {
    try {
        const products = await db.query(`
            SELECT
                parts.*,
                COALESCE(inventory.available_quantity, 0) AS available_quantity,
                CASE
                    WHEN COALESCE(inventory.available_quantity, 0) <= 0
                        THEN 'Out of Stock'
                    WHEN inventory.available_quantity < 10
                        THEN 'Low Stock'
                    ELSE 'In Stock'
                END AS stockStatus
            FROM parts
            LEFT JOIN (
                SELECT
                    product_id,
                    SUM(available_quantity) AS available_quantity
                FROM inventory
                GROUP BY product_id
            ) AS inventory
                ON inventory.product_id = parts.number
        `);

        res.json(products);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Failed to retrieve products'
        });
    }
};


// Get a single part
exports.getProductById = async (req, res) => {
    try {
        const products = await db.query(
            'SELECT * FROM parts WHERE number = ?',
            [req.params.id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                error: 'Product not found'
            });
        }

        const inventory = await db.query(
            'SELECT available_quantity FROM inventory WHERE product_id = ?',
            [req.params.id]
        );

        const stock = inventory.length > 0
            ? inventory[0].available_quantity
            : 0;

        const product = products[0];

        if (stock <= 0) {
            product.stockStatus = 'Out of Stock';
        } else if (stock < 10) {
            product.stockStatus = 'Low Stock';
        } else {
            product.stockStatus = 'In Stock';
        }

        res.json(product);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Failed to retrieve product'
        });
    }
};