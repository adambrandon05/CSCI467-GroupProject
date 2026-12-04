import Navbar from '../Navbar/Navbar';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './ChckOut.css';


export default function ChckOut() {

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(true);
    const [error, setError] = useState('');
    const [orderPlaced, setOrderPlaced] = useState(false);

    useEffect(() => {

        let active = true;

        async function loadCart() {

            try {
                const response = await fetch(
                    'http://localhost:5000/api/cart',
                    {
                        credentials: 'include'
                    }
                );

                if (!active) {
                    return;
                }

                if (response.status === 401) {
                    setLoggedIn(false);
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.error || 'Failed to load cart'
                    );
                }

                if (active) {
                    setItems(data.items);
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadCart();

        return () => {
            active = false;
        };
    }, []);

    const total = items.reduce(

        (sum, item) =>
            sum + Number(item.price) * Number(item.quantity),
        0
    );

    function handlePlaceOrder(event) {

        event.preventDefault();
        setOrderPlaced(true);
    }

    return (
        <div>
            <Navbar />

            <div className="web-page checkout-page">
                <h1>Checkout</h1>

                {loading && <p>Loading your cart...</p>}

                {error && <p className="error">{error}</p>}

                {!loading && !loggedIn && (
                    <p>
                        Please <Link to="/">log in</Link> to check out.
                    </p>
                )}

                {!loading && loggedIn && !error && (
                    <>
                        {items.length === 0 ? (
                            <p>
                                Your cart is empty.{' '}
                                <Link to="/products">
                                    Browse products
                                </Link>
                            </p>
                        ) : orderPlaced ? (
                            <div role="status">
                                
                                <h2>Demo order confirmed</h2>
                                <p>Thank you for trying our checkout.</p>
                                <p>
                                    No payment was charged, and no order
                                    was saved. Your cart is unchanged.
                                </p>

                                <Link to="/mycart">
                                    Back to cart
                                </Link>
                            </div>
                        ) : (
                            <form onSubmit={handlePlaceOrder}>
                                <h2>Contact info</h2>

                                <div className="checkout-fields">
                                    <div>
                                        <label htmlFor="email">
                                            Email address
                                        </label>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            autoComplete="email"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="phone">
                                            Phone number
                                        </label>
                                        <input
                                            id="phone"
                                            name="phone"
                                            type="tel"
                                            autoComplete="tel"
                                            required
                                        />
                                    </div>
                                </div>

                                <h2>Shipping address</h2>

                                <div className="checkout-fields">
                                    <div>
                                        <label htmlFor="first-name">
                                            First name
                                        </label>
                                        <input
                                            id="first-name"
                                            name="firstName"
                                            type="text"
                                            autoComplete="shipping given-name"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="last-name">
                                            Last name
                                        </label>
                                        <input
                                            id="last-name"
                                            name="lastName"
                                            type="text"
                                            autoComplete="shipping family-name"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="street">
                                            Address
                                        </label>
                                        <input
                                            id="street"
                                            name="street"
                                            type="text"
                                            autoComplete="shipping address-line1"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="city">
                                            City
                                        </label>
                                        <input
                                            id="city"
                                            name="city"
                                            type="text"
                                            autoComplete="shipping address-level2"
                                            required
                                        />
                                    </div>

                                    <div className="checkout-row">
                                        <div>
                                            <label htmlFor="state">
                                                State
                                            </label>
                                            <input
                                                id="state"
                                                name="state"
                                                type="text"
                                                autoComplete="shipping address-level1"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="zip">
                                                ZIP code
                                            </label>
                                            <input
                                                id="zip"
                                                name="zip"
                                                type="text"
                                                autoComplete="shipping postal-code"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <h2>Payment method</h2>
                                <p>
                                     payment 
                                </p>

                                <h2>Order summary</h2>

                                <div className="checkout-summary">
                                    {items.map((item) => (
                                        <div
                                            className="checkout-item"
                                            key={item.id}
                                        >
                                            <div>
                                                <strong>{item.name}</strong>
                                                <p>
                                                    ${Number(item.price).toFixed(2)}
                                                    {' × '}
                                                    {item.quantity}
                                                </p>
                                            </div>

                                            <strong>
                                                ${(Number(item.price) *
                                                    Number(item.quantity)
                                                ).toFixed(2)}
                                            </strong>
                                        </div>
                                    ))}

                                    <h3>
                                        Items total: ${total.toFixed(2)}
                                    </h3>

                                    <p>
                                        Tax and shipping are not included.
                                    </p>
                                </div>

                                <div className="checkout-actions">
                                    <Link to="/mycart">
                                        Back to cart
                                    </Link>

                                    <button type="submit">
                                        Place demo order
                                    </button>
                                </div>
                            </form>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
