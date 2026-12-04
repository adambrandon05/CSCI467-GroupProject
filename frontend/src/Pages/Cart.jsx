import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import './Cart.css';

export default function Cart() {
    const [items, setItems] = useState([]);
    const [error, setError] = useState('');
    const [loggedIn, setLoggedIn] = useState(true);
    const [loading, setLoading] = useState(true);

    async function loadCart() {
        try {
            const response = await fetch('http://localhost:5000/api/cart', {
                credentials: 'include'
            });

            if (response.status === 401) {
                setLoggedIn(false);
                setItems([]);
                return;
            }

            const data = await response.json();

            if (response.ok) {
                setLoggedIn(true);
                setItems(data.items);
                setError('');
            } else {
                setError(data.error);
            }
        } catch {
            setError('Could not connect to server');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadCart();
    }, []);

    async function updateQuantity(id, quantity) {
        setError('');

        try {
            const response = await fetch(
                `http://localhost:5000/api/cart/items/${id}`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ quantity })
                }
            );

            if (response.ok || response.status === 401) {
                await loadCart();
            } else {
                const data = await response.json();
                setError(data.error);
            }
        } catch {
            setError('Could not connect to server');
        }
    }

    async function removeItem(id) {
        setError('');

        try {
            const response = await fetch(
                `http://localhost:5000/api/cart/items/${id}`,
                {
                    method: 'DELETE',
                    credentials: 'include'
                }
            );

            if (response.ok || response.status === 401) {
                await loadCart();
            } else {
                const data = await response.json();
                setError(data.error);
            }
        } catch {
            setError('Could not connect to server');
        }
    }

    function getQuantityOptions(quantity) {
        const options = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

        for (let i = 11; i <= quantity; i++) {
            options.push(i);
        }

        return options;
    }

    const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    return (
        <div>
            <Navbar />

            <div className="web-page cart-page">
                <h1>Your Cart</h1>

                {error && <p className="cart-error">{error}</p>}

                {loading && <p>Loading...</p>}

                {!loggedIn && (
                    <p>
                        Please <Link to="/">log in</Link> to view your cart.
                    </p>
                )}

                {!loading && loggedIn && !error && items.length === 0 && (
                    <p>Your cart is empty.</p>
                )}

                {items.map((item) => (
                    <div className="cart-item" key={item.id}>
                        <img
                            className="cart-image"
                            src={item.pictureURL}
                            alt={item.name}
                        />

                        <div className="cart-item-info">
                            <Link
                                className="cart-product-name"
                                to={`/products/${item.productId}`}
                            >
                                {item.name}
                            </Link>

                            <h2 className="cart-price">
                                ${Number(item.price).toFixed(2)}
                            </h2>

                            <div className="cart-quantity">
                                <label htmlFor={`quantity-${item.id}`}>
                                    Quantity:
                                </label>

                                <select
                                    id={`quantity-${item.id}`}
                                    value={item.quantity}
                                    onChange={(e) =>
                                        updateQuantity(item.id, Number(e.target.value))
                                    }
                                >
                                    {getQuantityOptions(item.quantity).map((num) => (
                                        <option key={num} value={num}>
                                            {num}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <p>
                                Subtotal: ${(item.price * item.quantity).toFixed(2)}
                            </p>

                            <button
                                className="cart-remove"
                                onClick={() => removeItem(item.id)}
                            >
                                Remove
                            </button>
                        </div>
                    </div>
                ))}

                {items.length > 0 && (
                    <div className="cart-total">
                        <h2>Total: ${total.toFixed(2)}</h2>
                    </div>
                )}

                <div className={items.length === 0 ? "cart-actions cart-empty" : "cart-actions"}>
                    <Link to="/products" className="cart-button">
                        Continue Shopping
                    </Link>

                    {items.length > 0 && (
                        <Link to="/checkout" className="cart-button">
                            Proceed to Checkout
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}