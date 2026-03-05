const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  status: { type: String, enum: ['DRAFT', 'PAID'], default: 'DRAFT' },
  // Tax & currency (bonus features)
  taxRate: { type: Number, default: 0 },       // percentage e.g. 10 = 10%
  taxAmount: { type: Number, default: 0 },
  subtotal: { type: Number, default: 0 },
  currency: { type: String, default: 'USD' },   // ISO code e.g. USD, EUR, INR
  // Totals
  total: { type: Number, default: 0 },
  amountPaid: { type: Number, default: 0 },
  balanceDue: { type: Number, default: 0 },
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
