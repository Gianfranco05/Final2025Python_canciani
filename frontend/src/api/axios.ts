import axios from 'axios';

// Vite carga automáticamente las variables del archivo .env aquí:
const API_URL = import.meta.env.VITE_API_URL || 'https://final2025python-canciani-1.onrender.com';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
