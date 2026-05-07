import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { toast } from 'react-toastify';
import { ShoppingCart } from 'lucide-react';
import { User } from 'lucide-react';
import './AdminOrders.css';

import Pagination from '../../components/Pagination';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const response = await adminApi.getAllOrders();

            // Normalize status to lowercase for consistency
            const normalizedOrders = response.data.map(order => ({
                ...order,
                status: order.status.toLowerCase()
            }));
            // console.log(normalizedOrders);
            setOrders(normalizedOrders);
        } catch (error) {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            console.log(newStatus);

            await adminApi.updateOrderStatus(orderId, newStatus);
            toast.success(`Order status updated to ${newStatus}`);
            loadOrders();
        } catch (error) {
            toast.error('Failed to update order status');
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesStatus = filter === 'all' || order.status.toLowerCase() === filter;
        const matchesSearch =
            order.idOrder.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentOrders = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Reset page when filter or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [filter, searchTerm]);

    if (loading) return <div className="loading">Loading orders...</div>;

    return (
        <div className="admin-orders">
            <div className="page-header">
                <div className="header-left">
                    <h1><ShoppingCart className="icon-header" /> Order Management</h1>
                    <input
                        type="text"
                        placeholder="Search by order ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-buttons">
                    <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>
                        All ({orders.length})
                    </button>
                    <button onClick={() => setFilter('pending')} className={filter === 'pending' ? 'active' : ''}>
                        Pending ({orders.filter(o => o.status === 'pending').length})
                    </button>
                    <button onClick={() => setFilter('processing')} className={filter === 'processing' ? 'active' : ''}>
                        Processing ({orders.filter(o => o.status === 'processing').length})
                    </button>
                    <button onClick={() => setFilter('shipping')} className={filter === 'shipping' ? 'active' : ''}>
                        Shipping ({orders.filter(o => o.status === 'shipping').length})
                    </button>
                    <button onClick={() => setFilter('delivered')} className={filter === 'delivered' ? 'active' : ''}>
                        Delivered ({orders.filter(o => o.status === 'delivered').length})
                    </button>
                    <button onClick={() => setFilter('cancelled')} className={filter === 'cancelled' ? 'active' : ''}>
                        Cancelled ({orders.filter(o => o.status === 'cancelled').length})
                    </button>
                    <button onClick={() => setFilter('returned')} className={filter === 'returned' ? 'active' : ''}>
                        Returned ({orders.filter(o => o.status === 'returned').length})
                    </button>
                </div>
            </div>

            <div className="orders-list">
                {currentOrders.map(order => (
                    <div key={order.idOrder} className="order-card">
                        <div className="order-header">
                            <div>
                                <h2 className="order-name" style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <User size={25} />
                                    <span>{order.lastName} {order.firstName}</span>
                                </h2>
                                <h3>Order #{order.idOrder.slice(0, 8)}</h3>
                                <p className="order-date">
                                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <div className="order-total">
                                ${parseFloat(order.totalAmount).toFixed(2)}
                            </div>
                        </div>

                        <div className="order-items">
                            {order.orderItems?.map((item, idx) => (
                                <div key={idx} className="order-item">
                                    <span>{item.productName}</span>
                                    <span>x{item.quantity}</span>
                                    <span>${parseFloat(item.price).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="order-footer">
                            <span className={`status-badge ${order.status.toLowerCase()}`}>
                                {order.status}
                            </span>
                            <select
                                value={order.status}
                                onChange={(e) => handleStatusChange(order.idOrder, e.target.value)}
                                className="status-select"
                                disabled={order.status === 'cancelled' || order.status === 'returned'}
                            >
                                <option value="pending" disabled={order.status === 'processing' || order.status === 'shipping' || order.status === 'delivered'}>Pending</option>
                                <option value="processing" disabled={order.status === 'shipping' || order.status === 'delivered'}>Processing</option>
                                <option value="shipping" disabled={order.status === 'delivered'}>Shipping</option>
                                <option value="delivered" disabled={order.status === 'cancelled'}>Delivered</option>
                                <option value="cancelled" disabled={order.status !== 'cancelled'}>Cancelled</option>
                                <option value="returned" disabled={order.status !== 'returned'}>Returned</option>
                            </select>
                        </div>
                    </div>
                ))}
            </div>

            {filteredOrders.length > 0 && (
                <Pagination
                    totalItems={filteredOrders.length}
                    itemsPerPage={itemsPerPage}
                    currentPage={currentPage}
                    onPageChange={paginate}
                />
            )}

            {filteredOrders.length === 0 && (
                <div className="no-orders">No orders found</div>
            )}
        </div>
    );
};

export default AdminOrders;
