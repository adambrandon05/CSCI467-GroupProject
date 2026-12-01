
import React, { useEffect, useState } from 'react';
import './Admin.css';

const API = 'http://localhost:5000/api/admin';

export default function Admin() {
    const [activeTab, setActiveTab] = useState('orders');

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);

    const [shippingRates, setShippingRates] = useState([]);
    const [editingRate, setEditingRate] = useState(null);

    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        status: '',
        minTotal: '',
        maxTotal: ''
    });

    const [rateForm, setRateForm] = useState({
        min_weight: '',
        max_weight: '',
        charge: ''
    });

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    }

    async function loadOrders() {
        try {
            setLoading(true);
            setError('');

            const params = new URLSearchParams();

            Object.entries(filters).forEach(([key, value]) => {
                if (value !== '') {
                    params.append(key, value);
                }
            });

            const data = await apiRequest(
                `${API}/orders?${params.toString()}`
            );

            setOrders(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function loadShippingRates() {
        try {
            setError('');

            const data = await apiRequest(`${API}/shipping`);
            setShippingRates(data);
        } catch (err) {
            setError(err.message);
        }
    }

    async function loadOrderDetails(orderId) {
        try {
            setError('');

            const data = await apiRequest(`${API}/orders/${orderId}`);

            setSelectedOrder(orderId);
            setOrderDetails(data);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        loadOrders();
        loadShippingRates();
    }, []);

    function updateFilter(event) {
        const { name, value } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: value
        }));
    }

    function updateRateForm(event) {
        const { name, value } = event.target;

        setRateForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function saveShippingRate(event) {
        event.preventDefault();

        try {
            setError('');
            setMessage('');

            const url = editingRate
                ? `${API}/shipping/${editingRate.id}`
                : `${API}/shipping`;

            const method = editingRate ? 'PUT' : 'POST';

            await apiRequest(url, {
                method,
                body: JSON.stringify({
                    min_weight: Number(rateForm.min_weight),
                    max_weight: Number(rateForm.max_weight),
                    charge: Number(rateForm.charge)
                })
            });

            setMessage(
                editingRate
                    ? 'Shipping rate updated.'
                    : 'Shipping rate added.'
            );

            setEditingRate(null);

            setRateForm({
                min_weight: '',
                max_weight: '',
                charge: ''
            });

            await loadShippingRates();
        } catch (err) {
            setError(err.message);
        }
    }

    function startEditingRate(rate) {
        setEditingRate(rate);

        setRateForm({
            min_weight: rate.min_weight,
            max_weight: rate.max_weight,
            charge: rate.charge
        });
    }

    function cancelEditingRate() {
        setEditingRate(null);

        setRateForm({
            min_weight: '',
            max_weight: '',
            charge: ''
        });
    }

    async function deleteShippingRate(id) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this shipping bracket?'
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await apiRequest(`${API}/shipping/${id}`, {
                method: 'DELETE'
            });

            setMessage('Shipping rate deleted.');
            await loadShippingRates();
        } catch (err) {
            setError(err.message);
        }
    }

    function closeOrderDetails() {
        setSelectedOrder(null);
        setOrderDetails(null);
    }

    return (
        <div className="admin-page">
            <h1>Admin Dashboard</h1>
            <p className="admin-subtitle">
                Manage customer orders and shipping rates.
            </p>

            <div className="admin-tabs">
                <button
                    className={activeTab === 'orders' ? 'active' : ''}
                    onClick={() => setActiveTab('orders')}
                >
                    Orders
                </button>

                <button
                    className={activeTab === 'shipping' ? 'active' : ''}
                    onClick={() => setActiveTab('shipping')}
                >
                    Shipping Rates
                </button>
            </div>

            {message && (
                <p className="admin-success">{message}</p>
            )}

            {error && (
                <p className="admin-error">{error}</p>
            )}

            {activeTab === 'orders' && (
                <section>
                    <h2>Orders</h2>

                    <form
                        className="admin-filters"
                        onSubmit={event => {
                            event.preventDefault();
                            loadOrders();
                        }}
                    >
                        <label>
                            Start Date
                            <input
                                type="date"
                                name="startDate"
                                value={filters.startDate}
                                onChange={updateFilter}
                            />
                        </label>

                        <label>
                            End Date
                            <input
                                type="date"
                                name="endDate"
                                value={filters.endDate}
                                onChange={updateFilter}
                            />
                        </label>

                        <label>
                            Status
                            <select
                                name="status"
                                value={filters.status}
                                onChange={updateFilter}
                            >
                                <option value="">All statuses</option>
                                <option value="authorized">Authorized</option>
                                <option value="shipped">Shipped</option>
                            </select>
                        </label>

                        <label>
                            Minimum Total
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="minTotal"
                                value={filters.minTotal}
                                onChange={updateFilter}
                            />
                        </label>

                        <label>
                            Maximum Total
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="maxTotal"
                                value={filters.maxTotal}
                                onChange={updateFilter}
                            />
                        </label>

                        <button type="submit">
                            Search Orders
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setFilters({
                                    startDate: '',
                                    endDate: '',
                                    status: '',
                                    minTotal: '',
                                    maxTotal: ''
                                });

                                setTimeout(loadOrders, 0);
                            }}
                        >
                            Clear Filters
                        </button>
                    </form>

                    {loading ? (
                        <p>Loading orders...</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Email</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th>Total</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td>{order.id}</td>
                                            <td>
                                                {order.customer_name ||
                                                    'Guest'}
                                            </td>
                                            <td>
                                                {order.customer_email ||
                                                    order.guest_email ||
                                                    'N/A'}
                                            </td>
                                            <td>
                                                {new Date(
                                                    order.order_date
                                                ).toLocaleDateString()}
                                            </td>
                                            <td>{order.status}</td>
                                            <td>
                                                ${Number(
                                                    order.total
                                                ).toFixed(2)}
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() =>
                                                        loadOrderDetails(
                                                            order.id
                                                        )
                                                    }
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {orders.length === 0 && (
                                <p>No orders found.</p>
                            )}
                        </div>
                    )}

                    {orderDetails && (
                        <div className="admin-order-details">
                            <div className="admin-details-header">
                                <h2>
                                    Order #{orderDetails.order.id}
                                </h2>

                                <button onClick={closeOrderDetails}>
                                    Close
                                </button>
                            </div>

                            <h3>Customer Information</h3>
                            <p>
                                Name: {orderDetails.order.customer_name ||
                                    'Guest'}
                            </p>
                            <p>
                                Email: {orderDetails.order.customer_email ||
                                    orderDetails.order.guest_email ||
                                    'N/A'}
                            </p>
                            <p>
                                Shipping Address:{' '}
                                {orderDetails.order.shipping_address ||
                                    'N/A'}
                            </p>

                            <h3>Items</h3>

                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Weight</th>
                                        <th>Quantity</th>
                                        <th>Unit Price</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orderDetails.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>{item.name}</td>
                                            <td>{item.weight}</td>
                                            <td>{item.quantity}</td>
                                            <td>
                                                ${Number(
                                                    item.unit_price
                                                ).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            <h3>Payments</h3>
                            <pre>
                                {JSON.stringify(
                                    orderDetails.payments,
                                    null,
                                    2
                                )}
                            </pre>

                            <h3>Shipments</h3>
                            <pre>
                                {JSON.stringify(
                                    orderDetails.shipments,
                                    null,
                                    2
                                )}
                            </pre>
                        </div>
                    )}
                </section>
            )}

            {activeTab === 'shipping' && (
                <section>
                    <h2>Shipping Rate Brackets</h2>

                    <form
                        className="shipping-form"
                        onSubmit={saveShippingRate}
                    >
                        <h3>
                            {editingRate
                                ? 'Edit Shipping Bracket'
                                : 'Add Shipping Bracket'}
                        </h3>

                        <label>
                            Minimum Weight
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="min_weight"
                                value={rateForm.min_weight}
                                onChange={updateRateForm}
                                required
                            />
                        </label>

                        <label>
                            Maximum Weight
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="max_weight"
                                value={rateForm.max_weight}
                                onChange={updateRateForm}
                                required
                            />
                        </label>

                        <label>
                            Shipping Charge ($)
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="charge"
                                value={rateForm.charge}
                                onChange={updateRateForm}
                                required
                            />
                        </label>

                        <button type="submit">
                            {editingRate ? 'Save Changes' : 'Add Rate'}
                        </button>

                        {editingRate && (
                            <button
                                type="button"
                                onClick={cancelEditingRate}
                            >
                                Cancel
                            </button>
                        )}
                    </form>

                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Minimum Weight</th>
                                    <th>Maximum Weight</th>
                                    <th>Charge</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {shippingRates.map(rate => (
                                    <tr key={rate.id}>
                                        <td>{rate.id}</td>
                                        <td>{rate.min_weight}</td>
                                        <td>{rate.max_weight}</td>
                                        <td>
                                            ${Number(
                                                rate.charge
                                            ).toFixed(2)}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() =>
                                                    startEditingRate(rate)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    deleteShippingRate(
                                                        rate.id
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}
