
const db = require('../config/database');
const { getAllParts, getPartByNumber } = require('../config/legacyApi');

// Check admin session
exports.me = async (req, res) => {
    res.json({
        authenticated: true,
        role: 'admin'
    });
};

// Search orders
exports.getOrders = async (req, res) => {
    try {
        const {
            startDate,
            endDate,
            status,
            minTotal,
            maxTotal
        } = req.query;

        let sql = `
            SELECT orders.*,
                   users.name AS customer_name,
                   users.email AS customer_email
            FROM orders
            LEFT JOIN users ON users.id = orders.user_id
            WHERE 1 = 1
        `;

        const params = [];

        if (startDate) {
            sql += ' AND orders.order_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            sql += ' AND orders.order_date < DATE_ADD(?, INTERVAL 1 DAY)';
            params.push(endDate);
        }

        if (status) {
            sql += ' AND orders.status = ?';
            params.push(status);
        }

        if (minTotal !== undefined) {
            sql += ' AND orders.total >= ?';
            params.push(minTotal);
        }

        if (maxTotal !== undefined) {
            sql += ' AND orders.total <= ?';
            params.push(maxTotal);
        }

        sql += ' ORDER BY orders.order_date DESC';

        const orders = await db.query(sql, params);

        res.json(orders);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to search orders'
        });
    }
};

// Get complete order details
exports.getOrderById = async (req, res) => {
    try {
        const orders = await db.query(
            `SELECT orders.*,
                    users.name AS customer_name,
                    users.email AS customer_email
             FROM orders
             JOIN users ON users.id = orders.user_id
             WHERE orders.id = ?`,
            [req.params.id]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                error: 'Order not found'
            });
        }

        // {Changed to accommodate legacy Database}
        const items = await db.query(
            `SELECT product_id, quantity, unit_price
            FROM order_items WHERE order_id = ?`,
            [req.params.id]
        );

        const parts = await getAllParts();

        for (const item of items) {
            const part = parts.find(p => p.number == item.product_id);
            item.name = part?.description ?? `Part ${item.product_id}`;
            item.weight = part?.weight ?? null;
        }


        const payments = await db.query(
            'SELECT * FROM payments WHERE order_id = ?',
            [req.params.id]
        );

        const shipments = await db.query(
            'SELECT * FROM shipments WHERE order_id = ?',
            [req.params.id]
        );

        res.json({
            order: orders[0],
            items,
            payments,
            shipments
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to get order details'
        });
    }
};

// Get shipping brackets
exports.getShippingRates = async (req, res) => {
    try {
        const rates = await db.query(
            `SELECT * FROM shipping_rates
             ORDER BY min_weight ASC`
        );

        res.json(rates);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to get shipping rates'
        });
    }
};

//****************************************************/

async function validateShippingRate(
    minWeight,
    maxWeight,
    charge,
    excludeId = null
) {
    minWeight = Number(minWeight);
    maxWeight = Number(maxWeight);
    charge = Number(charge);

    if (
        !Number.isFinite(minWeight) ||
        !Number.isFinite(maxWeight) ||
        !Number.isFinite(charge) ||
        minWeight < 0 ||
        maxWeight <= minWeight ||
        charge < 0
    ) {
        return false;
    }

    let sql = `
        SELECT id FROM shipping_rates
        WHERE min_weight < ?
          AND max_weight > ?
    `;

    const params = [maxWeight, minWeight];

    if (excludeId !== null) {
        sql += ' AND id != ?';
        params.push(excludeId);
    }

    const overlapping = await db.query(sql, params);

    return overlapping.length === 0;
}

// Add shipping bracket
exports.addShippingRate = async (req, res) => {
    try {
        const { min_weight, max_weight, charge } = req.body;

        const valid = await validateShippingRate(
            min_weight,
            max_weight,
            charge
        );

        if (!valid) {
            return res.status(400).json({
                error: 'Invalid or overlapping weight bracket'
            });
        }

        await db.query(
            `INSERT INTO shipping_rates
             (min_weight, max_weight, charge)
             VALUES (?, ?, ?)`,
            [
                Number(min_weight),
                Number(max_weight),
                Number(charge)
            ]
        );

        res.status(201).json({
            message: 'Shipping rate added'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to add shipping rate'
        });
    }
};

// Update shipping bracket
exports.updateShippingRate = async (req, res) => {
    try {
        const { min_weight, max_weight, charge } = req.body;
        const id = req.params.id;

        const valid = await validateShippingRate(
            min_weight,
            max_weight,
            charge,
            id
        );

        if (!valid) {
            return res.status(400).json({
                error: 'Invalid or overlapping weight bracket'
            });
        }

        const result = await db.query(
            `UPDATE shipping_rates
             SET min_weight = ?,
                 max_weight = ?,
                 charge = ?
             WHERE id = ?`,
            [
                Number(min_weight),
                Number(max_weight),
                Number(charge),
                id
            ]
        );

        if (Number(result.affectedRows) === 0) {
            return res.status(404).json({
                error: 'Shipping rate not found'
            });
        }

        res.json({
            message: 'Shipping rate updated'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to update shipping rate'
        });
    }
};

// Delete shipping bracket
exports.deleteShippingRate = async (req, res) => {
    try {
        const result = await db.query(
            'DELETE FROM shipping_rates WHERE id = ?',
            [req.params.id]
        );

        if (Number(result.affectedRows) === 0) {
            return res.status(404).json({
                error: 'Shipping rate not found'
            });
        }

        res.json({
            message: 'Shipping rate deleted'
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to delete shipping rate'
        });
    }
};
