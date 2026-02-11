import axios from 'axios';

const apiSr = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/v1/centre-sr',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

apiSr.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

apiSr.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Optional: Handle logout or refresh
            // localStorage.removeItem('token');
            // window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiSr;
