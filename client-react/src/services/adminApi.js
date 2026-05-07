import api from './api';

export const adminApi = {
    // Users
    getAllUsers: () => api.get('/admin/users'),
    getUser: (id) => api.get(`/admin/users/${id}`),
    updateUserRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    getStats: () => api.get('/admin/stats'),

    // Products
    getAllProducts: () => api.get('/product'),
    createProduct: (data) => api.post('/product/addProduct', data),
    updateProduct: (id, data) => api.patch(`/product/${id}`, data),
    deleteProduct: (id) => api.delete(`/product/${id}`),

    // Orders
    getAllOrders: () => api.get('/orders'),
    updateOrderStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),

    // Payments
    getAllPayments: () => api.get('/payment/admin/all'),
    confirmPayment: (id) => api.patch(`/payment/confirm/${id}`),
};
