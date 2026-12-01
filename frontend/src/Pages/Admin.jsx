
import React, { useEffect, useState } from 'react';
import Navbar from '../Navbar/Navbar';
import './Admin.css';

const API_URL = 'http://localhost:5000/api/admin/shipping';

export default function Admin() {
    const [shippingRates, setShippingRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [savingId, setSavingId] = useState(null);

    // Load shipping rates from the backend
    async function loadShippingRates() {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(API_URL, {
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to load shipping rates');
            }

            setShippingRates(data);
        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadShippingRates();
    }, []);

    // Change a value directly in the table
    function handleRateChange(id, field, value) {
        setShippingRates(currentRates =>
            currentRates.map(rate =>
                rate.id === id
                    ? { ...rate, [field]: value }
                    : rate
            )
        );
    }

    // Add a blank row to the table
    function handleAddRate() {
        const newRate = {
            id: `new-${Date.now()}`,
            min_weight: '',
            max_weight: '',
            charge: '',
            isNew: true
        };

        setShippingRates(currentRates => [
            ...currentRates,
            newRate
        ]);

        setMessage('');
        setError('');
    }

    // Save a new or existing shipping rate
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

            const isNew = rate.isNew;

            const url = isNew
                ? API_URL
                : `${API_URL}/${rate.id}`;

            const response = await fetch(url, {
                method: isNew ? 'POST' : 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    min_weight: minWeight,
                    max_weight: maxWeight,
                    charge: charge
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Failed to save shipping rate'
                );
            }

            setMessage(
                isNew
                    ? 'Shipping rate added successfully.'
                    : 'Shipping rate updated successfully.'
            );

            await loadShippingRates();
        } catch (error) {
            console.error(error);
            setError(error.message);
        } finally {
            setSavingId(null);
        }
    }

    // Delete a shipping rate
    async function handleDeleteRate(rate) {
        if (rate.isNew) {
            setShippingRates(currentRates =>
                currentRates.filter(item => item.id !== rate.id)
            );
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to delete this shipping rate?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_URL}/${rate.id}`,
                {
                    method: 'DELETE',
                    credentials: 'include'
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Failed to delete shipping rate'
                );
            }

            setMessage('Shipping rate deleted successfully.');

            await loadShippingRates();
        } catch (error) {
            console.error(error);
            setError(error.message);
        }
    }

    return (
        <div className="admin-page">
            <Navbar />

            <main className="admin-container">
                <h2>Admin Dashboard</h2>

                <section className="admin-section">
                    <div className="shipping-header">
                        <h3>Shipping Rates</h3>

                        <button
                            type="button"
                            onClick={handleAddRate}
                        >
                            + Add Rate
                        </button>
                    </div>

                    <p className="shipping-description">
                        Edit weight brackets and shipping charges
                        directly in the table.
                    </p>

                    {message && (
                        <p className="admin-success">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="admin-error">
                            {error}
                        </p>
                    )}

                    {loading ? (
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
                                                No shipping rates found.
                                                Click Add Rate to create one.
                                            </td>
                                        </tr>
                                    ) : (
                                        shippingRates.map(rate => (
                                            <tr key={rate.id}>
                                                <td>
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
                                                </td>

                                                <td>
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
                                                </td>

                                                <td>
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
                                                </td>

                                                <td className="shipping-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleSaveRate(rate)
                                                        }
                                                        disabled={
                                                            savingId === rate.id
                                                        }
                                                    >
                                                        {savingId === rate.id
                                                            ? 'Saving...'
                                                            : rate.isNew
                                                                ? 'Add'
                                                                : 'Save'}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="delete-rate-button"
                                                        onClick={() =>
                                                            handleDeleteRate(rate)
                                                        }
                                                    >
                                                        {rate.isNew
                                                            ? 'Cancel'
                                                            : 'Delete'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
