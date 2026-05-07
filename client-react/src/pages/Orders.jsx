import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Package, Settings, Truck, CheckCircle, X, RotateCcw } from 'lucide-react';
import './Orders.css';

import Pagination from '../components/Pagination';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    // Get current status from URL, default to 'pending'
    const currentStatus = searchParams.get('status') || 'pending';

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await api.get('/orders/my-orders');
                setOrders(response.data);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const handleCancel = async (id, newStatus = 'Cancelled', confirmMessage = 'Are you sure you want to cancel this order?') => {
        if (window.confirm(confirmMessage)) {
            try {
                await api.post(`/orders/cancell-order/${id}`, { status: newStatus });
                if (Array.isArray(orders)) {
                    setOrders(orders.map(o =>
                        o.idOrder === id ? { ...o, status: newStatus } : o
                    ));
                }
            } catch (error) {
                console.error('Error updating order:', error);
            }
        }
    };

    const handleReturn = (orderId) => {
        // TODO: Implement return/refund logic
        alert(`Return/Refund request for order ${orderId.substring(0, 8)}... will be processed`);
    };

    const handleTabChange = (status) => {
        navigate(`/orders?status=${status}`);
        setCurrentPage(1); // Reset to first page when changing tab
    };

    // Calculate estimated delivery date (1-2 days from creation)
    const getEstimatedDelivery = (createdAt) => {
        const created = new Date(createdAt);
        const minDate = new Date(created);
        const maxDate = new Date(created);
        minDate.setDate(created.getDate() + 1);
        maxDate.setDate(created.getDate() + 2);

        return `${minDate.toLocaleDateString('en-GB')} - ${maxDate.toLocaleDateString('en-GB')}`;
    };

    // Filter orders by current status
    const filteredOrders = Array.isArray(orders) ? orders.filter(o =>
        o.status?.toLowerCase() === currentStatus.toLowerCase()
    ) : [];

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Count orders by status
    const counts = {
        pending: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'pending').length : 0,
        processing: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'processing').length : 0,
        shipped: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'shipping').length : 0,
        delivered: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'delivered').length : 0,
        cancelled: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'cancelled').length : 0,
        returned: Array.isArray(orders) ? orders.filter(o => o.status?.toLowerCase() === 'returned').length : 0,
    };

    if (loading) return <div className="loading">Loading orders...</div>;

    return (
        <div className="orders-container">
            <h1>My Orders</h1>

            {/* Tabs Navigation */}
            <div className="tabs-container">
                <button
                    className={`tab ${currentStatus === 'pending' ? 'active' : ''}`}
                    onClick={() => handleTabChange('pending')}
                >
                    <Package size={16} /> Pending ({counts.pending})
                </button>

                <button
                    className={`tab ${currentStatus === 'processing' ? 'active' : ''}`}
                    onClick={() => handleTabChange('processing')}
                >
                    <Settings size={16} /> Processing ({counts.processing})
                </button>
                <button
                    className={`tab ${currentStatus === 'shipping' ? 'active' : ''}`}
                    onClick={() => handleTabChange('shipping')}
                >
                    <Truck size={16} /> Shipping ({counts.shipped})
                </button>
                <button
                    className={`tab ${currentStatus === 'delivered' ? 'active' : ''}`}
                    onClick={() => handleTabChange('delivered')}
                >
                    <CheckCircle size={16} /> Delivered ({counts.delivered})
                </button>
                <button
                    className={`tab ${currentStatus === 'cancelled' ? 'active' : ''}`}
                    onClick={() => handleTabChange('cancelled')}
                >
                    <X size={16} /> Cancelled ({counts.cancelled})
                </button>
                <button
                    className={`tab ${currentStatus === 'returned' ? 'active' : ''}`}
                    onClick={() => handleTabChange('returned')}
                >
                    <RotateCcw size={16} /> Returned ({counts.returned})
                </button>
            </div>

            {/* Orders List */}
            <div className="orders-content">
                {filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <p>No {currentStatus} orders found.</p>
                    </div>
                ) : (
                    <div className="orders-list">
                        {currentOrders.map((order) => (
                            <div key={order.idOrder} className="order-card">
                                <div className="order-header">
                                    <div className="order-title">
                                        <h3>Order #{order.idOrder}</h3>
                                        <span className="order-date">
                                            {new Date(order.createdAt).toLocaleDateString('en-GB')}
                                        </span>
                                    </div>
                                    <span className={`status ${order.status?.toLowerCase()}`}>
                                        {order.status}
                                    </span>
                                </div>

                                {/* Product Items */}
                                <div className="order-items">
                                    {order.orderItems?.map((item, index) => (
                                        <div key={index} className="order-item">
                                            <img
                                                src={item.image ? `/images/products/${item.image}` : `https://picsum.photos/seed/${item.idProduct}/80/80`}
                                                alt={item.productName}
                                                className="item-image"
                                                onError={(e) => {
                                                    e.target.src = `https://picsum.photos/seed/${item.idProduct}/80/80`;
                                                }}
                                            />
                                            <div className="item-info">
                                                <h4>{item.productName}</h4>
                                                <p>Quantity: {item.quantity}</p>
                                                <p className="item-price">${item.price} each</p>
                                            </div>
                                            <div className="item-subtotal">
                                                ${(item.price * item.quantity).toFixed(2)}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Order Total */}
                                <div className="order-total">
                                    <strong>Total Amount: ${(Number(order.totalAmount) || 0).toFixed(2)}</strong>
                                </div>

                                {/* Shipping Status - Show Estimated Delivery */}
                                {order.status?.toLowerCase() === 'shipping' && (
                                    <div className="shipping-info">
                                        <span className="delivery-icon"><Truck size={20} /></span>
                                        <div>
                                            <strong>Estimated Delivery:</strong>
                                            <p>{getEstimatedDelivery(order.createdAt)}</p>
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                <div className="order-actions">
                                    {/* Cancel button for non-completed orders */}
                                    {!['cancelled', 'delivered', 'returned'].includes(order.status?.toLowerCase()) && (
                                        <button
                                            onClick={() => handleCancel(order.idOrder, 'Cancelled')}
                                            className="cancel-btn"
                                        >
                                            Cancel Order
                                        </button>
                                    )}

                                    {/* Return/Refund button for Delivered orders */}
                                    {order.status?.toLowerCase() === 'delivered' && (
                                        <button
                                            onClick={() => handleCancel(order.idOrder, 'Returned', 'Are you sure you want to request a return/refund for this order?')}
                                            className="return-btn"
                                        >
                                            Return/Refund
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {filteredOrders.length > 0 && (
                <Pagination
                    totalItems={filteredOrders.length}
                    itemsPerPage={itemsPerPage}
                    currentPage={currentPage}
                    onPageChange={paginate}
                />
            )}
        </div>
    );
};

export default Orders;
