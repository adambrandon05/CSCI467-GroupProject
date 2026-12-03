import { useEffect, useState } from 'react';
import './Products.css';
import Navbar from '../Navbar/Navbar';
import PromoBanner from '../PromoStuff/PromoBanner';
import { Link } from 'react-router-dom';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadProducts() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/products'
                );

                if (!response.ok) {
                    setError('Failed to load products');
                    return;
                }

                const data = await response.json();
                setProducts(data);
            } catch {
                setError('Could not connect to server');
            }
        }

        loadProducts();
    }, []);

    // Used to display matching products from search
    const filteredProducts = products.filter((product) =>
        (product.description || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <Navbar />
            <PromoBanner />

            <div className="web-page products-page">
                <h1 className="products-title">Our Products</h1>
                <p>Browse available auto parts!</p>

                <input
                    className="products-search"
                    type="text"
                    placeholder="Search products"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {error && <p>{error}</p>}

                <div className="products-grid">
                    {filteredProducts.map((product) => (
                        <div key={product.number} className="product-card">
                            <Link
                                to={`/products/${product.number}`}
                                style={{ color: 'black', textDecoration: 'none' }}
                            >
                                <img
                                    src={product.pictureURL}
                                    alt={product.description}
                                    width="150"
                                />

                                <h2>{product.description}</h2>
                                <p>Price: ${Number(product.price).toFixed(2)}</p>
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}