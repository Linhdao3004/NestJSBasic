import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AdminRoute from './components/AdminRoute';
import GuestRoute from './components/GuestRoute';
import AdminLayout from './components/AdminLayout';
import CustomerRoute from './components/CustomerRoute';
import Home from './pages/Home';
import Products from './pages/Products';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ProductDetail from './pages/ProductDetail';
import Orders from './pages/Orders';
import Cart from './pages/Cart';
import Profile from './pages/Profile';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminPayments from './pages/admin/AdminPayments';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>


            {/* Main App Routes */}
            <Route path="*" element={
              <div className="app">
                <Navbar />
                <div className="content">
                  <Routes>
                    <Route path="/" element={<CustomerRoute><Home /></CustomerRoute>} />
                    <Route path="/products" element={<CustomerRoute><Products /></CustomerRoute>} />
                    <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
                    <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
                    <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
                    <Route path="/product/:id" element={<CustomerRoute><ProductDetail /></CustomerRoute>} />
                    <Route path="/orders" element={<CustomerRoute><Orders /></CustomerRoute>} />
                    <Route path="/profile" element={<CustomerRoute><Profile /></CustomerRoute>} />
                    <Route path="/cart" element={<CustomerRoute><Cart /></CustomerRoute>} />
                    <Route path="/checkout" element={<CustomerRoute><Checkout /></CustomerRoute>} />
                  </Routes>
                </div>
                <Footer />
              </div>
            } />

            {/* Hidden Admin Routes - Outside main layout */}
            <Route path="/admin" element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="payments" element={<AdminPayments />} />
            </Route>
          </Routes>
          <ToastContainer position="bottom-right" />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
