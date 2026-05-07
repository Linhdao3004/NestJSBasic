import { Link } from 'react-router-dom';
import { footerConfig } from '../config/siteConfig';
import './Footer.css';

const Footer = () => {
    const { storeName, description, contact, social, copyright } = footerConfig;

    return (
        <footer className="footer">
            <div className="footer-content">
                {/* About Section */}
                <div className="footer-section">
                    <h3>{storeName}</h3>
                    <p>{description}</p>
                </div>

                {/* Contact Section */}
                <div className="footer-section">
                    <h3>Contact Us</h3>
                    <div className="contact-info">
                        <p><span className="icon">📞</span> {contact.phone}</p>
                        <p><span className="icon">✉️</span> {contact.email}</p>
                        <p><span className="icon">📍</span> {contact.address}</p>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="footer-section">
                    <h3>Quick Links</h3>
                    <ul className="footer-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/products">Products</Link></li>
                        <li><Link to="/cart">Cart</Link></li>
                        <li><Link to="/orders">My Orders</Link></li>
                    </ul>
                </div>

                {/* Social Media */}
                <div className="footer-section">
                    <h3>Follow Us</h3>
                    <div className="social-links">
                        <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="social-link facebook">
                            <span className="social-icon">f</span>
                            Facebook
                        </a>
                        <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="social-link instagram">
                            <span className="social-icon">📷</span>
                            Instagram
                        </a>
                        <a href={social.twitter} target="_blank" rel="noopener noreferrer" className="social-link twitter">
                            <span className="social-icon">🐦</span>
                            Twitter
                        </a>
                    </div>
                </div>
            </div>

            {/* Copyright */}
            <div className="footer-bottom">
                <p>{copyright}</p>
            </div>
        </footer>
    );
};

export default Footer;
