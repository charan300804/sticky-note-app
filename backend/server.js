require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/notes');
const { initBlockchain } = require('./utils/blockchain');

const app = express();

// Middleware
app.use(helmet()); // Secure headers
app.use(morgan('dev')); // Logging
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

app.use(cors({ origin: true, credentials: true })); // Allow all origins for dev

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong on the server!' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (process.env.MONGO_URI) {
            try {
                await mongoose.connect(process.env.MONGO_URI, {
                    serverSelectionTimeoutMS: 8000,
                });
                console.log('✅ Connected to MongoDB Local');
            } catch (dbErr) {
                console.error('⚠️  MongoDB connection failed:', dbErr.message);
                console.log('Server will start without DB. Check Atlas IP whitelist.');
            }
        } else {
            console.log('MONGO_URI is not set. Running without DB connection.');
        }

        try {
            await initBlockchain();
        } catch (blockchainErr) {
            console.warn('Blockchain init skipped (Hardhat not running?):', blockchainErr.message);
        }

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
    }
};

startServer();
