// Format a number as currency using the ISO currency code
// e.g. formatCurrency(1500, 'USD') → '$1,500.00'
//      formatCurrency(1500, 'INR') → '₹1,500.00'
export function formatCurrency(amount, currency = 'USD') {
    try {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
        }).format(amount);
    } catch {
        // Fallback if currency code is unsupported
        return `${currency} ${Number(amount).toFixed(2)}`;
    }
}

export const CURRENCIES = [
    { code: 'USD', label: 'US Dollar ($)' },
    { code: 'EUR', label: 'Euro (€)' },
    { code: 'GBP', label: 'British Pound (£)' },
    { code: 'INR', label: 'Indian Rupee (₹)' },
    { code: 'JPY', label: 'Japanese Yen (¥)' },
    { code: 'CAD', label: 'Canadian Dollar (CA$)' },
    { code: 'AUD', label: 'Australian Dollar (A$)' },
];
