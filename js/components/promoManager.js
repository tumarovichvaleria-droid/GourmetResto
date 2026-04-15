import { StorageService } from '../utils/localStorage2.js';

export function initPromoManager() {
   
    const promoStorage = new StorageService('promoList');

   
    const list = document.getElementById('promoList');
    const addBtn = document.querySelector('.promo-add-btn');
    const template = document.getElementById('promoItemTemplate');
    const modalTemplate = document.getElementById('promoModalTemplate');

   
    if (!list || !addBtn || !template || !modalTemplate) return;

  
    let promos = promoStorage.getAll();
    let editingId = null;

   
    const openModal = (title, text = '') => {
        const modalNode = modalTemplate.content.cloneNode(true);
        const modal = modalNode.querySelector('.promo-modal');

        const modalTitle = modal.querySelector('.promo-modal__title');
        const input = modal.querySelector('.promo-modal__input');
        const saveBtn = modal.querySelector('.promo-modal__save');
        const cancelBtn = modal.querySelector('.promo-modal__cancel');

        modalTitle.textContent = title;
        input.value = text;

        document.body.appendChild(modal);

        cancelBtn.onclick = () => modal.remove();

        saveBtn.onclick = () => {
            const value = input.value.trim();
            if (!value) return;

            if (editingId) {
               
                const item = promos.find(p => p.id === editingId);
                if (item) item.text = value;
                editingId = null;
            } else {
               
                promos.push({
                    id: Date.now(),
                    text: value
                });
            }

            promoStorage.saveAll(promos);
            render();
            modal.remove();
        };
    };

  

    const createPromoElement = (item) => {
        const node = template.content.cloneNode(true);
        const root = node.querySelector('.promo');

        const text = root.querySelector('.promo__text');
        const editBtn = root.querySelector('.promo__edit');
        const deleteBtn = root.querySelector('.promo__delete');

        text.textContent = item.text;

        editBtn.onclick = () => {
            editingId = item.id;
            openModal('Редактировать акцию', item.text);
        };

        deleteBtn.onclick = () => {
            promos = promos.filter(p => p.id !== item.id);
            promoStorage.saveAll(promos);
            render();
        };

        return node;
    };

  
    const render = () => {
        list.innerHTML = '';
        promos.forEach(item => list.appendChild(createPromoElement(item)));
    };

 
    addBtn.onclick = () => {
        editingId = null;
        openModal('Добавить акцию');
    };

   
    render();
}
