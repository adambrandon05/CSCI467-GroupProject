/**
 * CSCI 467 - SWE
 * Project: Elgin + 1 Engines
 * File: Receiving.jsx
 * 
 * purpose: 
 * provides warehouse emps w interface for receiving incoming prods and updating 
 * inventory quantities.
 * 
 * displays current inventory, identifies low stock and out of 
 * stock products and allows inventory info to be exported into CSV file.
 */
import { useState, useEffect } from 'react';
import Navbar from '../Navbar/Navbar';
import './Receiving.css';

/**
 * renders inventory receiving pg and gives functionality 
 * for retrieving, updating and exporting inventory information.
 * 
 * @return inventory receiving pg.
 */
export default function Receiving() {
    // stores current inventory
    const [products, setProducts] = useState([]);
    // stores selected prod ID and incoming quantity
    const [selectedProduct, setSelectedProduct] = useState('');
    const [quantity, setQuantity] = useState('');
    // stroes error and confirmation msgs.
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    // tracks if inventory export in progess.
    const [exporting, setExporting] = useState(false);

    // base url for API reqs.
    const API = 'http://localhost:5000/api/warehouse';

    /** 
     * retrieves curretn inventory info from backend through
     * GET req.
     * 
     * includes session creds for authenticated access to warehouse.
     * */ 
    async function loadInventory() {
        try {
            const response = await fetch(`${API}/inventory`, {
                credentials: 'include'
            });

            // checks if inventory was retrieved.
            if (!response.ok) {
                throw new Error('Unable to load inventory');
            }

            // stores retrieved inventory in product state
            const data = await response.json();
            setProducts(data);

        } catch (err) {
            setError(err.message);
        }
    }

    // retrieves curretn inventory when component first mounts.
    useEffect(() => {
        loadInventory();
    }, []);

    /**
     * submits new received inventory for selected prod
     * 
     * sends PATCH request containing received quantity to prods inventory
     * endpoint.
     * 
     * after update, form is cleared and inventory table is refereshed to 
     * updated quantieis.
     * 
     * @param object e - form
     *
     */
    async function receiveProduct(e) {
        // prevents from relaoding pg.
        e.preventDefault();

        // clears prev msg.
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
                    // converts input quantity to num val
                    // before heading to backend.
                    body: JSON.stringify({
                        quantity: Number(quantity)
                    })
                }
            );

            const data = await response.json();

            // unnsuccesfful  inventory updates.
            if (!response.ok) {
                throw new Error(data.error);
            }

            // displays confirmation and reset receiving form.
            setMessage(data.message);
            setQuantity('');
            setSelectedProduct('');

            // retrirve updated inventory after receiving prods.
            await loadInventory();

        } catch (err) {
            setError(err.message);
        }
    }

    /**
     * request current inventory info as CSV file
     * from warehouse export endpoint.
     * 
     * creates temp download link using returned file and removes link after
     * download.
     */
async function exportInventory() {

    // begin export process and clear prev msg.
    setExporting(true);
    setError('');
    setMessage('');

    try {
        // request CSV w/o uisng cached response.
        const response = await fetch(`${API}/inventory/export`, {
            credentials: 'include',
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Unable to export inventory');
        }

        // converts response into file and creates temp
        // URL for download.
        const file = await response.blob();
        const url = URL.createObjectURL(file);

        // creates temp anchor elem for downloading file.
        const link = document.createElement('a');
        link.href = url;
        link.download = 'inventory.csv';

        // initiate download and removes temp elem.
        document.body.appendChild(link);
        link.click();
        link.remove();

        // release temp obj URL after short delay.
        setTimeout(() => {

            URL.revokeObjectURL(url);
        }, 1000);

        setMessage('Inventory download started.');

    } catch (err) {

        setError(err.message);

    } finally {

        // resets export sttate regardless of request result.
        setExporting(false);
    }
}

/**
 * determins prod stock status based on inventory quantityt
 * 
 * stock lvls 
 * 0 units - out of stock
 * 1-5 - low stock
 * 6+ - in stock.
 * 
 * @param quantity - available inventory quanitty
 * @return string - corresponsing stock status.
 */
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