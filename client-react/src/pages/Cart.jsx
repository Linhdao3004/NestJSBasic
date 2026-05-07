import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Minus, Plus, X } from 'lucide-react';
import './Cart.css';

const Cart = () => {
    const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleCheckout = () => {
        if (!user) {
            toast.info('Please login to checkout.');
            navigate('/login');
            return;
        }
        // Navigate to dedicated Checkout page
        navigate('/checkout');
    };

    if (cartItems.length === 0) {
        return (
            <div className="cart-container">
                <h1>Shopping Cart</h1>
                <div className="empty-cart">
                    <p>Your cart is empty</p>
                    <Link to="/" className="continue-shopping">Continue Shopping</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-container">
            <h1>Shopping Cart</h1>
            <div className="cart-content">
                <div className="cart-items">
                    {cartItems.map((item) => (
                        <div key={item.product.idProduct} className="cart-item">
                            <div className="item-image">
                                <img
                                    src={`/images/products/${item.product.image}`}
                                    alt={item.product.productName}
                                    onError={(e) => e.target.src = '/images/products/placeholder.jpg'}
                                />
                            </div>
                            <div className="item-details">
                                <h3>{item.product.productName}</h3>
                                <p className="item-price">${item.product.price}</p>
                            </div>
                            <div className="item-quantity">
                                <button onClick={() => updateQuantity(item.product.idProduct, item.quantity - 1)} className="qty-btn">
                                    <Minus size={16} />
                                </button>
                                <span className="quantity">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.product.idProduct, item.quantity + 1)} className="qty-btn">
                                    <Plus size={16} />
                                </button>
                            </div>
                            <div className="item-subtotal">{(item.product.price * item.quantity).toFixed(2)}</div>
                            <button onClick={() => removeFromCart(item.product.idProduct)} className="remove-btn">
                                <X size={20} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="cart-summary">
                    <h2>Order Summary</h2>
                    <div className="summary-row">
                        <span>Subtotal:</span>
                        <span>${getCartTotal().toFixed(2)}</span>
                    </div>
                    <div className="summary-row total">
                        <span>Total:</span>
                        <span>${getCartTotal().toFixed(2)}</span>
                    </div>
                    <button onClick={handleCheckout} className="checkout-btn">Proceed to Checkout</button>
                    <button onClick={clearCart} className="clear-btn">Clear Cart</button>
                    <Link to="/" className="continue-shopping">Continue Shopping</Link>
                </div>
            </div>
        </div>
    );
};

export default Cart;
