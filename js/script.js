// js/script.js
import { initGallery } from './components/gallery.js';
import { initMenuCategories } from './components/menuCategories.js';
import { initChefCarousel } from './components/chefCarousel.js';
import { initBurgerMenu } from './components/burgerMenu.js';
import { initReviewsSlider } from './components/reviewsSlider.js';
import { initPromoManager } from './components/promoManager.js';

import { validateReservationForm } from './utils/validation.js';
import { showNotification } from './utils/notifications.js';
import { getFormData, resetForm, smoothScrollTo } from './utils/helpers.js';

import { fetchRestaurantMenu, sendReservationToServer } from './api/apiService.js';
import { parseYelpMenu } from './utils/dataParser.js';
import { setLocalItem, getLocalItem } from './storage/localStorage.js';

const MENU_CACHE_KEY = 'restaurant_menu_cache';
const PENDING_RESERVATIONS_KEY = 'pending_reservations';

// ---------- МЕНЮ ----------

const renderMenu = (menuItems) => {
    const container = document.querySelector('.menu-list');
    if (!container) return;

    container.innerHTML = '';

    menuItems.forEach(item => {
        const li = document.createElement('li');
        li.classList.add('menu-item');
        li.innerHTML = `
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <span>${item.price}</span>
        `;
        container.appendChild(li);
    });
};

const loadMenuFromCache = () => {
    const cached = getLocalItem(MENU_CACHE_KEY);
    if (!cached) return null;

    const expired = Date.now() - cached.timestamp > cached.ttl;
    return expired ? null : cached.data;
};

const saveMenuToCache = (menu, ttl) => {
    setLocalItem(MENU_CACHE_KEY, {
        data: menu,
        timestamp: Date.now(),
        ttl
    });
};

const initRemoteMenu = async () => {
    const cached = loadMenuFromCache();
    if (cached) renderMenu(cached);

    if (!navigator.onLine) {
        if (!cached) showNotification('Вы оффлайн. Меню недоступно.', 'error');
        else showNotification('Вы оффлайн. Показано кэшированное меню.', 'info');
        return;
    }

    try {
        const yelpData = await fetchRestaurantMenu();
        const menu = parseYelpMenu(yelpData);

        renderMenu(menu);
        saveMenuToCache(menu, 1000 * 60 * 30);
    } catch {
        showNotification('Ошибка загрузки меню.', 'error');
    }
};

// ---------- БРОНИРОВАНИЕ ----------

const getPendingReservations = () => getLocalItem(PENDING_RESERVATIONS_KEY) || [];
const savePendingReservations = (list) => setLocalItem(PENDING_RESERVATIONS_KEY, list);

const addPendingReservation = (reservation) => {
    const list = getPendingReservations();
    list.push({ ...reservation, createdAt: Date.now() });
    savePendingReservations(list);
};

const syncPendingReservations = async () => {
    const list = getPendingReservations();
    if (!list.length) return;

    for (const r of list) {
        try {
            await sendReservationToServer(r);
            const updated = getPendingReservations().filter(x => x.createdAt !== r.createdAt);
            savePendingReservations(updated);
        } catch {
            break;
        }
    }

    if (!getPendingReservations().length) {
        showNotification('Все бронирования синхронизированы.', 'success');
    }
};

const handleReservationSubmit = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const data = getFormData(form);

    const validation = validateReservationForm(data);
    if (!validation.isValid) {
        showNotification(Object.values(validation.errors).join('\n'), 'error');
        return;
    }

    const reservation = {
        date: data.date,
        time: data.time,
        guests: data.guests,
        phone: data.phone,
        comment: data.comment || ''
    };

    if (!navigator.onLine) {
        addPendingReservation(reservation);
        showNotification('Вы оффлайн. Бронирование сохранено.', 'info');
        resetForm(form);
        return;
    }

    try {
        await sendReservationToServer(reservation);
        showNotification('Бронирование отправлено!', 'success');
        resetForm(form);
    } catch {
        addPendingReservation(reservation);
        showNotification('Ошибка. Бронирование сохранено оффлайн.', 'error');
    }
};

// ---------- ИНИЦИАЛИЗАЦИЯ ----------

const initComponents = () => {
    initGallery();
    initMenuCategories();
    initChefCarousel();
    initBurgerMenu();
    initReviewsSlider();
    initPromoManager();
    initRemoteMenu();
};

const initEventHandlers = () => {
    const form = document.querySelector('.reservation-form');
    if (form) form.addEventListener('submit', handleReservationSubmit);

    window.addEventListener('online', () => {
        syncPendingReservations();
        initRemoteMenu();
    });
};

document.addEventListener('DOMContentLoaded', () => {
    initComponents();
    initEventHandlers();
    if (navigator.onLine) syncPendingReservations();
});
