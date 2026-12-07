/**
 * CSCI 467 - SWE
 * file: promo banner
 * 
 * purpose: just a decorative promotional sale banner.
 */
import { Link } from 'react-router-dom';
import './PromoBanner.css';

// renders the banner
export default function PromoBan() {
    return (
        <section className="promo-banner">
            <div className="promo-content">
                <p className="promo-label">Upcoming New Year's Sale</p>
                <h2>25% OFF all products!</h2>

                <p>
                    Only available Jan 1, 2027
                </p>

                <Link to="/Products" className="promo-button">
                Shop Now
                </Link>
            </div>
        </section>
    );
}