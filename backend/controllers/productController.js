const db = require('../config/database');
const { getAllParts, getPartByNumber } = require('../config/legacyApi');


// Get all parts {Changed to accommodate legacy Database}
exports.getAllProducts = async (req, res) => {
    try {
        const parts = await getAllParts();
        const inventory = await db.query('SELECT * FROM inventory');

        const products = parts.map(part => {
            const stock = inventory.find(i => i.product_id == part.number)?.available_quantity ?? 0;

            return {
                ...part,
                available_quantity: stock,
                stockStatus: stock <= 0 ? 'Out of Stock' : stock < 10 ? 'Low Stock' : 'In Stock'
            };
        });

        res.json(products);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Failed to retrieve products'
        });
    }
};


// Get a single part {Changed to accommodate legacy Database}
exports.getProductById = async (req, res) => {
    try {
        const product = await getPartByNumber(req.params.id);

        if (!product) {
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