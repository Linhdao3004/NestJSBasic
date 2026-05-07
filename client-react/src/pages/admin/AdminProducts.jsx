import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { toast } from 'react-toastify';
import { Package, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import Pagination from '../../components/Pagination';
import './AdminProducts.css';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const [searchTerm, setSearchTerm] = useState('');

    const [formData, setFormData] = useState({
        productName: '',
        price: '',
        description: '',
        image: '',
        stock: ''
    });

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await adminApi.getAllProducts();
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    // Filter products based on search term
    const filteredProducts = products.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.idProduct.toString().includes(searchTerm)
    );

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    // Reset page when search term changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingProduct) {
                await adminApi.updateProduct(editingProduct.idProduct, formData);
                toast.success('Product updated successfully');
            } else {
                await adminApi.createProduct(formData);
                toast.success('Product created successfully');
            }
            setShowModal(false);
            resetForm();
            loadProducts();
        } catch (error) {
            toast.error('Failed to save product');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            productName: product.productName,
            price: product.price,
            description: product.description || '',
            image: product.image || '',
            stock: product.stock
        });
        setShowModal(true);
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete product "${name}"?`)) return;
        try {
            await adminApi.deleteProduct(id);
            toast.success('Product deleted');
            loadProducts();
        } catch (error) {
            toast.error('Failed to delete product');
        }
    };

    const resetForm = () => {
        setFormData({ productName: '', price: '', description: '', image: '', stock: '' });
        setEditingProduct(null);
    };

    if (loading) return <div className="loading">Loading products...</div>;

    return (
        <div className="admin-products">
            <div className="page-header">
                <div className="header-left">
                    <h1><Package className="icon-header" /> Product Management</h1>
                    <input
                        type="text"
                        placeholder="Search by name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                </div>
                <div className="header-right">
                    <button className="btn-add-product" onClick={() => { setShowModal(true); resetForm(); }}>
                        <Plus size={18} /> Add New Product
                    </button>
                </div>
            </div>

            <div className="products-grid">
                {currentProducts.map(product => (
                    <div key={product.idProduct} className="product-card">
                        {product.image ? (
                            <img
                                src={`/images/products/${product.image}`}
                                alt={product.productName}
                                className="product-image"
                                onError={(e) => e.target.src = '/images/products/placeholder.jpg'}
                            />
                        ) : (
                            <div className="no-image">No Image</div>
                        )}
                        <div className="product-info">
                            <h3>{product.productName}</h3>
                            <p className="product-price">${parseFloat(product.price).toFixed(2)}</p>
                            <p className="product-stock">Stock: {product.stock}</p>
                            <div className="product-actions">
                                <button onClick={() => handleEdit(product)} className="btn-edit">
                                    <Edit size={16} /> Edit
                                </button>
                                <button onClick={() => handleDelete(product.idProduct, product.productName)} className="btn-delete">
                                    <Trash2 size={16} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredProducts.length > 0 ? (
                <Pagination
                    totalItems={filteredProducts.length}
                    itemsPerPage={itemsPerPage}
                    currentPage={currentPage}
                    onPageChange={paginate}
                />
            ) : (
                <div className="no-results">No products found</div>
            )}

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                placeholder="Product Name"
                                value={formData.productName}
                                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                step="0.01"
                                placeholder="Price"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Stock"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                required
                            />
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        setFormData({ ...formData, image: e.target.files[0].name });
                                    }
                                }}
                            />
                            {formData.image && <p className="image-preview-text">Selected: {formData.image}</p>}
                            <textarea
                                placeholder="Description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows="4"
                            />
                            <div className="modal-buttons">
                                <button type="submit" className="btn-save">
                                    <Save size={18} /> Save
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                                    <X size={18} /> Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminProducts;
