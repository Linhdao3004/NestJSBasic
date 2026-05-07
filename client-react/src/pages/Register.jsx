import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './Auth.css';
import validator from 'validator';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();
    const [errorMessage, setErrorMessage] = useState("");

    const [errors, setErrors] = useState({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        password: ''
    });

    const validateUsername = (value) => {
        if (value.length < 3 || value.length > 20) {
            return 'Username must be between 3 and 20 characters';
        }
        if (!/^[a-zA-Z0-9_]+$/.test(value)) {
            return 'Username must contain only letters, numbers, and underscores';
        }
        return '';
    };

    const validateEmail = (value) => {
        if (!validator.isEmail(value)) {
            return 'Email is invalid';
        }
        return '';
    };

    const validateName = (value, fieldName) => {
        if (value.length < 2 || value.length > 50) {
            return `${fieldName} must be between 2 and 50 characters`;
        }
        if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(value)) {
            return `${fieldName} must contain only letters`;
        }
        return '';
    };

    const validatePassword = (value) => {
        if (validator.isStrongPassword(value, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 1,
        })) {
            return 'Strong password 💪';
        } else {
            return 'Password must be at least 8 characters long, including uppercase, lowercase, numbers, and special characters';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate all fields
        const newErrors = {
            username: validateUsername(username),
            email: validateEmail(email),
            firstName: validateName(firstName, 'First Name'),
            lastName: validateName(lastName, 'Last Name'),
            password: validatePassword(password)
        };

        setErrors(newErrors);

        // Check if there are any errors
        const hasErrors = Object.values(newErrors).some(error => error && !error.includes('💪'));
        if (hasErrors) {
            toast.error('Check your information please!');
            return;
        }

        try {
            await register(username, password, email, firstName, lastName);
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            toast.error('Registration failed. Username might be taken.');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Register</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onBlur={(e) => setErrors({ ...errors, username: validateUsername(e.target.value) })}
                            required
                        />
                        {errors.username && <p className="error-message">{errors.username}</p>}
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={(e) => setErrors({ ...errors, email: validateEmail(e.target.value) })}
                            required
                        />
                        {errors.email && <p className="error-message">{errors.email}</p>}
                    </div>
                    <div className="form-group">
                        <label>First Name</label>
                        <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            onBlur={(e) => setErrors({ ...errors, firstName: validateName(e.target.value, 'First Name') })}
                            required
                        />
                        {errors.firstName && <p className="error-message">{errors.firstName}</p>}
                    </div>
                    <div className="form-group">
                        <label>Last Name</label>
                        <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            onBlur={(e) => setErrors({ ...errors, lastName: validateName(e.target.value, 'Last Name') })}
                            required
                        />
                        {errors.lastName && <p className="error-message">{errors.lastName}</p>}
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => {
                                setPassword(e.target.value);
                                setErrors({ ...errors, password: validatePassword(e.target.value) });
                            }}
                            required
                        />
                        {errors.password && (
                            <p className={errors.password.includes('💪') ? 'success-message' : 'error-message'}>
                                {errors.password}
                            </p>
                        )}
                    </div>
                    <button type="submit" className="auth-btn">Register</button>
                </form>
            </div>
        </div>
    );
};

export default Register;
