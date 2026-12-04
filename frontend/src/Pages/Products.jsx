import { useEffect, useState } from 'react';
import './Products.css';
import Navbar from '../Navbar/Navbar';
import PromoBanner from '../PromoStuff/PromoBanner';
import { Link } from 'react-router-dom';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [error, setError] = useState('');
    const [filters, setFilters] = useState({
        search: '',
        hideOutOfStock: false,
        minPrice: '',
        maxPrice: '',
        sortOrder: 'default'
    });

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
    function updateFilter(event) {
        const { name, value, type, checked } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    // Clear all filters
    function clearFilters() {
        setFilters({
            search: '',
            hideOutOfStock: false,
            minPrice: '',
            maxPrice: '',
            sortOrder: 'default'
        });
    }

    // Search, filter, and sort products
    const filteredProducts = products
        .filter(product => {
            const matchesSearch =
                (product.description || '')
                    .toLowerCase()
                    .includes(filters.search.toLowerCase());

            const matchesStock =
                !filters.hideOutOfStock ||
                Number(product.available_quantity) > 0;

            const matchesMinPrice =
                filters.minPrice === '' ||
                Number(product.price) >= Number(filters.minPrice);

            const matchesMaxPrice =
                filters.maxPrice === '' ||
                Number(product.price) <= Number(filters.maxPrice);

            return (
                matchesSearch &&
                matchesStock &&
                matchesMinPrice &&
                matchesMaxPrice
            );
        })
        .sort((a, b) => {
            if (filters.sortOrder === 'ascending') {
                return Number(a.price) - Number(b.price);
            }

            if (filters.sortOrder === 'descending') {
                return Number(b.price) - Number(a.price);
            }

            return 0;
        });

    return (
        <div>
            <Navbar />
            <PromoBanner />

            <div className="web-page products-page">
                <h1 className="products-title">Our Products</h1>
                <p>Browse available auto parts!</p>

                <div className="products-filters">

                    <label htmlFor="productsearch">
                        Search Products 
                    </label>

                    <input
                        id="productsearch"
                        className="products-search"
                        type="text"
                        name="search"
                        placeholder="Search products"
                        value={filters.search}
                        onChange={updateFilter}
                />
                    <h3>Filter Products</h3>

                    {/* Hide out-of-stock products */}
                    <label className="stock-filter">
                        <input
                            type="checkbox"
                            name="hideOutOfStock"
                            checked={filters.hideOutOfStock}
                            onChange={updateFilter}
                        />
                        Hide out-of-stock products
                    </label>

                    {/* Minimum and maximum price */}
                    <div className="price-filters">
                        <label>
                            Minimum Price ($)
                            <input
                                type="number"
                                name="minPrice"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                value={filters.minPrice}
                                onChange={updateFilter}
                            />
                        </label>

                        <label>
                            Maximum Price ($)
                            <input
                                type="number"
                                name="maxPrice"
                                min="0"
                                step="0.01"
                                placeholder="No maximum"
                                value={filters.maxPrice}
                                onChange={updateFilter}
                            />
                        </label>
                    </div>

                    {/* Sort by price */}
                    <div className="sort-filter">
                        <label htmlFor="sortOrder">
                            Sort by:
                        </label>

                        <select
                            id="sortOrder"
                            name="sortOrder"
                            value={filters.sortOrder}
                            onChange={updateFilter}
                        >
                            <option value="default">Default order</option>
                            <option value="ascending">Price: Lowest to Highest</option>
                            <option value="descending">Price: Highest to Lowest</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        className="clear-filters"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

                {error && <p>{error}</p>}

                <p className="product-count">
                    Showing {filteredProducts.length} of {products.length} products
                </p>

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

                    {filteredProducts.length === 0 && !error && (
                        <p>No products match your filters.</p>
                    )}
                </div>
            </div>
        </div>
    );
}