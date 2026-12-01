import Navbar from '../Navbar/Navbar';
import PromoBanner from '../PromoStuff/PromoBanner';

export default function Home() {
    return (
        <div>
            <Navbar />

            <PromoBanner />
            <div className="web-page">
                <h1>Welcome to the Homepage!</h1>
                <p>You have successfully logged in.</p>
            </div>
        </div>
    );
}