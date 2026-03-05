/**
 * Full reseed script - creates admin user + invoice with tax and currency
 * Run: node seed.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Invoice = require('./models/Invoice');
const InvoiceLine = require('./models/InvoiceLine');
const Payment = require('./models/Payment');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/invoice-system';

async function seed() {
    await mongoose.connect(MONGO_URI, { family: 4 });
    console.log('Connected to MongoDB');

    // ── Create admin user ─────────────────────────────────────
    const existing = await User.findOne({ email: 'admin@invoice.com' });
    if (!existing) {
        const hashed = await bcrypt.hash('admin123', 10);
        await User.create({ email: 'admin@invoice.com', password: hashed, name: 'Admin' });
        console.log('Created user: admin@invoice.com / admin123');
    } else {
        console.log('Admin user already exists');
    }

    // ── Drop existing invoice data ────────────────────────────
    await Invoice.deleteMany({});
    await InvoiceLine.deleteMany({});
    await Payment.deleteMany({});
    console.log('Cleared old invoice data');

    // ── Create invoice with tax (10%) and currency (USD) ──────
    const taxRate = 10;
    const currency = 'USD';
    const lineItems = [
        { description: 'Brand Identity Design', quantity: 1, unitPrice: 800 },
        { description: 'Website Consultation', quantity: 3, unitPrice: 150 },
        { description: 'Monthly Retainer (Feb)', quantity: 1, unitPrice: 200 },
    ];

    const invoice = new Invoice({
        invoiceNumber: 'INV-2024-001',
        customerName: 'Alex Rivera',
        issueDate: new Date('2024-01-15'),
        dueDate: new Date('2024-03-31'),  // past date → triggers OVERDUE badge
        taxRate, currency, status: 'DRAFT', isArchived: false,
    });
    const saved = await invoice.save();

    let subtotal = 0;
    for (const item of lineItems) {
        const lineTotal = item.quantity * item.unitPrice;
        subtotal += lineTotal;
        await InvoiceLine.create({ invoiceId: saved._id, ...item, lineTotal });
    }

    const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
    const total = parseFloat((subtotal + taxAmount).toFixed(2));

    saved.subtotal = subtotal;
    saved.taxAmount = taxAmount;
    saved.total = total;
    saved.balanceDue = total;
    await saved.save();

    console.log(`Created invoice INV-2024-001 for Alex Rivera`);
    console.log(`  Subtotal:  $${subtotal}`);
    console.log(`  Tax (10%): $${taxAmount}`);
    console.log(`  Total:     $${total}`);
    console.log(`  Status:    DRAFT (overdue — dueDate is in the past)`);

    await mongoose.disconnect();
    console.log('\nSeed complete!');
}

seed().catch(err => { console.error(err); process.exit(1); });
