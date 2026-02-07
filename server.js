const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// In-memory order storage
let orders = [];
let nextOrderId = 1;

// Statuses
const STATUSES = {
    PROCESSING: 'processing',
    OUT_FOR_DELIVERY: 'out for delivery',
    DELIVERED: 'delivered'
};

// Create a new order
app.post('/api/orders', (req, res) => {
    const order = {
        id: nextOrderId++,
        status: STATUSES.PROCESSING,
        createdAt: new Date(),
        items: req.body.items || []
    };
    orders.push(order);
    res.status(201).json(order);
});

// Get order status by ID
app.get('/api/orders/:id', (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }
    res.json(order);
});

// List all orders (Admin)
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// Update order status (Admin)
app.patch('/api/orders/:id/status', (req, res) => {
    const { status } = req.body;
    if (!Object.values(STATUSES).includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }

    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    order.status = status;
    order.updatedAt = new Date();
    res.json(order);
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
