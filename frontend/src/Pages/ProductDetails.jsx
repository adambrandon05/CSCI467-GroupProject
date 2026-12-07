/**
 * CSCI 467 - SWE
 * Project: Elgin + 1 engines
 * ProductDetails.jsx
 * 
 * purpose: 
 * displays more info about an individual producct selected from catalog.
 * 
 * Retreivees associated information using the product ID, 
 * dispalying price and inventory status, it allows custoemrs to 
 * select the quantity and add to the cart if available.
 */


import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import './ProductDetails.css';

/**
 * displays individual prod page based on prod ID.
 * 
 * @returns the inidivual prod detail pg.
 */
export default function ProductDetails() {
    // extract prod id 
    const { id } = useParams();

    // stores selected product from backend
    const [product, setProduct] = useState(null);
    // trakcs if prod info is being retrieved.
    const [loading, setLoading] = useState(true);
    // tracks if item is being added to the cart.
    const [adding, setAdding] = useState(false);
    // stroes success and error msg for customer
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    // stroes quantity w a default to 1.
    const [quantity, setQuantity] = useState(1);

    /**
     * retrievees prod info when prod ID changes.
     */
    useEffect(() => {
        /**
         * retrieves prod from backend.
         * upadtes prod state and handles connection errors.
         */
        async function loadProduct() {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/products/${id}`
                );

                // handles unsuccesfful prod retrieval.
                if (!response.ok) {
                    throw new Error('Product not found');
                }

                // converts response to JSON and store product data.
                const data = await response.json();
                setProduct(data);
            } catch (err) {
                setError(err.message);
            } finally {
                // end loading state
                setLoading(false);
            }
        }

        loadProduct();
    }, [id]);

    /**
     * sends request to add selected prod and quantity to custoemrs cart.
     * 
     * includes the session credentials to associate request w user session.
     * 
     * products marked as low stock are limited to 1 unit per cart request.
     */
    const handleAddToCart = async () => {
        // begin request.
        setAdding(true);
        setError('');
        setMessage('');

        try {
            const response = await fetch(
                'http://localhost:5000/api/cart/items',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    // send prod id and request quanitty.
                    body: JSON.stringify({
                        productId: Number(id),
                        quantity: product.stockStatus === 'Low Stock' ? 1 : quantity
                    })
                }
            );

            const data = await response.json();

            // displays backend error if req fails.
            if (!response.ok) {
                throw new Error(data.error || 'Could not add item');
            }

            // informs customer item was added to cart.
            setMessage('Product added to cart!');
        } catch (err) {
            setError(err.message);
        } finally {
            // ends adding state and reenable button.
            setAdding(false);
        }
    };

    return (
        <div>
            <Navbar />

            <div className="web-page product-details-page">
                {loading ? (
                    <p>Loading...</p>
                ) : product ? (
                    /* dispays prod details when product found */
                    <div className="product-details-container">
                        {/*prod img retreieved from db*/}
                        <img
                            className="product-details-image"
                            src={product.pictureURL}
                            alt={product.description}
                        />

                        <div className="product-details-info">
                            <h1>{product.description}</h1>

                            <h2 className="product-details-price">
                                ${Number(product.price).toFixed(2)}
                            </h2>

                            <p className={
                                product.stockStatus === 'In Stock'
                                    ? 'in-stock'
                                    : product.stockStatus === 'Low Stock'
                                    ? 'low-stock'
                                    : 'out-of-stock'
                            }>
                                {product.stockStatus}
                            </p>

                            {product.stockStatus === 'In Stock' && (
                                <div className="product-quantity">
                                    <label htmlFor="quantity">
                                        Quantity:
                                    </label>

                                    <select
                                        id="quantity"
                                        value={quantity}
                                        onChange={(e) =>
                                            setQuantity(Number(e.target.value))
                                        }
                                        disabled={adding}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                                            <option key={num} value={num}>
                                                {num}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* only displays cart button for available prods */}
                            {product.stockStatus !== 'Out of Stock' && (
                                <button
                                    className="add-to-cart"
                                    onClick={handleAddToCart}
                                    disabled={adding}
                                >
                                    {adding ? 'Adding...' : 'Add to Cart'}
                                </button>
                            )}

                            {/* displays error feedback for unsuccesfful reqs */}
                            {error && (
                                <p className="product-error">{error}</p>
                            )}

                            {message && (
                                <p className="product-success">{message}</p>
                            )}

                            <div className="product-actions">
                                <Link to="/products" className="back-products">
                                    Continue Shopping
                                </Link>

                                {message && (
                                    <Link to="/checkout" className="back-products">
                                        Proceed to Checkout
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        <h1>Product not found</h1>

                        <Link to="/products" className="back-products">
                            Back to Products
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}