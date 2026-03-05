import React from 'react';
import { Calendar, User, Download, Send, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

const InvoiceHeader = ({ invoice, onDownloadPDF }) => {
    const isOverdue = invoice.isOverdue || (invoice.status !== 'PAID' && new Date(invoice.dueDate) < new Date());

    return (
        <motion.div
            className="invoice-header mb-8 fade-in"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                        Invoice <span style={{ color: 'var(--text-muted)' }}>#{invoice.invoiceNumber}</span>
                    </h1>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <motion.span
                            className={`badge ${invoice.status === 'PAID' ? 'badge-paid' : 'badge-draft'}`}
                            animate={invoice.status === 'PAID' ? {} : { scale: [1, 1.05, 1] }}
                            transition={{ repeat: Infinity, duration: 2.5 }}
                        >
                            {invoice.status}
                        </motion.span>
                        {isOverdue && (
                            <motion.span
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
                                    padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                    background: 'rgba(239,68,68,0.15)', color: '#ef4444',
                                    fontSize: '0.75rem', fontWeight: '700', border: '1px solid rgba(239,68,68,0.4)',
                                }}
                            >
                                <AlertTriangle size={12} /> OVERDUE
                            </motion.span>
                        )}
                        {invoice.currency && invoice.currency !== 'USD' && (
                            <span style={{
                                padding: '0.25rem 0.75rem', borderRadius: '9999px',
                                background: 'rgba(139,92,246,0.15)', color: '#8b5cf6',
                                fontSize: '0.75rem', fontWeight: '700', border: '1px solid rgba(139,92,246,0.4)',
                            }}>
                                {invoice.currency}
                            </span>
                        )}
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="btn-outline"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                        onClick={onDownloadPDF}
                    >
                        <Download size={16} /> Download PDF
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                        <Send size={16} /> Send Invoice
                    </motion.button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <motion.div
                    className="card" style={{ padding: '1.5rem' }}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem', color: 'var(--text-muted)' }}>
                        <User size={18} style={{ marginRight: '0.5rem' }} />
                        <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Customer</span>
                    </div>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>{invoice.customerName}</h3>
                </motion.div>

                <motion.div
                    className="card" style={{ padding: '1.5rem' }}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                >
                    <div style={{ display: 'flex', gap: '2rem' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                                <Calendar size={18} style={{ marginRight: '0.5rem' }} />
                                <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Issue Date</span>
                            </div>
                            <p style={{ fontWeight: '600' }}>{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</p>
                        </div>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                                <Calendar size={18} style={{ marginRight: '0.5rem' }} />
                                <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Due Date</span>
                            </div>
                            <p style={{ fontWeight: '600', color: isOverdue ? '#ef4444' : 'inherit' }}>
                                {format(new Date(invoice.dueDate), 'MMM dd, yyyy')}
                                {isOverdue && <span style={{ fontSize: '0.75rem', marginLeft: '0.5rem' }}>⚠</span>}
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
};

export default InvoiceHeader;
