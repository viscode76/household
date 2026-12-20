

import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || 'https://household-server-tau.vercel.app/api',
    withCredentials: true
})

export default api