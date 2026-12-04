import Navbar from '../Navbar/Navbar';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './CheckOut.css';

export default function ChckOut() {
    const [items, setItems] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loggedIn, setLoggedIn] = useState(true);
    const [error, setError] = useState('');
    const [checkoutError, setCheckoutError] = useState('');
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [order, setOrder] = useState(null);

    useEffect(() => {
        async function loadCart() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/cart',
                    { credentials: 'include' }
                );

                if (response.status === 401) {
                    setLoggedIn(false);
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || 'Failed to load cart');
                }

                setItems(data.items);

                const summaryResponse = await fetch(
                    'http://localhost:5000/api/checkout/summary',
                    { credentials: 'include' }
                );

                const summaryData = await summaryResponse.json();

                if (!summaryResponse.ok) {
                    throw new Error(summaryData.error);
                }

                setSummary(summaryData);

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadCart();
    }, []);

    // Format credit card number
    function formatCardNumber(event) {
        const number = event.target.value
            .replace(/\D/g, '')
            .slice(0, 16);

        const groups = number.match(/.{1,4}/g);

        event.target.value = groups ? groups.join('-') : '';
    }

    // Format expiration date
    function formatExpiration(event) {
        const number = event.target.value
            .replace(/\D/g, '')
            .slice(0, 4);

        if (number.length > 2) {
            event.target.value =
                number.slice(0, 2) + '/' + number.slice(2);
        } else {
            event.target.value = number;
        }
    }

    async function handlePlaceOrder(event) {
        event.preventDefault();

        if (placingOrder) return;

        setCheckoutError('');
        setPlacingOrder(true);

        const formData = new FormData(event.target);

        try {
            const response = await fetch(
                'http://localhost:5000/api/checkout',
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(
                        Object.fromEntries(formData)
                    )
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Failed to place order'
                );
            }

            setOrder(data);
            setOrderPlaced(true);
            setItems([]);

        } catch (error) {
            setCheckoutError(error.message);
        } finally {
            setPlacingOrder(false);
        }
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
                        {orderPlaced ? (
                            <div>
                                <h2>Order confirmed</h2>

                                <p>Thank you for your order.</p>

                                <p>Order Number: {order.orderId}</p>

                                <p>
                                    Authorization Number:
                                    {' '}{order.authorizationNumber}
                                </p>

                                <p>
                                    Subtotal:
                                    {' '}${Number(order.subtotal).toFixed(2)}
                                </p>

                                <p>
                                    Shipping and Handling:
                                    {' '}${Number(order.shippingCost).toFixed(2)}
                                </p>

                                <h3>
                                    Total: ${Number(order.total).toFixed(2)}
                                </h3>

                                <p>
                                    Payment authorization is simulated.
                                </p>

                                <Link to="/products">
                                    Continue Shopping
                                </Link>
                            </div>
                        ) : items.length === 0 ? (
                            <p>
                                Your cart is empty.{' '}
                                <Link to="/products">
                                    Browse products
                                </Link>
                            </p>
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
                                            maxLength={255}
                                            pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                                            placeholder="example@email.com"
                                            title="Enter a valid email address"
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
                                            maxLength={50}
                                            pattern="(?=.*\p{L})[\p{L}\p{M} '\x2D]+"
                                            title="Enter a valid first name"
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
                                            maxLength={50}
                                            pattern="(?=.*\p{L})[\p{L}\p{M} '\x2D]+"
                                            title="Enter a valid last name"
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
                                            maxLength={100}
                                            pattern=".*\S.*"
                                            placeholder="123 Main Street"
                                            title="Enter a street address"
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
                                            maxLength={50}
                                            pattern="(?=.*\p{L})[\p{L}\p{M} .'\x2D]+"
                                            title="Enter a valid city name"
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
                                                maxLength={2}
                                                placeholder="IL"
                                                pattern="AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY"
                                                onChange={event => {
                                                    event.target.value =
                                                        event.target.value.toUpperCase();
                                                }}
                                                title="Enter a valid state abbreviation"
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
                                                inputMode="numeric"
                                                maxLength={5}
                                                pattern="[0-9]{5}"
                                                placeholder="60115"
                                                title="Enter a five-digit ZIP code"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <h2>Payment method</h2>

                                <p>
                                    Demo payment system. Do not enter
                                    real credit card information.
                                </p>

                                <div className="checkout-fields">
                                    <div>
                                        <label htmlFor="cardNumber">
                                            Credit card number
                                        </label>
                                        <input
                                            id="cardNumber"
                                            name="cardNumber"
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={19}
                                            pattern="[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{4}"
                                            placeholder="4242-4242-4242-4242"
                                            onChange={formatCardNumber}
                                            title="Enter a 16-digit credit card number"
                                            required
                                        />
                                    </div>

                                    <div className="checkout-row">
                                        <div>
                                            <label htmlFor="expiration">
                                                Expiration date
                                            </label>
                                            <input
                                                id="expiration"
                                                name="expiration"
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={5}
                                                pattern="(0[1-9]|1[0-2])/[0-9]{2}"
                                                placeholder="MM/YY"
                                                onChange={formatExpiration}
                                                title="Enter an expiration date (MM/YY)"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="cvv">
                                                CVV
                                            </label>
                                            <input
                                                id="cvv"
                                                name="cvv"
                                                type="text"
                                                inputMode="numeric"
                                                minLength={3}
                                                maxLength={4}
                                                pattern="[0-9]{3,4}"
                                                placeholder="123"
                                                title="Enter a three or four-digit CVV"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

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

                                    <p>
                                        Subtotal: ${summary.subtotal.toFixed(2)}
                                    </p>

                                    <p>
                                        Shipping and Handling:
                                        {' '}
                                        {summary.shippingCost === 0
                                            ? 'FREE'
                                            : `$${summary.shippingCost.toFixed(2)}`}
                                    </p>

                                    <h3>
                                        Total: ${summary.total.toFixed(2)}
                                    </h3>
                                </div>

                                {checkoutError && (
                                    <p className="error">
                                        {checkoutError}
                                    </p>
                                )}

                                <div className="checkout-actions">
                                    <Link to="/mycart">
                                        Back to cart
                                    </Link>

                                    <button
                                        type="submit"
                                        disabled={placingOrder}
                                    >
                                        {placingOrder
                                            ? 'Placing order...'
                                            : 'Place Order'}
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
