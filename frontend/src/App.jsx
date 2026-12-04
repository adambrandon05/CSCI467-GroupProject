
import { useEffect, useState } from 'react';
import './App.css';

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from 'react-router-dom';

import AuthForm from './Login/AuthForm';
import Cart from './Pages/Cart';
import CheckOut from './Pages/CheckOut';
import Products from './Pages/Products';
import ProductDetails from './Pages/ProductDetails';
import WarehouseOrders from './Pages/WarehouseOrders';
import Admin from './Pages/Admin';
import Receiving from './Pages/Receiving';

function ProtectedRoute() {
    const [authenticated, setAuthenticated] = useState(null);

    useEffect(() => {
        let active = true;

        async function checkSession() {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/auth/me',
                    {
                        credentials: 'include'
                    }
                );

                if (active) {
                    setAuthenticated(response.ok);
                }
            } catch (error) {
                if (active) {
                    setAuthenticated(false);
                }
            }
        }

        checkSession();

        return () => {
            active = false;
        };
    }, []);

    if (authenticated === null) {
        return <p>Loading...</p>;
    }

    if (!authenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AuthForm />} />
                <Route path="/mycart" element={<Cart />} />
                <Route path="/checkout" element={<CheckOut />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/admin" element={<Admin />} />

                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/warehouse"
                        element={<WarehouseOrders />}
                    />

                    <Route
                      path="/receiving"
                      element={<Receiving />}
                      />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
