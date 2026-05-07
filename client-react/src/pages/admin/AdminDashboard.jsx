import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { LayoutDashboard, Users, Package, ShoppingCart, DollarSign } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        adminUsers: 0,
        regularUsers: 0
    });
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            const [statsRes, productsRes, ordersRes, paymentsRes] = await Promise.all([
                adminApi.getStats(),
                adminApi.getAllProducts(),
                adminApi.getAllOrders(),
                adminApi.getAllPayments()
            ]);
            setStats(statsRes.data);
            setProducts(productsRes.data);
            setOrders(ordersRes.data);
            setPayments(paymentsRes.data);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateRevenue = () => {
        return payments
            .filter(payment => payment.status === 'paid')
            .reduce((sum, payment) => sum + parseFloat(payment.amount || 0), 0);
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    return (
        <div className="admin-dashboard">
            <h1><LayoutDashboard className="icon-header" /> Dashboard Overview</h1>

            <div className="stats-grid">
                <div className="stat-card users">
                    <div className="stat-icon"><Users size={32} /></div>
                    <div className="stat-info">
                        <h3>Total Users</h3>
                        <p className="stat-number">{stats.totalUsers}</p>
                        <small>{stats.adminUsers} admins, {stats.regularUsers} users</small>
                    </div>
                </div>

                <div className="stat-card products">
                    <div className="stat-icon"><Package size={32} /></div>
                    <div className="stat-info">
                        <h3>Total Products</h3>
                        <p className="stat-number">{products.length}</p>
                        <small>{products.filter(p => p.stock > 0).length} in stock</small>
                    </div>
                </div>

                <div className="stat-card orders">
                    <div className="stat-icon"><ShoppingCart size={32} /></div>
                    <div className="stat-info">
                        <h3>Total Orders</h3>
                        <p className="stat-number">{orders.length}</p>
                        <small>{orders.filter(o => o.status === 'pending').length} pending</small>
                    </div>
                </div>

                <div className="stat-card revenue">
                    <div className="stat-icon"><DollarSign size={32} /></div>
                    <div className="stat-info">
                        <h3>Total Revenue</h3>
                        <p className="stat-number">${calculateRevenue().toFixed(2)}</p>
                        <small>Excluding cancelled orders</small>
                    </div>
                </div>
            </div>

            <div className="recent-section">
                <h2>Recent Orders</h2>
                <div className="recent-orders">
                    {orders.slice(0, 5).map(order => (
                        <div key={order.idOrder} className="recent-order-item">
                            <div className="order-info">
                                <strong>Order #{order.idOrder.slice(0, 8)}</strong>
                                <span className={`status-badge ${order.status.toLowerCase()}`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="order-amount">${parseFloat(order.totalAmount).toFixed(2)}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
