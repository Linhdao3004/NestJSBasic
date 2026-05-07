import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import './Checkout.css';

const Checkout = () => {
    const { cartItems, clearCart, getCartTotal } = useCart();
    const { user, updateUser, sendOrderSuccessMail } = useAuth();
    const navigate = useNavigate();

    // Edit mode states
    const [isEditing, setIsEditing] = useState(false);
    const [phone, setPhone] = useState(user?.phone || '');
    const [address, setAddress] = useState(user?.address || '');

    const handleEditToggle = () => {
        if (isEditing) {
            // Save changes
            handleSaveShippingInfo();
        } else {
            // Enter edit mode
            setPhone(user?.phone || '');
            setAddress(user?.address || '');
            setIsEditing(true);
        }
    };

    const handleSaveShippingInfo = async () => {
        try {
            await updateUser(user.idUser, { phone, address });
            toast.success('Shipping information updated!');
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update shipping info:', error);
            toast.error('Failed to update shipping information');
        }
    };

    const handlePayment = async () => {

        if (!user) {
            toast.info('Please login to checkout.');
            navigate('/login');
            return;
        }

        // Validate phone and address
        if (!user.phone || user.phone.trim() === '') {
            toast.warning('Please add your phone number before checkout!');
            setIsEditing(true);
            return;
        }

        if (!user.address || user.address.trim() === '') {
            toast.warning('Please add your delivery address before checkout!');
            setIsEditing(true);
            return;
        }

        try {
            const orderData = {
                status: 'pending',
                orderItems: cartItems.map(item => ({
                    idProduct: item.product.idProduct,
                    quantity: item.quantity,
                })),
            };
            const paymentData = { method: 'COD' };
            const payload = { ...orderData, ...paymentData };
            // console.log(payload);


            const response = await api.post('/orders/add-order', payload);
            console.log(response.data);

            if (response.data && response.data.idOrder) {
                await sendOrderSuccessMail(response.data.idOrder);
            }
            toast.success('Order placed successfully!');
            clearCart();
            navigate('/orders');
        } catch (error) {
            console.error('Checkout failed:', error);
            toast.error('Failed to place order. Please try again.');
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="checkout-container">
                <h2>Your cart is empty</h2>
                <Link to="/" className="continue-shopping">Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className="checkout-container">
            <h2>Checkout</h2>

            {/* User Information Section */}
            <div className="checkout-section user-info">
                <div className="section-header">
                    <h3>Shipping Information</h3>
                    <button
                        onClick={handleEditToggle}
                        className={`edit-btn ${isEditing ? 'save-btn' : ''}`}
                    >
                        {isEditing ? '💾 Save' : '✏️ Edit'}
                    </button>
                </div>
                <div className="info-group">
                    <p><strong>Name:</strong> {user?.firstName} {user?.lastName}</p>

                    {isEditing ? (
                        <>
                            <div className="edit-field">
                                <label><strong>Phone:</strong></label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter phone number"
                                    className="edit-input"
                                />
                            </div>
                            <div className="edit-field">
                                <label><strong>Address:</strong></label>
                                <input
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Enter delivery address"
                                    className="edit-input"
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <p>
                                <strong>Phone:</strong>
                                <span className={!user?.phone ? 'missing-info' : ''}>
                                    {user?.phone || ' ⚠️ Not provided'}
                                </span>
                            </p>
                            <p>
                                <strong>Address:</strong>
                                <span className={!user?.address ? 'missing-info' : ''}>
                                    {user?.address || ' ⚠️ Not provided'}
                                </span>
                            </p>
                        </>
                    )}
                </div>
            </div>

            {/* Order Items Section */}
            <div className="checkout-section order-items">
                <h3>Order Summary</h3>
                {cartItems.map((item) => (
                    <div key={item.product.idProduct} className="checkout-item">
                        <div className="item-image">
                            <img
                                src={item.product.image ? `/images/products/${item.product.image}` : `https://picsum.photos/seed/${item.product.idProduct}/100/100`}
                                alt={item.product.productName}
                                onError={(e) => {
                                    e.target.src = `https://picsum.photos/seed/${item.product.idProduct}/100/100`;
                                }}
                            />
                        </div>
                        <div className="item-details">
                            <h4>{item.product.productName}</h4>
                            <p className="item-price">Price: ${item.product.price}</p>
                            <p className="item-quantity">Quantity: {item.quantity}</p>
                        </div>
                        <div className="item-subtotal">
                            <p><strong>${(item.product.price * item.quantity).toFixed(2)}</strong></p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Payment Section */}
            <div className="checkout-section payment-section">
                <div className="total-row">
                    <h3>Total:</h3>
                    <h3>${getCartTotal().toFixed(2)}</h3>
                </div>
                <button onClick={handlePayment} className="pay-btn">Pay (Cash on Delivery)</button>
            </div>
        </div>
    );
};

export default Checkout;
