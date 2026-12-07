const db = require('../config/database');
const { getAllParts, getPartByNumber } = require('../config/legacyApi');
const { sendShippingEmail } = require('../services/emailService');

// Get orders waiting to ship
exports.getOrders = async (req, res) => {
    try {
        const orders = await db.query(
            "SELECT * FROM orders WHERE status = 'authorized'"
        );

        res.json(orders);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to get orders' });
    }
};

// Get order details
exports.getOrderById = async (req, res) => {
    try {
        const orders = await db.query(`
            SELECT orders.*,
                users.name AS customer_name,
                orders.email AS customer_email
            FROM orders
            JOIN users ON orders.user_id = users.id
            WHERE orders.id = ?
        `, [req.params.id]);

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
        res.status(500).json({ error: 'Failed to get order details' });
    }
};

// Mark order as shipped
exports.shipOrder = async (req, res) => {
    let conn;

    try {
        conn = await db.getConnection();
        await conn.beginTransaction();

        const order = await conn.query(
            `UPDATE orders SET status = 'shipped'
             WHERE id = ? AND status = 'authorized'`,
            [req.params.id]
        );

        if (Number(order.affectedRows) === 0) {
            await conn.rollback();
            return res.status(409).json({
                error: 'Order not found or already shipped'
            });
        }

        const shipment = await conn.query(
            `UPDATE shipments SET shipping_status = 'shipped'
             WHERE order_id = ? AND shipping_status = 'pending'`,
            [req.params.id]
        );

        if (Number(shipment.affectedRows) === 0) {
            await conn.rollback();
            return res.status(409).json({
                error: 'Pending shipment not found'
            });
        }

        const customers = await conn.query(`
            SELECT users.name, orders.email
            FROM orders
            JOIN users ON orders.user_id = users.id
            WHERE orders.id = ?
        `, [req.params.id]);

        await conn.commit();

        try {
            await sendShippingEmail(
                customers[0].email,
                customers[0].name,
                req.params.id
            );
        } catch (error) {
            console.error('Failed to send shipping email:', error);
        }

        res.json({ message: 'Order shipped successfully' });

    } catch (error) {
        if (conn) {
            try {
                await conn.rollback();
            } catch (err) {
                console.error(err);
            }
        }

        console.error(error);
        res.status(500).json({ error: 'Failed to ship order' });

    } finally {
        if (conn) conn.release();
    }
};
    exports.getInventory = async (req, res) => {
        try {
            // {Changed to accommodate legacy Database}
            const parts = await getAllParts();
            const inventory = await db.query('SELECT * FROM inventory');

            const products = parts.map(part => ({
                product_id: part.number,
                name: part.description,
                available_quantity: inventory.find(i => i.product_id == part.number)?.available_quantity ?? 0
            }));

            products.sort((a, b) => a.name.localeCompare(b.name));

                res.json(products);

        }
        catch (error) {
            console.error(error);
            res.status(500).json({
                error: 'Failed to get inventory'
            });
        }
    }
    exports.receiveInventory = async (req, res) => {
        let conn;

        const productId = Number(req.params.id);
        const quantity = Number(req.body.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                error: 'Enter valid quantity'
            });
        }

        try {
            conn = await db.getConnection();
            await conn.beginTransaction();

            const product = await getPartByNumber(productId);

            if (!product) {
                await conn.rollback();

                return res.status(404).json({
                    error: 'Product not found'
                });
            }
            await conn.query(`
            INSERT INTO inventory
                (product_id, available_quantity)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE
                available_quantity = available_quantity + ?
        `, [productId, quantity, quantity]);

        await conn.query(`
            INSERT INTO inventory_transactions
                (product_id, user_id, quantity_change,
                 transaction_type)
            VALUES (?, ?, ?, ?)
        `, [
            productId,
            req.session.userId,
            quantity,
            'receiving'
        ]);

        await conn.commit();

        res.json({
            message: 'Inventory received successfully'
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
            error: 'Failed to receive inventory'
        });

    } finally {
        if (conn) conn.release();
        }
};

exports.exportInventory = async (req, res) => {
    try {
        // {Changed to accommodate legacy Database}
        const parts = await getAllParts();
        const inventory = await db.query('SELECT * FROM inventory');

        const products = parts.map(part => ({
            part_number: part.number,
            description: part.description,
            available_quantity: inventory.find(i => i.product_id == part.number)?.available_quantity ?? 0,
            unit_price: part.price
        }));

        function csvCell(value) {
            let text = String(value ?? '');

            if (/^\s*[=+\-@]/.test(text)) {
                text = "'" + text;
            }

            return '"' + text.replace(/"/g, '""') + '"';
        }

        const lines = [
            'Part Number,Description,Available Quantity,Unit Price'
        ];

        for (const product of products) {
            const row = [
                csvCell(product.part_number),
                csvCell(product.description),
                csvCell(product.available_quantity),
                csvCell(Number(product.unit_price).toFixed(2))
            ];

            lines.push(row.join(','));
        }

        const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');

        res.setHeader(
            'Content-Disposition',
            'attachment; filename="inventory.csv"'
        );
        res.setHeader('Cache-Control', 'no-store');

        res.send(csv);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to export inventory'
        });
    }
};