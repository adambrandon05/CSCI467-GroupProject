import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    const [role, setRole] = useState(null);

    useEffect(() => {
        async function getUser() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/auth/me',
                    { credentials: 'include' }
                );

                if (!response.ok) return;

                const data = await response.json();
                setRole(data.user.role);
            } catch (error) {
                console.error(error);
            }
        }

        getUser();
    }, []);

    const handleLogout = async () => {
        try {
            const response = await fetch(
                'http://localhost:5000/api/auth/logout',
                {
                    method: 'POST',
                    credentials: 'include'
                }
            );

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            localStorage.removeItem('user');
            setRole(null);
            navigate('/');
        } catch (error) {
            console.error('Logout failed:', error);
            alert('Could not log out. Please try again.');
        }
    };

    return (
        <nav className="navbar">
            <h1 className="navbar-title">Elgin+1 Engines</h1>

            <div className="navbar-links">
                <Link to="/products">Products</Link>
                <Link to="/mycart">My Cart</Link>
                <Link to="/checkout">Checkout</Link>

                {(role === 'employee' || role === 'admin') && (
                    <Link to="/warehouse">Warehouse</Link>
                )}

                {(role === 'employee' || role === 'admin') && (
                    <Link to="/receiving">Receiving</Link>
                )}

                {role === 'admin' && (
                    <Link to="/admin">Admin</Link>
                )}

                {role ? (
                    <button
                        className="navbar-logout"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                ) : (
                    <button
                        className="navbar-logout"
                        onClick={() => navigate('/')}
                    >
                        Login
                    </button>
                )}
            </div>
        </nav>
    );
}