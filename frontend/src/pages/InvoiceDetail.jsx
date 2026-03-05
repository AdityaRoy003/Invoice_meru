import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { invoiceService } from '../services/api';
import InvoiceHeader from '../components/InvoiceHeader';
import LineItemsTable from '../components/LineItemsTable';
import TotalsSection from '../components/TotalsSection';
import PaymentModal from '../components/PaymentModal';
import { useAuth } from '../context/AuthContext';
import { CreditCard, History, Archive, RotateCcw, LogOut } from 'lucide-react';
import { format } from 'date-fns';
import { formatCurrency } from '../utils/currency';

const InvoiceDetail = () => {
    const { id } = useParams();
    const { logout, user } = useAuth();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchInvoice = async () => {
        try {
            const res = await invoiceService.getInvoice(id);
            setInvoice(res.data);
        } catch (err) {
            console.error('Error fetching invoice:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchInvoice(); }, [id]);

    const handleAddPayment = async (amount) => {
        try {
            await invoiceService.addPayment(id, amount);
            setIsModalOpen(false);
            fetchInvoice();
        } catch (err) {
            alert(err.response?.data?.message || 'Error adding payment');
        }
    };

    const handleArchive = async () => {
        try {
            if (invoice.isArchived) {
                await invoiceService.restoreInvoice(id);
            } else {
                await invoiceService.archiveInvoice(id);
            }
            fetchInvoice();
        } catch (err) {
            console.error('Error archiving/restoring:', err);
        }
    };

    const handleDownloadPDF = () => {
        invoiceService.downloadPDF(id);
    };

    if (loading) return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid var(--border)', borderTopColor: 'var(--primary)' }}
            />
        </div>
    );
    if (!invoice) return <div className="container">Invoice not found.</div>;

    const currency = invoice.currency || 'USD';

    return (
        <div className="container">
            {/* Top bar: user info + logout */}
            <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}
            >
                {user && <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Signed in as <strong>{user.name || user.email}</strong></span>}
                <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'none', color: 'var(--text-muted)', fontSize: '0.875rem', cursor: 'pointer' }}>
                    <LogOut size={16} /> Log out
                </button>
            </motion.div>

            <InvoiceHeader invoice={invoice} onDownloadPDF={handleDownloadPDF} />

            <LineItemsTable items={invoice.lineItems} currency={currency} />

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem', marginTop: '2rem' }}>
                <div>
                    {/* Payment History Card */}
                    <motion.div className="card fade-in"
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.4 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <History size={20} style={{ marginRight: '0.5rem', color: 'var(--text-muted)' }} />
                                <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>Payment History</h3>
                            </div>
                            <motion.button
                                className="btn-primary"
                                style={{ fontSize: '0.875rem', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                                onClick={() => setIsModalOpen(true)}
                                disabled={invoice.status === 'PAID'}
                                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            >
                                <CreditCard size={15} /> Add Payment
                            </motion.button>
                        </div>

                        {invoice.payments && invoice.payments.length > 0 ? (
                            <div className="table-container">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th style={{ textAlign: 'right' }}>Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoice.payments.map((p, i) => (
                                            <motion.tr key={p._id}
                                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                                transition={{ delay: 0.35 + i * 0.06 }}
                                            >
                                                <td>{format(new Date(p.paymentDate), 'MMM dd, yyyy HH:mm')}</td>
                                                <td style={{ textAlign: 'right', fontWeight: '600', color: 'var(--success)' }}>
                                                    {formatCurrency(p.amount, currency)}
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No payments recorded yet.</p>
                        )}
                    </motion.div>

                    {/* Archive / Restore */}
                    <motion.div className="fade-in" style={{ marginTop: '1.5rem' }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
                    >
                        <motion.button
                            onClick={handleArchive}
                            className="btn-outline"
                            style={{ display: 'flex', alignItems: 'center', color: invoice.isArchived ? 'var(--primary)' : '#ef4444' }}
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        >
                            {invoice.isArchived
                                ? <RotateCcw size={18} style={{ marginRight: '0.5rem' }} />
                                : <Archive size={18} style={{ marginRight: '0.5rem' }} />}
                            {invoice.isArchived ? 'Restore Invoice' : 'Archive Invoice'}
                        </motion.button>
                        {invoice.isArchived && (
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                This invoice is currently archived.
                            </p>
                        )}
                    </motion.div>
                </div>

                <TotalsSection
                    total={invoice.total}
                    amountPaid={invoice.amountPaid}
                    balanceDue={invoice.balanceDue}
                    taxRate={invoice.taxRate}
                    taxAmount={invoice.taxAmount}
                    subtotal={invoice.subtotal}
                    currency={currency}
                />
            </div>

            <PaymentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAddPayment}
                balanceDue={invoice.balanceDue}
                currency={currency}
            />
        </div>
    );
};

export default InvoiceDetail;
