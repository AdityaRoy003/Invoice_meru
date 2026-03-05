const mongoose = require('mongoose');
const PDFDocument = require('pdfkit');
const Invoice = require('../models/Invoice');
const InvoiceLine = require('../models/InvoiceLine');
const Payment = require('../models/Payment');

// Helper: find invoice by invoiceNumber OR MongoDB _id
const findInvoice = async (id) => {
    const trimmed = id.trim();
    let invoice = await Invoice.findOne({ invoiceNumber: trimmed });
    if (!invoice && trimmed.length === 24) {
        invoice = await Invoice.findOne({ _id: new mongoose.Types.ObjectId(trimmed) });
    }
    return invoice;
};

// GET /api/invoices/:id
exports.getInvoiceDetails = async (req, res) => {
    try {
        const invoice = await findInvoice(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        const lineItems = await InvoiceLine.find({ invoiceId: invoice._id });
        const payments = await Payment.find({ invoiceId: invoice._id });

        // Overdue flag (compare dueDate with today server-side)
        const isOverdue = invoice.status !== 'PAID' && new Date(invoice.dueDate) < new Date();

        res.status(200).json({ ...invoice._doc, lineItems, payments, isOverdue });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// POST /api/invoices/:id/payments
exports.addPayment = async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0)
            return res.status(400).json({ message: 'Amount must be greater than 0' });

        const invoice = await findInvoice(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        if (amount > invoice.balanceDue)
            return res.status(400).json({ message: 'Amount exceeds balance due' });

        const payment = new Payment({ invoiceId: invoice._id, amount });
        await payment.save();

        invoice.amountPaid += amount;
        invoice.balanceDue = Math.max(0, invoice.balanceDue - amount);
        if (invoice.balanceDue === 0) invoice.status = 'PAID';
        await invoice.save();

        res.status(201).json({ message: 'Payment added successfully', payment, invoice });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PATCH /api/invoices/:id/archive
exports.archiveInvoice = async (req, res) => {
    try {
        const invoice = await findInvoice(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        invoice.isArchived = true;
        await invoice.save();
        res.status(200).json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// PATCH /api/invoices/:id/restore
exports.restoreInvoice = async (req, res) => {
    try {
        const invoice = await findInvoice(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        invoice.isArchived = false;
        await invoice.save();
        res.status(200).json(invoice);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET /api/invoices/:id/pdf  — Download PDF
exports.downloadPDF = async (req, res) => {
    try {
        const invoice = await findInvoice(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        const lineItems = await InvoiceLine.find({ invoiceId: invoice._id });
        const payments = await Payment.find({ invoiceId: invoice._id });

        const doc = new PDFDocument({ margin: 50 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
        doc.pipe(res);

        const sym = currencySymbol(invoice.currency);
        const fmt = (n) => `${sym}${Number(n).toFixed(2)}`;

        // ── Header ──────────────────────────────────────────────
        doc.fontSize(22).font('Helvetica-Bold').text('INVOICE', { align: 'right' });
        doc.fontSize(11).font('Helvetica').text(`#${invoice.invoiceNumber}`, { align: 'right' });
        doc.moveDown();

        doc.fontSize(13).font('Helvetica-Bold').text('Bill To:');
        doc.fontSize(11).font('Helvetica').text(invoice.customerName);
        doc.moveDown(0.5);

        const issueStr = new Date(invoice.issueDate).toDateString();
        const dueStr = new Date(invoice.dueDate).toDateString();
        doc.text(`Issue Date: ${issueStr}`);
        doc.text(`Due Date:   ${dueStr}`);
        doc.text(`Status:     ${invoice.status}`);
        if (invoice.currency !== 'USD') doc.text(`Currency:   ${invoice.currency}`);
        doc.moveDown();

        // ── Line Items Table ─────────────────────────────────────
        const tableTop = doc.y;
        const cols = { desc: 50, qty: 300, price: 370, total: 450 };
        doc.font('Helvetica-Bold').fontSize(10);
        doc.text('Description', cols.desc, tableTop);
        doc.text('Qty', cols.qty, tableTop, { width: 50, align: 'right' });
        doc.text('Unit Price', cols.price, tableTop, { width: 70, align: 'right' });
        doc.text('Line Total', cols.total, tableTop, { width: 70, align: 'right' });
        doc.moveTo(50, doc.y + 4).lineTo(550, doc.y + 4).stroke();

        doc.font('Helvetica').fontSize(10);
        lineItems.forEach((item) => {
            const y = doc.y + 6;
            doc.text(item.description, cols.desc, y);
            doc.text(String(item.quantity), cols.qty, y, { width: 50, align: 'right' });
            doc.text(fmt(item.unitPrice), cols.price, y, { width: 70, align: 'right' });
            doc.text(fmt(item.lineTotal), cols.total, y, { width: 70, align: 'right' });
        });

        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // ── Totals ───────────────────────────────────────────────
        const totRight = 490;
        const row = (label, value, bold = false) => {
            const y = doc.y;
            if (bold) doc.font('Helvetica-Bold'); else doc.font('Helvetica');
            doc.fontSize(10).text(label, 350, y, { width: 120, align: 'left' });
            doc.text(value, totRight, y, { width: 60, align: 'right' });
            doc.moveDown(0.4);
        };

        row('Subtotal', fmt(invoice.subtotal || invoice.total));
        if (invoice.taxRate > 0) {
            row(`Tax (${invoice.taxRate}%)`, fmt(invoice.taxAmount));
        }
        row('Total', fmt(invoice.total), true);
        row('Amount Paid', fmt(invoice.amountPaid));
        row('Balance Due', fmt(invoice.balanceDue), true);

        // ── Payment History ──────────────────────────────────────
        if (payments.length > 0) {
            doc.moveDown();
            doc.font('Helvetica-Bold').fontSize(11).text('Payment History');
            doc.font('Helvetica').fontSize(10);
            payments.forEach((p) => {
                doc.text(`${new Date(p.paymentDate).toDateString()}   ${fmt(p.amount)}`);
            });
        }

        doc.moveDown(2);
        doc.font('Helvetica').fontSize(9).fillColor('gray')
            .text('Thank you for your business!', { align: 'center' });

        doc.end();
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Helper: currency symbol lookup
function currencySymbol(code) {
    const map = { USD: '$', EUR: '€', GBP: '£', INR: '₹', JPY: '¥', CAD: 'CA$', AUD: 'A$' };
    return map[code] || code + ' ';
}

// POST /api/invoices — create invoice with line items, tax, and currency
exports.createInvoice = async (req, res) => {
    try {
        const { invoiceNumber, customerName, dueDate, lineItems, taxRate = 0, currency = 'USD' } = req.body;

        const invoice = new Invoice({ invoiceNumber, customerName, dueDate, taxRate, currency, status: 'DRAFT', isArchived: false });
        const savedInvoice = await invoice.save();

        let subtotal = 0;
        const savedLineItems = [];
        for (const item of lineItems) {
            const lineTotal = item.quantity * item.unitPrice;
            subtotal += lineTotal;
            const line = new InvoiceLine({ invoiceId: savedInvoice._id, ...item, lineTotal });
            savedLineItems.push(await line.save());
        }

        const taxAmount = parseFloat(((subtotal * taxRate) / 100).toFixed(2));
        const total = parseFloat((subtotal + taxAmount).toFixed(2));

        savedInvoice.subtotal = subtotal;
        savedInvoice.taxAmount = taxAmount;
        savedInvoice.total = total;
        savedInvoice.balanceDue = total;
        await savedInvoice.save();

        res.status(201).json({ ...savedInvoice._doc, lineItems: savedLineItems });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
