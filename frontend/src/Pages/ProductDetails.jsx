import Navbar from '../Navbar/Navbar';
import { useParams, Link } from 'react-router-dom';
import { products } from '../data/prods';
import './ProductDetails.css';

export default function ProductDetails() {
    const { id } = useParams();
    const product = products.find((item) => item.id === Number(id));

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