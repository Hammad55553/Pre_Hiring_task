import axios from 'axios';
import auth from '@react-native-firebase/auth';
import { io } from 'socket.io-client';

// Replace with your machine's IP address if running on device/emulator
// For Android Emulator, 10.0.2.2 usually maps to localhost
// For iOS Simulator, localhost works
// For Physical Device, use your computer's LAN IP (e.g. 192.168.1.5)
// const BASE_URL = 'http://localhost:3000/api';
const BASE_URL = 'http://10.0.2.2:3000/api';
const SOCKET_URL = 'http://10.0.2.2:3000'; // Android Simulator Localhost

/* -------------------------------------------------------------------------- */
/*                                Socket Setup                                */
/* -------------------------------------------------------------------------- */
export const socket = io(SOCKET_URL, {
    autoConnect: false,
});

/* -------------------------------------------------------------------------- */
/*                                Axios Client                                */
/* -------------------------------------------------------------------------- */
export const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/* -------------------------------------------------------------------------- */
/*                            Request Interceptor                             */
/* -------------------------------------------------------------------------- */
api.interceptors.request.use(
    async (config) => {
        const user = auth().currentUser;
        if (user) {
            const token = await user.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            // No user logged in
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

/* -------------------------------------------------------------------------- */
/*                            Response Interceptor                            */
/* -------------------------------------------------------------------------- */
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response) {
            // Server responded with a status other than 2xx
            // console.error(`[API ERROR] ${error.response.status}`, error.response.data);
        } else {
            // Network error or client-side issue
        }
        return Promise.reject(error);
    }
);
