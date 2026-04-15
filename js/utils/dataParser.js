// js/utils/dataParser.js

export const parseYelpMenu = (yelpData) => {
    if (!yelpData) return [];

    const categories = yelpData.categories || [];
    const price = yelpData.price || '—';

    return categories.map((cat, index) => ({
        id: `${yelpData.id}-${index}`,
        name: cat.title,
        description: `Категория: ${cat.alias}`,
        price,
        category: 'Основное меню'
    }));
};
