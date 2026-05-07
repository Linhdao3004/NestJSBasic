import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000',
    withCredentials: true, // để gửi cookie
});

// Flag để tránh gọi refresh nhiều lần
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(prom => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });
    failedQueue = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        console.log('laksfjlkasjdflksdfla:' + error);


        if (error.response && error.response.status === 401 && !originalRequest._retry) {
            // Nếu lỗi 401 đến từ chính request refresh token thì không thử lại nữa để tránh loop
            if (originalRequest.url.includes('/auth/login-refresh')) {
                return Promise.reject(error);
            }

            // Nếu lỗi 401 đến từ /auth/profile (initial check), không cần refresh
            // vì user chưa đăng nhập, không có token để refresh
            if (originalRequest.url.includes('/auth/profile')) {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                // Nếu đang refresh thì queue request này lại
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                })
                    .then(() => {
                        return api(originalRequest);
                    })
                    .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Gọi refresh endpoint để lấy token mới
                await api.post('/auth/login-refresh');

                // Xử lý các request bị queue
                processQueue(null);
                isRefreshing = false;

                // Retry request gốc
                return api(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                isRefreshing = false;

                console.error('Refresh token failed', refreshError);

                // Không redirect cứng ở đây để tránh loop.
                // Để component tự xử lý hoặc AuthContext xử lý.

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;