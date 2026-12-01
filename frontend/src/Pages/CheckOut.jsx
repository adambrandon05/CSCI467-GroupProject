import Navbar from '../Navbar/Navbar';

export default function CheckOut() {
    return (
        <div>
            <Navbar />

            <div className="web-page">
                <h1>This is the check out page!</h1>
                <p>Once customer is ready, add payment and shipping info here.</p>
            </div>
        </div>
    );
}