const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const path = require('path');

const app = express();
const clientDistPath = path.join(__dirname, 'client', 'dist');

// Middleware
app.use(express.json());

// Add security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
});

// Middleware to ensure DB connection on serverless requests
app.use(async (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/signup' || req.path === '/signin' || req.path === '/protected') {
        try {
            await connectDB();
        } catch (err) {
            console.error('Database connection error in request:', err);
            return res.status(500).json({ message: 'Database connection failed' });
        }
    }
    next();
});

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

if (!process.env.JWT_SECRET) {
    console.warn('Warning: JWT_SECRET is not set. Using fallback development secret.');
}

const normalizeEmail = (value = '') => String(value).trim().toLowerCase();
const normalizeUsername = (value = '') => String(value).trim();

const escapeRegex = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const signupHandler = async (req, res) => {
    try {
        const username = normalizeUsername(req.body?.username);
        const email = normalizeEmail(req.body?.email);
        const password = String(req.body?.password || '');

        if (!username || !email || !password) {
            return res.status(400).json({
                message: 'Username, email and password are required'
            });
        }

        const existingUser = await User.findOne({ 
            $or: [{ email }, { username }] 
        });

        if (existingUser) {
            return res.status(400).json({ 
                message: 'User already exists' 
            });
        }

        const user = new User({
            username,
            email,
            password
        });

        await user.save();
        const token = jwt.sign(
            { userId: user._id }, 
            JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.status(201).json({ token });

    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ 
            message: 'Error creating user' 
        });
    }
};

const signinHandler = async (req, res) => {
    try {
        const identifier = String(req.body?.identifier || req.body?.email || '').trim();
        const password = String(req.body?.password || '');

        if (!identifier || !password) {
            return res.status(400).json({
                message: 'Email or username and password are required'
            });
        }

        const normalizedEmail = normalizeEmail(identifier);
        const user = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { username: { $regex: `^${escapeRegex(identifier)}$`, $options: 'i' } }
            ]
        });
        
        if (!user) {
            return res.status(401).json({ 
                message: 'Invalid credentials' 
            });
        }

        const isValidPassword = await user.comparePassword(password);
        if (!isValidPassword) {
            return res.status(401).json({ 
                message: 'Invalid credentials' 
            });
        }

        const token = jwt.sign(
            { userId: user._id }, 
            JWT_SECRET, 
            { expiresIn: '24h' }
        );

        res.json({ token });

    } catch (error) {
        console.error('Signin error:', error);
        res.status(500).json({ 
            message: 'Error during signin' 
        });
    }
};

// Authentication routes (new /api endpoints + legacy compatibility)
app.post('/api/signup', signupHandler);
app.post('/api/signin', signinHandler);
app.post('/signup', signupHandler);
app.post('/signin', signinHandler);

// Middleware to protect routes
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            message: 'Authentication required' 
        });
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                message: 'Invalid or expired token' 
            });
        }
        req.user = user;
        next();
    });
};

// Protected route example
app.get('/api/protected', authenticateToken, (req, res) => {
    res.json({ 
        message: 'Access granted to protected route' 
    });
});

app.get('/protected', authenticateToken, (req, res) => {
    res.json({ 
        message: 'Access granted to protected route' 
    });
});

// Serve React build assets in production.
if (require('fs').existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/')) {
            return next();
        }
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
}

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// Connect to MongoDB first, then start server
const startServer = async () => {
    await connectDB();
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

module.exports = app;