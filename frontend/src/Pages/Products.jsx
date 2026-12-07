/**
 * CSCI 467 - SWE
 * Project: Elgin+1 Engines
 * File: products.jsx
 * 
 * purpose: displays prod catalog for autoparts store.
 * used to retrieve prod info from backend and allows for interacting
 * (search, filter, sort, etc)
 * 
 * Displays out of stock indicator on relating prods.
 */


import { useEffect, useState } from 'react';
import './Products.css';
import Navbar from '../Navbar/Navbar';
import PromoBanner from '../PromoStuff/PromoBanner';
import { Link } from 'react-router-dom';


/**
 * Loads product catalog pg w prod cards, search, filters, and price
 * sorting. 
 * 
 * @returns product catalog.
 */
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

    // loads prods info from backend API, displays error msg if fail.
    useEffect(() => {
        async function loadProducts() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/products'
                );

                // checks if request was successful.
                if (!response.ok) {
                    setError('Failed to load products');
                    return;
                }

                // convertts reponse to JSON and stores prods.
                const data = await response.json();
                setProducts(data);
            } catch {
                setError('Could not connect to server');
            }
        }

        loadProducts();
    }, []);

    /**
     * updates filter based on input, and preserves the filter seelctions.
     */
    // Used to display matching products from search
    function updateFilter(event) {
        const { name, value, type, checked } = event.target;

        setFilters(previous => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    // resets all search and filter selecitons to og default vals.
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
            // compare search input w prod description.
            // case-insenstive for easier searching.
            const matchesSearch =
                (product.description || '')
                    .toLowerCase()
                    .includes(filters.search.toLowerCase());

            // hides unavailable stock when selected.
            const matchesStock =
                !filters.hideOutOfStock ||
                Number(product.available_quantity) > 0;

                // checks if prod meets min price.
            const matchesMinPrice =
                filters.minPrice === '' ||
                Number(product.price) >= Number(filters.minPrice);

                // checks if prod meets max price.
            const matchesMaxPrice =
                filters.maxPrice === '' ||
                Number(product.price) <= Number(filters.maxPrice);

                // only shows prods that satsify all filters.
            return (
                matchesSearch &&
                matchesStock &&
                matchesMinPrice &&
                matchesMaxPrice
            );
        })

        .sort((a, b) => {
            // sorts prods from lowest to highest.
            if (filters.sortOrder === 'ascending') {
                return Number(a.price) - Number(b.price);
            }

            // sorts prods from highest to lowest.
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
                                <div className="product-image-container">
                                <img
                                    src={product.pictureURL}
                                    alt={product.description}
                                    width="150"
                                />

                                {/* displays out of stock label over img wehn not available */}
                                {product.stockStatus === 'Out of Stock' && (
                                    <span className="out-of-stock-badge">
                                        Out of Stock
                                    </span>
                                )}
                        </div>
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