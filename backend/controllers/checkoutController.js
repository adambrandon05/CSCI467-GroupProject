const db = require('../config/database');
const { getAllParts, getPartByNumber } = require('../config/legacyApi');
const { authorizePayment } = require('../services/paymentService');
const { sendPaymentConfirmationEmail } = require('../services/emailService');

// Place an order
exports.placeOrder = async (req, res) => {
    let conn;

    try {
        const userId = req.session.userId;

        const {
            email,
            firstName,
            lastName,
            street,
            city,
            state,
            zip,
            cardNumber,
            expiration,
            cvv
        } = req.body;

        if (!firstName || !lastName || !street || !city || !state || !zip) {
            return res.status(400).json({
                error: 'Shipping information is required'
            });
        }

        const shippingAddress =
            `${firstName} ${lastName}, ${street}, ${city}, ${state} ${zip}`;

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                error: 'Invalid email address'
            });
        }

        conn = await db.getConnection();
        await conn.beginTransaction();

        // Get active cart
        const carts = await conn.query(
            `SELECT id FROM carts
             WHERE user_id = ? AND status = 'active'
             FOR UPDATE`,
            [userId]
        );

        if (carts.length === 0) {
            await conn.rollback();

            return res.status(400).json({
                error: 'No active cart found'
            });
        }

        const cartId = carts[0].id;

        // Get cart items, prices, weights, and inventory {Changed to accommodate legacy Database}
        const items = await conn.query(
            `SELECT cart_items.product_id,
                    cart_items.quantity,
                    inventory.available_quantity
            FROM cart_items
            LEFT JOIN inventory
                ON inventory.product_id = cart_items.product_id
            WHERE cart_items.cart_id = ?
            FOR UPDATE`,
            [cartId]
        );

        const parts = await getAllParts();

        for (const item of items) {
            const part = parts.find(p => p.number == item.product_id);
            item.name = part.description;
            item.price = part.price;
            item.weight = part.weight;
        }

        if (items.length === 0) {
            await conn.rollback();

            return res.status(400).json({
                error: 'Cart is empty'
            });
        }

        let subtotal = 0;
        let weight = 0;

        // Check inventory and calculate order totals
        for (const item of items) {
            if (item.quantity <= 0 ||
                item.available_quantity === null ||
                item.quantity > item.available_quantity) {
                await conn.rollback();

                return res.status(409).json({
                    error: `Not enough stock for ${item.name}`
                });
            }

            subtotal += Number(item.price) * item.quantity;
            weight += Number(item.weight) * item.quantity;
        }

        subtotal = Number(subtotal.toFixed(2));
        weight = Number(weight.toFixed(2));

        // Get shipping rate based on total weight
        const rates = await conn.query(
            `SELECT id, charge FROM shipping_rates
             WHERE min_weight <= ? AND max_weight >= ?
             ORDER BY min_weight DESC
             LIMIT 1`,
            [weight, weight]
        );

        if (rates.length === 0) {
            await conn.rollback();

            return res.status(400).json({
                error: 'No shipping rate available for this order'
            });
        }

        const rateId = rates[0].id;
        const shippingCost = subtotal > 250 ? 0 : Number(rates[0].charge);
        const total = Number((subtotal + shippingCost).toFixed(2));

        // Simulate payment authorization
        let authorizationNumber;

        try {
            authorizationNumber = authorizePayment(
                cardNumber,
                expiration,
                cvv,
                total
            );
        } catch (error) {
            await conn.rollback();

            return res.status(400).json({
                error: error.message
            });
        }

        // Create order
        const order = await conn.query(
            `INSERT INTO orders
                (user_id, total, status, shipping_address, email)
             VALUES (?, ?, 'authorized', ?, ?)`,
            [userId, total, shippingAddress, email]
        );

        const orderId = Number(order.insertId);

        // Create order items and update inventory
        for (const item of items) {
            await conn.query(
                `INSERT INTO order_items
                    (order_id, product_id, quantity, unit_price)
                 VALUES (?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.price
                ]
            );

            await conn.query(
                `UPDATE inventory
                 SET available_quantity = available_quantity - ?
                 WHERE product_id = ?`,
                [item.quantity, item.product_id]
            );

            await conn.query(
                `INSERT INTO inventory_transactions
                    (product_id, user_id, quantity_change, transaction_type)
                 VALUES (?, ?, ?, 'sale')`,
                [item.product_id, userId, -item.quantity]
            );
        }

        // Create payment record
        await conn.query(
            `INSERT INTO payments
                (order_id, amount, payment_status, payment_reference)
             VALUES (?, ?, 'authorized', ?)`,
            [orderId, total, authorizationNumber]
        );

        // Create pending shipment
        await conn.query(
            `INSERT INTO shipments
                (order_id, rate_id, shipping_status, shipping_cost)
             VALUES (?, ?, 'pending', ?)`,
            [orderId, rateId, shippingCost]
        );

        // Mark cart as completed
        await conn.query(
            `UPDATE carts SET status = 'completed'
             WHERE id = ?`,
            [cartId]
        );

        await conn.commit();

        // Send order confirmation email
        try {
            await sendPaymentConfirmationEmail(
                email,
                `${firstName} ${lastName}`,
                orderId,
                authorizationNumber
            );
        } catch (error) {
            console.error('Failed to send order confirmation:', error);
        }

        res.status(201).json({
            message: 'Order placed successfully',
            orderId,
            subtotal,
            shippingCost,
            total,
            authorizationNumber,
            simulatedPayment: true
        });

    } catch (error) {
        if (conn) {
            try {
                await conn.rollback();
            } catch (err) {
                console.error(err);
            }
        }

        console.error(error);

        res.status(500).json({
            error: 'Failed to place order'
        });

    } finally {
        if (conn) conn.release();
    }
};

// Get checkout summary
exports.getSummary = async (req, res) => {
    try {
        // {Changed to accommodate legacy Database}
        const items = await db.query(`
            SELECT cart_items.product_id, cart_items.quantity
            FROM cart_items
            JOIN carts ON carts.id = cart_items.cart_id
            WHERE carts.user_id = ?
            AND carts.status = 'active'
        `, [req.session.userId]);

        const parts = await getAllParts();

        for (const item of items) {
            const part = parts.find(p => p.number == item.product_id);
            item.price = part.price;
            item.weight = part.weight;
        }

        let subtotal = 0;
        let weight = 0;

        for (const item of items) {
            subtotal += Number(item.price) * item.quantity;
            weight += Number(item.weight) * item.quantity;
        }

        subtotal = Number(subtotal.toFixed(2));
        weight = Number(weight.toFixed(2));

        if (items.length === 0) {
            return res.json({
                subtotal: 0,
                shippingCost: 0,
                total: 0
            });
        }

        const rates = await db.query(`
            SELECT charge FROM shipping_rates
            WHERE min_weight <= ? AND max_weight >= ?
            ORDER BY min_weight DESC
            LIMIT 1
        `, [weight, weight]);

        if (rates.length === 0) {
            return res.status(400).json({
                error: 'No shipping rate available'
            });
        }

        const shippingCost = subtotal > 250
            ? 0 : Number(rates[0].charge);

        const total = Number(
            (subtotal + shippingCost).toFixed(2)
        );

        res.json({
            subtotal,
            shippingCost,
            total
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to get checkout summary'
        });
    }
};