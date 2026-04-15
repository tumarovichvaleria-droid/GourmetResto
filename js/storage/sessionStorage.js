// js/storage/sessionStorage.js

const safeParse = (value) => {
    try { return JSON.parse(value); }
    catch { return null; }
};

export const setSessionItem = (key, value) => {
    sessionStorage.setItem(key, JSON.stringify(value));
};

export const getSessionItem = (key) => {
    const raw = sessionStorage.getItem(key);
    return raw ? safeParse(raw) : null;
};

export const removeSessionItem = (key) => {
    sessionStorage.removeItem(key);
};
