// js/storage/localStorage.js

const safeParse = (value) => {
    try { return JSON.parse(value); }
    catch { return null; }
};

export const setLocalItem = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

export const getLocalItem = (key) => {
    const raw = localStorage.getItem(key);
    return raw ? safeParse(raw) : null;
};

export const removeLocalItem = (key) => {
    localStorage.removeItem(key);
};
