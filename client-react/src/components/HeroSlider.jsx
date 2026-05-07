import { Link } from 'react-router-dom';
import { sliderConfig } from '../config/siteConfig';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, Mousewheel } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import './HeroSlider.css';

const HeroSlider = () => {
    return (
        <div className="hero-slider">
            <Swiper
                modules={[Autoplay, Pagination, Navigation, Mousewheel]}
                spaceBetween={0}
                slidesPerView={1}
                autoplay={{
                    delay: 3000000,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                }}
                pagination={{
                    clickable: true,
                    dynamicBullets: false,
                }}
                navigation={true}
                loop={true}
                speed={1000}
                grabCursor={true}
                simulateTouch={true}
                touchRatio={1}
                touchAngle={45}
                mousewheel={{
                    forceToAxis: true,
                    sensitivity: 1,
                    releaseOnEdges: true,
                    thresholdDelta: 50,
                    thresholdTime: 500,
                }}
                className="hero-swiper"
            >
                {sliderConfig.map((slide) => (
                    <SwiperSlide key={slide.id}>
                        <div
                            className="slide"
                            style={{
                                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), url(${slide.image})`
                            }}
                        >
                            <div className="slide-content">
                                <h1 className="slide-title">{slide.title}</h1>
                                <p className="slide-subtitle">{slide.subtitle}</p>
                                <Link to={slide.buttonLink} className="slide-button">
                                    {slide.buttonText}
                                </Link>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
};

export default HeroSlider;
