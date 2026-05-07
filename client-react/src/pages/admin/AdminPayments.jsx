import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { toast } from 'react-toastify';
import { CreditCard } from 'lucide-react';
import Pagination from '../../components/Pagination';
import './AdminPayments.css';

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadPayments();
    }, []);

    const loadPayments = async () => {
        try {
            const response = await adminApi.getAllPayments();
            // Normalize status to lowercase for consistency
            const normalizedPayments = response.data.map(payment => ({
                ...payment,
                status: payment.status.toLowerCase()
            }));
            setPayments(normalizedPayments);
        } catch (error) {
            toast.error('Failed to load payments');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmPayment = async (idPayment) => {
        try {
            await adminApi.confirmPayment(idPayment);
            toast.success('Payment confirmed successfully');
            loadPayments();
        } catch (error) {
            toast.error('Failed to confirm payment');
        }
    };

    const filteredPayments = payments.filter(payment => {
        const matchesStatus = filter === 'all' || payment.status.toLowerCase() === filter;
        const matchesSearch =
            (payment.transactionId && payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase())) ||
            payment.order.idOrder.toLowerCase().includes(searchTerm.toLowerCase()) ||
            payment.idPayment.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    // console.log(filteredPayments);

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentPayments = filteredPayments.slice(indexOfFirstItem, indexOfLastItem);
    // console.log(currentPayments);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Reset page when filter or search changes
    useEffect(() => {
        setCurrentPage(1);
    }, [filter, searchTerm]);

    if (loading) return <div className="loading">Loading payments...</div>;

    return (
        <div className="admin-payments">
            <div className="page-header">
                <div className="header-left">
                    <h1><CreditCard className="icon-header" /> Payment Management</h1>
                    <input
                        type="text"
                        placeholder="Search by transaction, order, or payment ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="filter-buttons">
                    <button onClick={() => setFilter('all')} className={filter === 'all' ? 'active' : ''}>
                        All ({payments.length})
                    </button>
                    <button onClick={() => setFilter('pending')} className={filter === 'pending' ? 'active' : ''}>
                        Pending ({payments.filter(p => p.status === 'pending').length})
                    </button>
                    <button onClick={() => setFilter('paid')} className={filter === 'paid' ? 'active' : ''}>
                        Paid ({payments.filter(p => p.status === 'paid').length})
                    </button>
                    <button onClick={() => setFilter('cancelled')} className={filter === 'cancelled' ? 'active' : ''}>
                        Cancelled ({payments.filter(p => p.status === 'cancelled').length})
                    </button>
                    <button onClick={() => setFilter('refunded')} className={filter === 'refunded' ? 'active' : ''}>
                        Refunded ({payments.filter(p => p.status === 'refunded').length})
                    </button>
                </div>
            </div>

            <div className="payments-list">
                {currentPayments.map(payment => (
                    <div key={payment.idPayment} className="payment-card">
                        <div className="payment-header">
                            <div>
                                <h3>Payment #{payment.idPayment.slice(0, 8)}</h3>
                                <p className="payment-date">
                                    {new Date(payment.order.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </p>
                            </div>
                            <div className="payment-amount">
                                ${parseFloat(payment.amount).toFixed(2)}
                            </div>
                        </div>

                        <div className="payment-info">
                            <div className="info-row">
                                <span className="label">Order ID:</span>
                                <span>#{payment.order.idOrder.slice(0, 8)}</span>
                            </div>
                            <div className="info-row">
                                <span className="label">Order Status:</span>
                                <span className={`status-badge ${payment.order.status.toLowerCase()}`}>
                                    {payment.order.status}
                                </span>
                            </div>
                            <div className="info-row">
                                <span className="label">Customer:</span>
                                <span>{payment.order.user.lastName} {payment.order.user.firstName}</span>
                            </div>
                            <div className="info-row">
                                <span className="label">Email:</span>
                                <span>{payment.order.user.email}</span>
                            </div>
                            <div className="info-row">
                                <span className="label">Method:</span>
                                <span className="payment-method">{payment.method}</span>
                            </div>
                            {payment.transactionId && (
                                <div className="info-row">
                                    <span className="label">Transaction ID:</span>
                                    <span>{payment.transactionId}</span>
                                </div>
                            )}
                        </div>

                        <div className="order-items">
                            <h4>Order Items:</h4>
                            {payment.order.orderItems?.map((item, idx) => (
                                <div key={idx} className="order-item">
                                    <span>{item.productName}</span>
                                    <span>x{item.quantity}</span>
                                    <span>${parseFloat(item.price).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="payment-footer">
                            <span className={`status-badge ${payment.status.toLowerCase()}`}>
                                {payment.status}
                            </span>
                            {payment.order.status.toLowerCase() === 'delivered' && payment.status.toLowerCase() === 'pending' && (
                                <button
                                    onClick={() => handleConfirmPayment(payment.idPayment)}
                                    className="confirm-btn"
                                >
                                    Confirm Payment
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredPayments.length > 0 && (
                <Pagination
                    totalItems={filteredPayments.length}
                    itemsPerPage={itemsPerPage}
                    currentPage={currentPage}
                    onPageChange={paginate}
                />
            )}

            {filteredPayments.length === 0 && (
                <div className="no-payments">No payments found</div>
            )}
        </div>
    );
};

export default AdminPayments;
