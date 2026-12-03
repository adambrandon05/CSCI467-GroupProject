
const db = require('../config/database');

async function requireAdmin(req, res, next) {
    try {
        if (!req.session?.userId) {
            return res.status(401).json({
                error: 'Not logged in'
            });
        }

        const users = await db.query(
            `SELECT role
             FROM users
             WHERE id = ?`,
            [req.session.userId]
        );

        if (
            users.length === 0 ||
            users[0].role !== 'admin'
        ) {
            return res.status(403).json({
                error: 'Admin access required'
            });
        }

        next();
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: 'Failed to verify administrator'
        });
    }
}

module.exports = requireAdmin;
