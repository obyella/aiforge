const API_URL = '/api';

// DOM Elements
const placeOrderBtn = document.getElementById('place-order-btn');
const newOrderInfo = document.getElementById('new-order-info');
const trackIdInput = document.getElementById('track-id-input');
const trackBtn = document.getElementById('track-btn');
const trackResult = document.getElementById('track-result');
const statusDisplay = document.getElementById('status-display');
const progressBar = document.getElementById('progress-bar');
const refreshOrdersBtn = document.getElementById('refresh-orders-btn');
const ordersBody = document.getElementById('orders-body');

// Place Order
placeOrderBtn.addEventListener('click', async () => {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: ['Item 1', 'Item 2'] })
        });
        const order = await response.json();
        newOrderInfo.innerHTML = `<p style="color: green;">Order placed successfully! Your Order ID is: <strong>${order.id}</strong></p>`;
        trackIdInput.value = order.id;
        refreshOrdersList();
    } catch (error) {
        console.error('Error placing order:', error);
    }
});

// Track Order
trackBtn.addEventListener('click', async () => {
    const id = trackIdInput.value;
    if (!id) return;

    try {
        const response = await fetch(`${API_URL}/orders/${id}`);
        if (!response.ok) {
            trackResult.style.display = 'block';
            statusDisplay.innerHTML = `<p style="color: red;">Order not found</p>`;
            trackResult.removeAttribute('data-status');
            updateSteps('');
            return;
        }
        const order = await response.json();
        trackResult.style.display = 'block';
        statusDisplay.innerHTML = `<h3>Status: ${order.status.toUpperCase()}</h3>`;
        trackResult.setAttribute('data-status', order.status);
        updateSteps(order.status);
    } catch (error) {
        console.error('Error tracking order:', error);
    }
});

function updateSteps(status) {
    document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
    if (status === 'processing') {
        document.getElementById('step-processing').classList.add('active');
    } else if (status === 'out for delivery') {
        document.getElementById('step-processing').classList.add('active');
        document.getElementById('step-out-for-delivery').classList.add('active');
    } else if (status === 'delivered') {
        document.getElementById('step-processing').classList.add('active');
        document.getElementById('step-out-for-delivery').classList.add('active');
        document.getElementById('step-delivered').classList.add('active');
    }
}

// Admin: Refresh Orders
refreshOrdersBtn.addEventListener('click', refreshOrdersList);

async function refreshOrdersList() {
    try {
        const response = await fetch(`${API_URL}/orders`);
        const orders = await response.json();
        ordersBody.innerHTML = '';
        orders.forEach(order => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${order.id}</td>
                <td>${order.status}</td>
                <td>
                    <select onchange="updateOrderStatus(${order.id}, this.value)">
                        <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>Processing</option>
                        <option value="out for delivery" ${order.status === 'out for delivery' ? 'selected' : ''}>Out for Delivery</option>
                        <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                    </select>
                </td>
            `;
            ordersBody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching orders:', error);
    }
}

// Admin: Update Status
async function updateOrderStatus(id, newStatus) {
    try {
        await fetch(`${API_URL}/orders/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        refreshOrdersList();
        // If current tracked order is this one, refresh tracking view
        if (trackIdInput.value == id) {
            trackBtn.click();
        }
    } catch (error) {
        console.error('Error updating status:', error);
    }
}

window.updateOrderStatus = updateOrderStatus;

// Initial load
refreshOrdersList();
