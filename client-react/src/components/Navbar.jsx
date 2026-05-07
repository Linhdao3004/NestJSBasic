import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Package, User, LogOut } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { getCartItemCount } = useCart();
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleDropdown = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <Link to="/">MyStore</Link>
            </div>
            <div className="navbar-links">
                <Link to="/">Home</Link>
                <Link to="/products">Products</Link>
                <Link to="/cart" className="cart-link">
                    <ShoppingCart size={20} /> Cart
                    {getCartItemCount() > 0 && (
                        <span className="cart-badge">{getCartItemCount()}</span>
                    )}
                </Link>
                {user ? (
                    <div className="user-actions" ref={dropdownRef}>
                        <div
                            className="user-avatar"
                            title={user.username}
                            onClick={toggleDropdown}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        {isDropdownOpen && (
                            <div className="dropdown-menu">
                                <div className="dropdown-header">
                                    <span className="dropdown-username">{user.username}</span>
                                </div>
                                <Link to="/orders" className="dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                                    <Package size={16} /> My Orders
                                </Link>
                                <Link to="/profile" className="dropdown-item" onClick={() => setIsDropdownOpen(false)}>
                                    <User size={16} /> Profile
                                </Link>
                                <div className="dropdown-divider"></div>
                                <button
                                    onClick={async () => {
                                        await logout();
                                        setIsDropdownOpen(false);
                                        navigate('/login');
                                    }}
                                    className="dropdown-item logout-item"
                                >
                                    <LogOut size={16} /> Logout
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
