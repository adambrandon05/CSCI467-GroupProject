
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/prods';
import './ProductDetails.css';

export default function ProductDetails() {
    const { id } = useParams();
   // const product = products.find((item) => item.id === Number(id));

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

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
                        quantity: 1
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
                {product ? (
                    <div className="product-details-container">
                    <img className="product-details-image"
                    src={product.image}
                    alt={product.name}
                    />

                    <div className="product-details-info">
                        <h1>{product.name}</h1>
                        <h2 className="product-details-price">
                            ${product.price.toFixed(2)}
                        </h2>
                        <p>{product.description}</p>

                        <Link to="/products" className="back-products">
                        Back to Products
                        </Link>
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
