import React, { useState } from 'react';
import { X, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../utils/currency';

const PaymentModal = ({ isOpen, onClose, onSubmit, balanceDue, currency = 'USD' }) => {
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        const val = parseFloat(amount);
        if (isNaN(val) || val <= 0) {
            setError('Please enter a valid amount greater than 0');
            return;
        }
        if (val > balanceDue) {
            setError(`Amount cannot exceed the balance due (${formatCurrency(balanceDue, currency)})`);
            return;
        }
        onSubmit(val);
        setAmount('');
        setError('');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.6)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    }}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={(e) => e.target === e.currentTarget && onClose()}
                >
                    <motion.div
                        className="card"
                        style={{ width: '420px', position: 'relative' }}
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                    >
                        <button
                            onClick={onClose}
                            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', color: 'var(--text-muted)' }}
                        >
                            <X size={24} />
                        </button>
                        <h3 style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>Add Payment</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                            Balance due: <strong style={{ color: 'var(--primary)' }}>{formatCurrency(balanceDue, currency)}</strong>
                        </p>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    Payment Amount
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
                                        <DollarSign size={16} />
                                    </div>
                                    <input
                                        type="number" step="0.01" value={amount}
                                        onChange={e => setAmount(e.target.value)}
                                        placeholder="0.00"
                                        style={{
                                            width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.25rem',
                                            border: '1px solid var(--border)', borderRadius: '0.5rem',
                                            fontSize: '1rem', boxSizing: 'border-box',
                                        }}
                                    />
                                </div>
                                {error && (
                                    <motion.p
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.5rem' }}
                                    >
                                        {error}
                                    </motion.p>
                                )}
                            </div>
                            <motion.button
                                type="submit" className="btn-primary"
                                style={{ width: '100%' }}
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            >
                                Confirm Payment
                            </motion.button>
                        </form>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default PaymentModal;
