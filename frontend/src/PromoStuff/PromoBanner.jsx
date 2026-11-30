import { Link } from 'react-router-dom';
import './PromoBanner.css';

export default function PromoBan() {
    return (
        <section className="promo-banner">
            <div className="promo-content">
                <p className="promo-label">BLACK FRIDAY SALE</p>
                <h2>55% OFF all products!</h2>

                <p>
                    Only until 11/29/2026!
                </p>

                <Link to="/Products" className="promo-button">
                Shop Now
                </Link>
            </div>
        </section>
    );
}