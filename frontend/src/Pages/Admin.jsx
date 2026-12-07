import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar/Navbar';
import './Admin.css';

const API = 'http://localhost:5000/api/admin';
const SHIPPING_API = `${API}/shipping`;

export default function Admin() {
    const [activeTab, setActiveTab] = useState('orders');

    // Orders
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [orderDetails, setOrderDetails] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        status: '',
        minTotal: '',
        maxTotal: ''
    });

    // Shipping rates
    const [shippingRates, setShippingRates] = useState([]);
    const [shippingLoading, setShippingLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);
    const [editingId, setEditingId] = useState(null);

    // Shared feedback messages
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            ...options,
            credentials: 'include',
            headers: {
                ...(options.body ? { 'Content-Type': 'application/json' } : {}),
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Request failed');
        }

        return data;
    }

    async function loadOrders(filtersToUse = filters) {
        try {
            setOrdersLoading(true);
            setError('');

            const params = new URLSearchParams();
            Object.entries(filtersToUse).forEach(([key, value]) => {
                if (value !== '') params.append(key, value);
            });

            const data = await apiRequest(`${API}/orders?${params.toString()}`);
            setOrders(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setOrdersLoading(false);
        }
    }

    async function loadShippingRates() {
        try {
            setShippingLoading(true);
            setError('');

            const data = await apiRequest(SHIPPING_API);
            setShippingRates(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setShippingLoading(false);
        }
    }

    async function loadOrderDetails(orderId) {
        try {
            setDetailsLoading(true);
            setError('');
            setSelectedOrder(orderId);
            setOrderDetails(null);

            const data = await apiRequest(`${API}/orders/${orderId}`);
            setOrderDetails(data);
        } catch (err) {
            console.error(err);
            setError(err.message);
            closeOrderDetails();
        } finally {
            setDetailsLoading(false);
        }
    }

    useEffect(() => {
        loadOrders();
        loadShippingRates();
    }, []);

    function updateFilter(event) {
        const { name, value } = event.target;
        setFilters(previous => ({ ...previous, [name]: value }));
    }

    function clearFilters() {
        const emptyFilters = {
            startDate: '',
            endDate: '',
            status: '',
            minTotal: '',
            maxTotal: ''
        };

        setFilters(emptyFilters);
        loadOrders(emptyFilters);
    }
    function closeOrderModal() {
        setSelectedOrder(null);
        setOrderDetails(null);
    }

    function closeOrderDetails() {
        setSelectedOrder(null);
        setOrderDetails(null);
    }

    // Inline shipping-rate table handlers
    function handleRateChange(id, field, value) {
        setShippingRates(currentRates =>
            currentRates.map(rate =>
                rate.id === id ? { ...rate, [field]: value } : rate
            )
        );
    }

    function handleAddRate() {
        const newRate = {
            id: `new-${Date.now()}`,
            min_weight: '',
            max_weight: '',
            charge: '',
            isNew: true
        };

        setShippingRates(currentRates => [...currentRates, newRate]);
        setEditingId(newRate.id);
        setMessage('');
        setError('');
    }

    async function handleSaveRate(rate) {
        try {
            setSavingId(rate.id);
            setError('');
            setMessage('');

            if (
                rate.min_weight === '' ||
                rate.max_weight === '' ||
                rate.charge === ''
            ) {
                throw new Error('Please fill in all shipping rate fields.');
            }

            const minWeight = Number(rate.min_weight);
            const maxWeight = Number(rate.max_weight);
            const charge = Number(rate.charge);

            if (
                !Number.isFinite(minWeight) ||
                !Number.isFinite(maxWeight) ||
                !Number.isFinite(charge) ||
                minWeight < 0 ||
                maxWeight <= minWeight ||
                charge < 0
            ) {
                throw new Error('Please enter valid weight and charge values.');
            }

            const isNew = Boolean(rate.isNew);
            const responseData = await apiRequest(
                isNew ? SHIPPING_API : `${SHIPPING_API}/${rate.id}`,
                {
                    method: isNew ? 'POST' : 'PUT',
                    body: JSON.stringify({
                        min_weight: minWeight,
                        max_weight: maxWeight,
                        charge
                    })
                }
            );

            setMessage(
                isNew
                    ? 'Shipping rate added successfully.'
                    : 'Shipping rate updated successfully.'
            );
            setEditingId(null);
            await loadShippingRates();
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setSavingId(null);
        }
    }

    async function handleDeleteRate(rate) {
        if (rate.isNew) {
            setShippingRates(currentRates =>
                currentRates.filter(item => item.id !== rate.id)
            );
            if (editingId === rate.id) setEditingId(null);
            return;
        }

        if (!window.confirm('Are you sure you want to delete this shipping rate?')) {
            return;
        }

        try {
            setError('');
            setMessage('');

            await apiRequest(`${SHIPPING_API}/${rate.id}`, {
                method: 'DELETE'
            });

            setMessage('Shipping rate deleted successfully.');
            await loadShippingRates();
        } catch (err) {
            console.error(err);
            setError(err.message);
        }
    }

    return (
        <>
        <Navbar />
        <div className="admin-page">
           

            <main className="admin-container">
                <h2>Admin Dashboard</h2>

                <div className="admin-tabs">
                    <button
                        type="button"
                        className={activeTab === 'orders' ? 'active' : ''}
                        onClick={() => {
                            setActiveTab('orders');
                            setMessage('');
                            setError('');
                        }}
                    >
                        Orders
                    </button>

                    <button
                        type="button"
                        className={activeTab === 'shipping' ? 'active' : ''}
                        onClick={() => {
                            setActiveTab('shipping');
                            setMessage('');
                            setError('');
                        }}
                    >
                        Shipping Rates
                    </button>
                </div>

                {message && <p className="admin-success">{message}</p>}
                {error && <p className="admin-error">{error}</p>}

                {activeTab === 'orders' && (
                    <section className="admin-section">
                        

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

                            <button type="submit">Search Orders</button>
                            <button type="button" onClick={clearFilters}>
                                Clear Filters
                            </button>
                        </form>

                        {ordersLoading ? (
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
                                                <td>{order.customer_name || 'Guest'}</td>
                                                <td>
                                                    {order.customer_email ||
                                                        order.guest_email ||
                                                        'N/A'}
                                                </td>
                                                <td>
                                                    {order.order_date
                                                        ? new Date(order.order_date).toLocaleDateString()
                                                        : 'N/A'}
                                                </td>
                                                <td>{order.status}</td>
                                                <td>${Number(order.total).toFixed(2)}</td>
                                                <td>
                                                    <button
                                                        type="button"
                                                        onClick={() => loadOrderDetails(order.id)}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {orders.length === 0 && <p>No orders found.</p>}
                            </div>
                        )}
                    </section>
                )}
                        
                        {selectedOrder && (
                        <div className="admin-modal-overlay"
                            onClick={closeOrderDetails}
                        >
                            <div className="admin-order-modal"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <div className="admin-details-header">
                                    <h3>Order #{selectedOrder}</h3>

                                    <button type="button"
                                        onClick={closeOrderDetails}
                                    >
                                        Close
                                    </button>
                                </div>

                                {detailsLoading ? (
                                    <p>Loading order details...</p>
                                ) : orderDetails && orderDetails.order ? (
                                    <>
                                        <h4>Customer Information</h4>

                                        <p>
                                            Name: {orderDetails.order.customer_name || 'Guest'}
                                        </p>
                                         <p>
                                            Email: {
                                                orderDetails.order.customer_email ||
                                                orderDetails.order.guest_email ||
                                                'N/A'
                                            }
                                        </p>
                                        <p>
                                            Shipping Address: {
                                                orderDetails.order.shipping_address || 'N/A'
                                            }
                                        </p>

                                        <h4>Items</h4>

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
                                                {(orderDetails.items || []).map((item, index) => (
                                                    <tr key={item.id || index}>
                                                        <td>{item.name}</td>
                                                        <td>{item.weight}</td>
                                                        <td>{item.quantity}</td>
                                                        <td>
                                                            ${Number(item.unit_price).toFixed(2)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>

                                        <h4>Payment Information</h4>

                                        {(orderDetails.payments || []).map(payment => (
                                            <div key={payment.id}>
                                                <p>
                                                    Amount: ${Number(payment.amount).toFixed(2)}
                                                </p>
                                                <p>Status: {payment.payment_status}</p>
                                                <p>
                                                    Authorization: {payment.payment_reference || 'N/A'}
                                                </p>
                                            </div>
                                        ))}

                                        <h4>Shipping Information</h4>

                                        {(orderDetails.shipments || []).map(shipment => (
                                            <div key={shipment.id}>
                                                <p>
                                                    Shipping Cost: ${
                                                        Number(shipment.shipping_cost).toFixed(2)
                                                    }
                                                </p>
                                                <p>Status: {shipment.shipping_status}</p>
                                            </div>
                                        ))}
                                    </>
                                ) : (
                                    <p>Order details could not be loaded.</p>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'shipping' && (
                    <section className="admin-section">
                        <div className="shipping-header">
                            <h3>Shipping Rates</h3>
                            <button type="button" onClick={handleAddRate}>
                                + Add Rate
                            </button>
                        </div>

                        <p className="shipping-description">
                            Edit weight brackets and shipping charges directly in the table.
                        </p>

                        {shippingLoading ? (
                            <p>Loading shipping rates...</p>
                        ) : (
                            <div className="admin-table-wrapper">
                                <table className="admin-table shipping-table">
                                    <thead>
                                        <tr>
                                            <th>Minimum Weight</th>
                                            <th>Maximum Weight</th>
                                            <th>Shipping Charge ($)</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {shippingRates.length === 0 ? (
                                            <tr>
                                                <td colSpan="4">
                                                    No shipping rates found. Click Add Rate to create one.
                                                </td>
                                            </tr>
                                        ) : (
                                            shippingRates.map(rate => {
                                                const isEditing = editingId === rate.id;

                                                return (
                                                    <tr key={rate.id}>
                                                        <td>
                                                            {isEditing ? (
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    value={rate.min_weight}
                                                                    onChange={event =>
                                                                        handleRateChange(
                                                                            rate.id,
                                                                            'min_weight',
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                />
                                                            ) : (
                                                                Number(rate.min_weight).toFixed(2)
                                                            )}
                                                        </td>
                                                        <td>
                                                            {isEditing ? (
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    value={rate.max_weight}
                                                                    onChange={event =>
                                                                        handleRateChange(
                                                                            rate.id,
                                                                            'max_weight',
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                />
                                                            ) : (
                                                                Number(rate.max_weight).toFixed(2)
                                                            )}
                                                        </td>
                                                        <td>
                                                            {isEditing ? (
                                                                <input
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    value={rate.charge}
                                                                    onChange={event =>
                                                                        handleRateChange(
                                                                            rate.id,
                                                                            'charge',
                                                                            event.target.value
                                                                        )
                                                                    }
                                                                />
                                                            ) : (
                                                                `$${Number(rate.charge).toFixed(2)}`
                                                            )}
                                                        </td>
                                                        <td className="shipping-actions">
                                                            {isEditing ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleSaveRate(rate)}
                                                                    disabled={savingId === rate.id}
                                                                >
                                                                    {savingId === rate.id
                                                                        ? 'Saving...'
                                                                        : rate.isNew
                                                                            ? 'Add'
                                                                            : 'Save'}
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setEditingId(rate.id)}
                                                                >
                                                                    Edit
                                                                </button>
                                                            )}

                                                            <button
                                                                type="button"
                                                                className="delete-rate-button"
                                                                onClick={() => handleDeleteRate(rate)}
                                                            >
                                                                {rate.isNew ? 'Cancel' : 'Delete'}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}
            </main>
       </div>
        </>
    );
}
