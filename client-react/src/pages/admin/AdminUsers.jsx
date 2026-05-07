import { useState, useEffect } from 'react';
import { adminApi } from '../../services/adminApi';
import { toast } from 'react-toastify';
import './AdminUsers.css';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const response = await adminApi.getAllUsers();
            setUsers(response.data);
        } catch (error) {
            toast.error('Failed to load users');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Change role to ${newRole}?`)) return;

        try {
            await adminApi.updateUserRole(userId, newRole);
            toast.success(`Role updated to ${newRole}`);
            loadUsers();
        } catch (error) {
            toast.error('Failed to update role');
            console.error(error);
        }
    };

    const handleDelete = async (userId, username, role) => {
        if (!window.confirm(`Delete user "${username}"? This action cannot be undone.`)) return;
        try {
            await adminApi.deleteUser(userId);
            toast.success('User deleted successfully');
            loadUsers();
        } catch (error) {
            toast.error('Failed to delete user');
            console.error(error);
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="loading">Loading users...</div>;
    }

    return (
        <div className="admin-users">
            <div className="page-header">
                <h1>👥 User Management</h1>
                <div className="header-actions">
                    <input
                        type="text"
                        placeholder="Search by username..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="search-input"
                    />
                    <p className="subtitle">Total: {filteredUsers.length} users</p>
                </div>
            </div>

            <div className="users-table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Name</th>
                            <th>Phone</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.idUser}>
                                <td>
                                    <strong>{user.username}</strong>
                                </td>
                                <td>{user.email}</td>
                                <td>{user.firstName} {user.lastName}</td>
                                <td>{user.phone || '-'}</td>
                                <td>
                                    <span className={`role-badge ${user.role}`}>
                                        {user.role === 'admin' ? '👑 Admin' : '👤 User'}
                                    </span>
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            onClick={() => handleRoleChange(user.idUser, user.role)}
                                            className="btn-role"
                                            title={`Change to ${user.role === 'admin' ? 'user' : 'admin'}`}
                                            disabled={user.role === 'admin'}
                                        >
                                            🔄 Toggle Role
                                        </button>
                                        <button
                                            onClick={() => handleDelete(user.idUser, user.username)}
                                            className="btn-delete"
                                            title="Delete user"
                                            disabled={user.role === 'admin'}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
