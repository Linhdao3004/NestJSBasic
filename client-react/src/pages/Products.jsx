import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import Pagination from '../components/Pagination';
import './Products.css';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const { addToCart } = useCart();

    const ITEMS_PER_PAGE = 8;

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get('/product');
                setProducts(response.data);
                // console.log(response.data);

            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    // Filter products based on search term
    const filteredProducts = products.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination calculations
    const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
    const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
    const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => {
        setCurrentPage(pageNumber);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1); // Reset to first page on search
    };

    const handleAddToCart = (e, product) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, 1);
    };

    if (loading) return <div className="loading">Loading products...</div>;

    return (
        <div className="products-container">
            <h1>All Products</h1>

            {/* Search Bar */}
            <div className="search-container">
                <div className="icon-search">
                    <Search size={30} style={{ marginTop: '6px' }} />
                </div>
                <input
                    type="text"
                    style={{ marginLeft: '10px' }}
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className="search-input"
                />
            </div>

            {/* Product Grid */}
            <div className="products-grid">
                {currentProducts.length > 0 ? (
                    currentProducts.map((product, index) => (
                        <div key={product.idProduct} className="product-card-wrapper" style={{ animationDelay: `${index * 0.1}s` }}>
                            <Link
                                to={`/product/${product.idProduct}`}
                                className="product-card"
                                style={{ textDecoration: 'none', color: 'inherit' }}
                            >
                                <div className="product-image-placeholder">
                                    <img
                                        src={product.image ? `/images/products/${product.image}` : `https://picsum.photos/seed/${product.idProduct}/300/200`}
                                        alt={product.productName}
                                        onError={(e) => {
                                            e.target.src = `https://picsum.photos/seed/${product.idProduct}/300/200`;
                                        }}
                                    />
                                </div>
                                <h3>{product.productName}</h3>
                                <p className="price">${product.price}</p>
                                {/* <p className="description">{product.description?.substring(0, 100)}...</p> */}
                            </Link>
                            <button
                                onClick={(e) => handleAddToCart(e, product)}
                                className="add-to-cart-btn"
                            >
                                Add to Cart
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="no-products">No products found matching "{searchTerm}"</div>
                )}
            </div>

            {filteredProducts.length > 0 && (
                <Pagination
                    totalItems={filteredProducts.length}
                    itemsPerPage={ITEMS_PER_PAGE}
                    currentPage={currentPage}
                    onPageChange={paginate}
                />
            )}

            {/* Page Info */}
            <div className="page-info">
                Showing {filteredProducts.length > 0 ? indexOfFirstItem + 1 : 0}-{Math.min(indexOfLastItem, filteredProducts.length)} of {filteredProducts.length} products
            </div>
        </div>
    );
};

export default Products;
