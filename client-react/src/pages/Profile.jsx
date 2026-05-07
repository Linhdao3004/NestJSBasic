import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        phone: '',
        address: '',
        birthday: ''
    });

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                phone: user.phone || '',
                address: user.address || '',
                birthday: user.birthday ? new Date(user.birthday).toISOString().split('T')[0] : ''
            });
        }
    }, [user]);

    if (!user) return <div>Please login to view profile.</div>;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await updateUser(user.idUser, formData);
            toast.success('Profile updated successfully');
            setIsEditing(false);
        } catch (error) {
            toast.error('Failed to update profile');
        }
    };

    return (
        <div className="profile-container">
            <h1>User Profile</h1>
            <div className="profile-card">
                <div className="profile-header">
                    <div className="profile-avatar">
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                    <h2>{user.firstName} {user.lastName}</h2>
                </div>

                {isEditing ? (
                    <form onSubmit={handleSubmit} className="profile-form">
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Phone</label>
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Address</label>
                            <input
                                type="text"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Birthday</label>
                            <input
                                type="date"
                                name="birthday"
                                value={formData.birthday}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="read-only-fields">
                            <div className="detail-item">
                                <label>Username:</label>
                                <span>{user.username}</span>
                            </div>
                            <div className="detail-item">
                                <label>Email:</label>
                                <span>{user.email}</span>
                            </div>
                            <div className="detail-item">
                                <label>User ID:</label>
                                <span>{user.idUser}</span>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" onClick={() => setIsEditing(false)} className="cancel-btn">Cancel</button>
                            <button type="submit" className="save-btn">Save Changes</button>
                        </div>
                    </form>
                ) : (
                    <div className="profile-details">
                        <div className="detail-item">
                            <label>Name:</label>
                            <span>{user.firstName} {user.lastName}</span>
                        </div>
                        <div className="detail-item">
                            <label>Username:</label>
                            <span>{user.username}</span>
                        </div>
                        <div className="detail-item">
                            <label>Email:</label>
                            <span>{user.email}</span>
                        </div>
                        <div className="detail-item">
                            <label>Phone:</label>
                            <span>{user.phone}</span>
                        </div>
                        <div className="detail-item">
                            <label>Address:</label>
                            <span>{user.address}</span>
                        </div>
                        <div className="detail-item">
                            <label>Birthday:</label>
                            <span>{user.birthday ? new Date(user.birthday).toLocaleDateString('en-GB') : 'N/A'}</span>
                        </div>
                        {/* <div className="detail-item">
                            <label>User ID:</label>
                            <span>{user.idUser}</span>
                        </div> */}
                        <button onClick={() => setIsEditing(true)} className="edit-btn">Edit Profile</button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
