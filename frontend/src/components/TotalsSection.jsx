import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/currency';

const TotalsSection = ({ total, amountPaid, balanceDue, taxRate = 0, taxAmount = 0, subtotal, currency = 'USD' }) => {
    const sub = subtotal ?? (total - taxAmount);

    const Row = ({ label, value, bold, color, borderTop }) => (
        <div style={{
            display: 'flex', justifyContent: 'space-between',
            marginBottom: bold && !borderTop ? '0' : '0.75rem',
            paddingTop: borderTop ? '1rem' : '0',
            borderTop: borderTop ? '1px solid var(--border)' : 'none',
        }}>
            <span style={{ color: bold ? 'var(--text-main)' : 'var(--text-muted)', fontWeight: bold ? '700' : '400', fontSize: bold ? '1rem' : '0.9rem' }}>
                {label}
            </span>
            <span style={{ fontWeight: bold ? '700' : '600', fontSize: bold === 'large' ? '1.5rem' : '1rem', color: color || 'inherit' }}>
                {value}
            </span>
        </div>
    );

    return (
        <motion.div
            className="card fade-in"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            style={{ marginTop: '0' }}
        >
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '1.25rem', color: 'var(--text-muted)' }}>Summary</h3>
            {taxRate > 0 && (
                <>
                    <Row label="Subtotal" value={formatCurrency(sub, currency)} />
                    <Row label={`Tax (${taxRate}%)`} value={formatCurrency(taxAmount, currency)} />
                    <div style={{ height: '1px', background: 'var(--border)', margin: '0.75rem 0' }} />
                </>
            )}
            <Row label="Total Amount" value={formatCurrency(total, currency)} />
            <Row label="Amount Paid" value={`− ${formatCurrency(amountPaid, currency)}`} color="var(--success)" />
            <div style={{ height: '1px', background: 'var(--border)', margin: '1rem 0' }} />
            <Row label="Balance Due" value={formatCurrency(balanceDue, currency)} bold="large" color="var(--primary)" borderTop={false} />
        </motion.div>
    );
};

export default TotalsSection;
