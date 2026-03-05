const mongoose = require('mongoose');
const Invoice = require('./models/Invoice');
const InvoiceLine = require('./models/InvoiceLine');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invoice-system';

async function directSeed() {
    try {
        await mongoose.connect(MONGODB_URI, { family: 4 });
        console.log('Connected to MongoDB');

        // Clean up
        await Invoice.deleteMany({});
        await InvoiceLine.deleteMany({});

        const invoice = new Invoice({
            invoiceNumber: "INV-2024-001",
            customerName: "Alex Rivera",
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            status: 'DRAFT',
            total: 1500,
            amountPaid: 0,
            balanceDue: 1500,
            isArchived: false
        });

        const savedInvoice = await invoice.save();

        const lines = [
            { invoiceId: savedInvoice._id, description: "Brand Identity Design", quantity: 1, unitPrice: 1000, lineTotal: 1000 },
            { invoiceId: savedInvoice._id, description: "Website Consultation", quantity: 2, unitPrice: 250, lineTotal: 500 }
        ];

        await InvoiceLine.insertMany(lines);

        console.log('Direct seed successful!');
        console.log('Invoice ID:', savedInvoice._id);

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
}

directSeed();
