import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, Mousewheel } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import './ProductCarousel.css';

const ProductCarousel = ({ products }) => {
    const { addToCart } = useCart();

    const handleAddToCart = (e, product) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, 1);
    };

    if (!products || products.length === 0) {
        return <div className="no-products">No products available</div>;
    }

    return (
        <div className="product-carousel-container">
            <h2 className="carousel-title">Featured Products</h2>

            <Swiper
                modules={[Navigation, Pagination, Autoplay, Mousewheel]}
                spaceBetween={30}
                slidesPerView={1}
                navigation={true}
                pagination={{
                    clickable: true,
                    dynamicBullets: true,
                }}
                autoplay={{
                    delay: 4000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                }}
                loop={true}
                grabCursor={true}
                simulateTouch={true}
                touchRatio={1}
                mousewheel={{
                    forceToAxis: true,
                    sensitivity: 1,
                    releaseOnEdges: true,
                    thresholdDelta: 40,
                    thresholdTime: 500,
                }}
                breakpoints={{
                    640: {
                        slidesPerView: 2,
                        spaceBetween: 20,
                    },
                    768: {
                        slidesPerView: 3,
                        spaceBetween: 25,
                    },
                    1024: {
                        slidesPerView: 4,
                        spaceBetween: 30,
                    },
                }}
                className="product-swiper"
            >
                {products.map((product) => (
                    <SwiperSlide key={product.idProduct}>
                        <Link
                            to={`/product/${product.idProduct}`}
                            className="carousel-product-card"
                        >
                            <div className="carousel-product-image">
                                <img
                                    src={product.image ? `/images/products/${product.image}` : `https://picsum.photos/seed/${product.idProduct}/300/200`}
                                    alt={product.productName}
                                    onError={(e) => {
                                        e.target.src = `https://picsum.photos/seed/${product.idProduct}/300/200`;
                                    }}
                                />
                            </div>
                            <div className="carousel-product-info">
                                <h3>{product.productName}</h3>
                                <p className="carousel-product-price">${product.price}</p>
                            </div>
                            <button
                                onClick={(e) => handleAddToCart(e, product)}
                                className="carousel-add-btn"
                            >
                                Add to Cart
                            </button>
                        </Link>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default ProductCarousel;
