import React from 'react';
import { motion } from 'framer-motion';
import { formatCurrency } from '../utils/currency';

const LineItemsTable = ({ items, currency = 'USD' }) => {
    return (
        <motion.div
            className="card fade-in"
            style={{ marginTop: '2rem' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
        >
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '1.5rem' }}>Line Items</h3>
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th style={{ textAlign: 'center' }}>Quantity</th>
                            <th style={{ textAlign: 'right' }}>Unit Price</th>
                            <th style={{ textAlign: 'right' }}>Line Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, i) => (
                            <motion.tr
                                key={item._id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.25 + i * 0.07 }}
                            >
                                <td style={{ fontWeight: '500' }}>{item.description}</td>
                                <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                                <td style={{ textAlign: 'right' }}>{formatCurrency(item.unitPrice, currency)}</td>
                                <td style={{ textAlign: 'right', fontWeight: '600' }}>{formatCurrency(item.lineTotal, currency)}</td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default LineItemsTable;
