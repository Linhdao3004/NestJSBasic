import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CustomerRoute = ({ children }) => {
    const { user, isAdmin } = useAuth();

    if (user && isAdmin()) {
        return <Navigate to="/admin" replace />;
    }

    return children;
};

export default CustomerRoute;
