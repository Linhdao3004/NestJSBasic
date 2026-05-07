import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import './Auth.css';
import { useAuth } from '../context/AuthContext';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Send Code, 2: Reset Password
    const [username, setUsername] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const navigate = useNavigate();
    const { sendCode, resetPassword } = useAuth();


    const handleSendCode = async (e) => {
        e.preventDefault();
        try {
            // Backend expects { username } in body, but the endpoint is GET /auth/send-code
            // We pass data in the config object for axios GET requests
            await sendCode(username);
            toast.success('Code sent to your email!');
            setStep(2);
        } catch (error) {
            console.error(error);
            toast.error('Failed to send code. Check username.');
        }
    };
    console.log(handleSendCode);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match!');
            return;
        }
        try {
            await resetPassword(username, code, newPassword, confirmPassword);
            toast.success('Password reset successful! Please login.');
            navigate('/login');
        } catch (error) {
            console.error(error);
            toast.error('Failed to reset password. Check code.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Forgot Password</h2>
                {step === 1 ? (
                    <form onSubmit={handleSendCode}>
                        <div className="form-group">
                            <label>Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                placeholder="Enter your username"
                            />
                        </div>
                        <button type="submit" className="auth-btn">Send Code</button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>
                        <div className="form-group">
                            <label>Confirmation Code</label>
                            <input
                                type="number"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                required
                                placeholder="Check your email for code"
                            />
                        </div>
                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="auth-btn">Reset Password</button>
                    </form>
                )}
                <div className="auth-links">
                    <Link to="/login">Back to Login</Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
