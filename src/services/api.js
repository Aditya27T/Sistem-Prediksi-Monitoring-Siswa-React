import axios from 'axios';

// 1. Setup Axios Global
const API = axios.create({
    baseURL: 'http://localhost:8000/api/v1',
    headers: {
        'Content-Type': 'application/json', // Default untuk endpoint lain (JSON)
    },
});

// 2. Interceptor (Penyisip Token Otomatis)
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// === AUTH SERVICES (PERBAIKAN DI SINI) ===
export const loginUser = async (username, password) => {
    // FastAPI OAuth2PasswordRequestForm mewajibkan format x-www-form-urlencoded
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    // Kita override header khusus request ini
    const response = await API.post('/auth/token', params, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    });
    
    return response.data; // Berisi access_token
};

// === STUDENT SERVICES ===
export const getDashboardStats = async () => API.get('/students/dashboard').then(res => res.data);
export const getStudents = async () => API.get('/students/').then(res => res.data);
export const getStudentDetail = async (id) => API.get(`/students/${id}`).then(res => res.data);
export const updateStudent = async (id, data) => API.put(`/students/${id}`, data).then(res => res.data);
export const deleteStudent = async (id) => API.delete(`/students/${id}`).then(res => res.data);

// === PREDICTION SERVICE ===
export const predictStudent = async (data) => API.post('/predict/', data).then(res => res.data);

export default API;