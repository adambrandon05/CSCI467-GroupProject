import { useState, useEffect } from 'react';
import Navbar from '../Navbar/Navbar';
import './Receiving.css';

export default function Receiving() {
    const [products, setProducts] = useState([]);
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [exporting, setExporting] = useState(false);

    const API = 'http://localhost:5000/api/warehouse';

    // Retrieves current inventory
    async function loadInventory() {
        try {
            const response = await fetch(`${API}/inventory`, {
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Unable to load inventory');
            }

            const data = await response.json();
            setProducts(data);

        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        loadInventory();
    }, []);

    // Submits received inventory
    async function receiveProduct(e) {
        e.preventDefault();

        setError('');
        setMessage('');

        try {
            const response = await fetch(
                `${API}/inventory/${selectedProduct}/receive`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        quantity: Number(quantity)
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setMessage(data.message);
            setQuantity('');
            setSelectedProduct('');

            await loadInventory();

        } catch (err) {
            setError(err.message);
        }
    }

async function exportInventory() {

    setExporting(true);
    setError('');
    setMessage('');

    try {
        const response = await fetch(`${API}/inventory/export`, {
            credentials: 'include',
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Unable to export inventory');
        }

        const file = await response.blob();
        const url = URL.createObjectURL(file);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'inventory.csv';

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {

            URL.revokeObjectURL(url);
        }, 1000);

        setMessage('Inventory download started.');

    } catch (err) {

        setError(err.message);

    } finally {

        setExporting(false);
    }
}

    function getStockStatus(quantity) {
        if (quantity === 0) {
            return 'Out of Stock';
        }
        else if (quantity <= 5) {
            return 'Low Stock';
        }
        else {
            return 'In Stock';
        }
    }

    return (
        <>
            <Navbar />

            <div className="web-page receiving-page">

                <h1>Inventory Receiving</h1>
                <p>Receive incoming products and update inventory.</p>

                {error && <p className="receiving-error">{error}</p>}

                {message && <p className="receiving-success">{message}</p>}

                <form className="receiving-form"
                      onSubmit={receiveProduct}>

                    <label>Select Product</label>

                    <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        required
                    >
                        <option value="">Select a product</option>

                        {products.map((product) => (
                            <option
                                key={product.product_id}
                                value={product.product_id}
                            >
                                {product.name}
                            </option>
                        ))}
                    </select>

                    <label>Quantity Received</label>

                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        required
                    />

                    <button type="submit">
                        Receive Inventory
                    </button>

                </form>

                <h2>Current Inventory</h2>

                <button
                 type="button"
                onClick={exportInventory}
                disabled={exporting}
                    >
             {exporting ? 'Exporting...' : 'Export CSV'}
                </button>

                <table className="receiving-table">
                    <thead>
                        <tr>
                            <th>Product Number</th>
                            <th>Product Name</th>
                            <th>Available Quantity</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {products.map((product) => (
                            <tr key={product.product_id}>
                                <td>{product.product_id}</td>
                                <td>{product.name}</td>
                                <td>{product.available_quantity}</td>

                                <td className={
                                    Number(product.available_quantity) === 0
                                    ? 'out-of-stock'
                                    : Number(product.available_quantity) <= 5
                                    ? 'low-stock'
                                    : 'in-stock'
                                }>
                                    {getStockStatus(Number(product.available_quantity))}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

            </div>
        </>
    );
}