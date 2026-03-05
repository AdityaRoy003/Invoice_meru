const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const invoiceRoutes = require('./routes/invoiceRoutes');
const authRoutes = require('./routes/authRoutes');

const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invoice-system';

console.log('Connecting to:', MONGODB_URI);

mongoose.connect(MONGODB_URI, { family: 4 })
    .then(() => {
        console.log('Connected to MongoDB');

        const app = express();
        app.use(cors());
        app.use(express.json());

        // Public auth routes
        app.use('/api/auth', authRoutes);

        // Protected invoice routes (JWT required)
        app.use('/api/invoices', invoiceRoutes);

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });
