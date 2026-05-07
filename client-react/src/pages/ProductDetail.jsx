import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import './ProductDetail.css';

const ProductDetail = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const { user } = useAuth();
    const { addToCart } = useCart();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await api.get(`/product/${id}`);
                setProduct(response.data);
            } catch (error) {
                console.error('Error fetching product:', error);
                toast.error('Could not load product details.');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleBuy = () => {
        if (!user) {
            toast.info('Please login to purchase.');
            navigate('/login');
            return;
        }

        // Add product to cart with selected quantity
        addToCart(product, quantity);

        // Navigate to checkout page
        navigate('/checkout');
    };

    const handleAddToCart = () => {
        addToCart(product, quantity);
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!product) return <div className="not-found">Product not found</div>;

    return (
        <div className="product-detail-container">
            <div className="detail-card">
                <div className="detail-image">
                    <img
                        src={product.image ? `/images/products/${product.image}` : `https://picsum.photos/seed/${product.idProduct}/600/400`}
                        alt={product.productName}
                        onError={(e) => {
                            e.target.src = `https://picsum.photos/seed/${product.idProduct}/600/400`;
                        }}
                    />
                </div>
                <div className="detail-info">
                    <h1>{product.productName}</h1>
                    <p className="detail-price">${product.price}</p>
                    <p className="detail-desc">{product.description}</p>
                    <div className="quantity-selector">
                        <label>Quantity:</label>
                        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="qty-btn">-</button>
                        <span className="quantity">{quantity}</span>
                        <button onClick={() => setQuantity(quantity + 1)} className="qty-btn">+</button>
                    </div>
                    <div className="action-buttons">
                        <button onClick={handleAddToCart} className="add-cart-btn">Add to Cart</button>
                        <button onClick={handleBuy} className="buy-btn">Buy Now</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
