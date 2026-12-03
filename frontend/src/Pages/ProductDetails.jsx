import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../Navbar/Navbar';
import './ProductDetails.css';

export default function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        async function loadProduct() {
            try {
                const response = await fetch(
                    `http://localhost:5000/api/products/${id}`
                );

                if (!response.ok) {
                    throw new Error('Product not found');
                }

                const data = await response.json();
                setProduct(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadProduct();
    }, [id]);

    const handleAddToCart = async () => {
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
                    body: JSON.stringify({
                        productId: Number(id),
                        quantity: product.stockStatus === 'Low Stock' ? 1 : quantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Could not add item');
            }

            setMessage('Product added to cart!');
        } catch (err) {
            setError(err.message);
        } finally {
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
                    <div className="product-details-container">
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
                                <>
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

                                    <button
                                        className="add-to-cart"
                                        onClick={handleAddToCart}
                                        disabled={adding}
                                    >
                                        {adding ? 'Adding...' : 'Add to Cart'}
                                    </button>
                                </>
                            )}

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