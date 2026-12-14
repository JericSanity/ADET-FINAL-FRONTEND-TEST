
import axiosClient from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const axios = axiosClient.create({
    baseURL: `${process.env.EXPO_PUBLIC_API_URL}/api`,
    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

axios.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('auth_token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default axios;
