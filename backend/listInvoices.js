const mongoose = require('mongoose');
const Invoice = require('./models/Invoice');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invoice-system';

async function listInvoices() {
    try {
        await mongoose.connect(MONGODB_URI, { family: 4 });
        const invoices = await Invoice.find({});
        console.log('Invoices found:', invoices.length);
        invoices.forEach(inv => {
            console.log(`ID: ${inv._id}, Number: ${inv.invoiceNumber}, Customer: ${inv.customerName}`);
        });
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

listInvoices();
