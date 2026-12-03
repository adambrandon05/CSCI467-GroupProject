const db = require('../config/database');

// Register new user
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Name, email, and password are required'
            });
        }

        if (password.length < 6 || password.length > 64) {
            return res.status(400).json({
                error: 'Password must be between 6 and 64 characters long'
            });
        }

        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                error: 'Please enter a valid email address'
            });
        }



        const normalizedEmail = email.trim().toLowerCase();

        const existingUsers = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        const result = await db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [name.trim(), normalizedEmail, password, 'customer']
        );

        res.status(201).json({
            message: 'Account created successfully',
            userId: result.insertId.toString()
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        res.status(500).json({
            error: 'Registration failed'
        });
    }
};

// Login existing user
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Email and password are required'
            });
        }

        const users = await db.query(
            `SELECT id, name, email, password, role
             FROM users
             WHERE email = ?`,
            [email.trim().toLowerCase()]
        );

        if (
            users.length === 0 ||
            users[0].password !== password
        ) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        const user = users[0];

        req.session.regenerate((err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({
                    error: 'Session error'
                });
            }

            req.session.userId = Number(user.id);

            req.session.save((err) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({
                        error: 'Session error'
                    });
                }

                res.json({
                    message: 'Login successful',
                    user: {
                        id: Number(user.id),
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                });
            });
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Login failed'
        });
    }
};

// Check currently logged-in user
exports.me = async (req, res) => {
    try {
        const users = await db.query(
            `SELECT id, name, email, role
             FROM users
             WHERE id = ?`,
            [req.session.userId]
        );

        if (users.length === 0) {
            return res.status(401).json({
                error: 'User not found'
            });
        }

        const user = users[0];

        res.json({
            user: {
                id: Number(user.id),
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'Failed to retrieve user'
        });
    }
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({
                error: 'Logout failed'
            });
        }

        res.clearCookie('connect.sid', {
            path: '/'
        });

        res.json({
            message: 'Logged out successfully'
        });
    });
};
