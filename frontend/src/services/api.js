import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5001/api',
});

// Attach token from localStorage to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const invoiceService = {
    getInvoice: (id) => api.get(`/invoices/${id}`),
    addPayment: (id, amount) => api.post(`/invoices/${id}/payments`, { amount }),
    archiveInvoice: (id) => api.patch(`/invoices/${id}/archive`),
    restoreInvoice: (id) => api.patch(`/invoices/${id}/restore`),
    createInvoice: (data) => api.post(`/invoices`, data),
    downloadPDF: (id) => {
        const token = localStorage.getItem('token');
        // Open PDF in new tab so browser handles the download
        const url = `http://localhost:5001/api/invoices/${id}/pdf`;
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoice-${id}.pdf`);
        // Use fetch with auth header and create blob URL
        fetch(url, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => res.blob())
            .then(blob => {
                const blobUrl = URL.createObjectURL(blob);
                link.href = blobUrl;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(blobUrl);
            });
    },
};
