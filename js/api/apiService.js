// js/api/apiService.js
import { YELP_CONFIG } from './config.js';

const { BASE_URL, API_KEY, BUSINESS_ID } = YELP_CONFIG;

const defaultHeaders = {
    Authorization: `Bearer ${API_KEY}`,
    'Content-Type': 'application/json'
};

const request = async (endpoint, options = {}) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...defaultHeaders,
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        const text = await response.text().catch(() => '');
        throw new Error(`Yelp API error: ${response.status} ${text}`);
    }

    return response.json();
};

// Информация о ресторане
export const fetchRestaurantInfo = () => {
    return request(`/businesses/${BUSINESS_ID}`);
};

// Отзывы
export const fetchRestaurantReviews = () => {
    return request(`/businesses/${BUSINESS_ID}/reviews`);
};

// "Меню" — на основе категорий ресторана
export const fetchRestaurantMenu = async () => {
    const data = await fetchRestaurantInfo();
    return data;
};

// Отправка бронирования (эмуляция)
export const sendReservationToServer = async (reservation) => {
    return Promise.resolve({ success: true });
};
