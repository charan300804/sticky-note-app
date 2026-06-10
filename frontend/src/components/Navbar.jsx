import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <Link to="/" className="nav-brand">
                📝 Sticky Note
            </Link>

            {user ? (
                <div className="nav-user">
                    <span>Welcome, {user.name}</span>
                    <button onClick={handleLogout} className="btn btn-logout">
                        Logout
                    </button>
                </div>
            ) : (
                <div className="nav-user">
                    <Link to="/login" className="btn btn-secondary">Login</Link>
                    <Link to="/register" className="btn btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>Sign Up</Link>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
