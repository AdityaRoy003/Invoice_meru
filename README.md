# Invoice Details Module

A full-stack invoice management application with a React frontend and Node.js/Express backend backed by MongoDB.

## Features

- 📄 View invoice details (customer, dates, status, line items)
- 💰 Add payments and track balance due in real-time
- 📦 Archive / restore invoices
- 🎨 Premium dark-themed UI inspired by modern invoice dashboards

## Project Structure

```
MERu Tech/
├── backend/          # Node.js + Express API
│   ├── models/       # Mongoose models (Invoice, InvoiceLine, Payment)
│   ├── controllers/  # Business logic
│   ├── routes/       # API route definitions
│   ├── server.js     # Entry point
│   ├── seed.js       # Database seeder
│   └── .env          # Environment config
└── frontend/         # React + Vite app
    └── src/
        ├── pages/    # InvoiceDetail page
        ├── components/ # UI components
        ├── services/ # Axios API layer
        └── hooks/    # Custom hooks
```

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port 27017

## Setup & Run

### 1. Backend

```bash
cd backend
npm install
node server.js
```

The server starts on **http://localhost:5001**

### 2. Seed the Database (first time only)

```bash
cd backend
node seed.js
```

This creates a sample invoice: **INV-2024-001** for *Alex Rivera*.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens on **http://localhost:5173**

### 4. View the Invoice

Navigate to:

```
http://localhost:5173/invoices/INV-2024-001
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/invoices/:id` | Get invoice details (by ID or invoice number) |
| POST | `/api/invoices/:id/payments` | Add a payment |
| PATCH | `/api/invoices/:id/archive` | Archive an invoice |
| PATCH | `/api/invoices/:id/restore` | Restore an archived invoice |
| POST | `/api/invoices` | Create a new invoice |

## Environment Variables (`backend/.env`)

```
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/invoice-system
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, React Router, Axios, Lucide React |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB |
| Styling | Vanilla CSS (premium dark design system) |
