import { createContext, useState, useEffect, useContext } from 'react';
import { toast } from 'react-toastify';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        // Load cart from localStorage on initialization
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const addToCart = (product, quantity = 1) => {
        if (product.stock <= 0) {
            toast.error(`Sản phẩm ${product.productName} đã hết hàng`);
            return;
        }

        const existingItem = cartItems.find(item => item.product.idProduct === product.idProduct);

        if (existingItem) {
            const newQuantity = existingItem.quantity + quantity;
            if (newQuantity > product.stock) {
                toast.error(`Sản phẩm ${product.productName} chỉ còn ${product.stock} sản phẩm trong kho`);
                return;
            }
            // Update quantity if item already exists
            setCartItems(prevItems =>
                prevItems.map(item =>
                    item.product.idProduct === product.idProduct
                        ? { ...item, quantity: newQuantity }
                        : item
                )
            );
            toast.success(`Product ${product.productName} updated in cart`);
        } else {
            if (quantity > product.stock) {
                toast.error(`Product ${product.productName} only has ${product.stock} left!`);
                return;
            }
            // Add new item
            setCartItems(prevItems => [...prevItems, { product, quantity }]);
            toast.success(`Product ${product.productName} added to cart`);
        }
    };

    const removeFromCart = (productId) => {
        const item = cartItems.find(item => item.product.idProduct === productId);

        setCartItems(prevItems => {
            return prevItems.filter(item => item.product.idProduct !== productId);
        });

        // Show toast after state update
        if (item) {
            toast.info(`Product ${item.product.productName} removed from cart`);
        }
    };

    const updateQuantity = (productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        const item = cartItems.find(item => item.product.idProduct === productId);
        if (item && quantity > item.product.stock) {
            toast.error(`Product ${item.product.productName} only has ${item.product.stock} left!`);
            return;
        }

        setCartItems(prevItems =>
            prevItems.map(item =>
                item.product.idProduct === productId
                    ? { ...item, quantity }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
        toast.info('Cart cleared');
    };

    const getCartTotal = () => {
        return cartItems.reduce((total, item) => {
            return total + (item.product.price * item.quantity);
        }, 0);
    };

    const getCartItemCount = () => {
        return cartItems.reduce((count, item) => count + item.quantity, 0);
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            getCartTotal,
            getCartItemCount
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
