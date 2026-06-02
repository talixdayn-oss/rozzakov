document.addEventListener('DOMContentLoaded', () => {
    // Логика фильтрации карточек (оставляем старую)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const eventCards = document.querySelectorAll('.event-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            const filterValue = button.getAttribute('data-filter');

            eventCards.forEach(card => {
                if (filterValue === 'all' || card.getAttribute('data-category') === filterValue) {
                    card.style.display = 'flex';
                    card.style.opacity = '1';
                } else {
                    card.style.display = 'none';
                    card.style.opacity = '0';
                }
            });
        });
    });

    // Новая логика для модального окна регистрации
    const modal = document.getElementById('registerModal');
    const closeModalBtn = document.getElementById('closeModal');
    const modalForm = document.getElementById('modalForm');
    const modalEventTitle = document.getElementById('modalEventTitle');
    const registerButtons = document.querySelectorAll('.btn-register');

    // Открытие окна при клике на "Регистрация" / "Купить билет"
    registerButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Находим заголовок именно той карточки, на которую кликнули
            const card = e.target.closest('.event-card');
            const eventTitle = card.querySelector('.event-title').textContent;
            
            // Вставляем название события в окно и показываем его
            modalEventTitle.textContent = `Событие: ${eventTitle}`;
            modal.classList.add('active');
        });
    });

    // Закрытие окна по крестику
    closeModalBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    // Закрытие окна при клике на темную область вокруг окна
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    // Реальный перехват ввода данных при отправке
    modalForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Запрещаем странице перезагружаться

        // Забираем то, что ввёл пользователь
        const name = document.getElementById('userName').value;
        const email = document.getElementById('userEmail').value;
        const eventName = modalEventTitle.textContent;

        // Показываем красивый алерт с его же данными
        alert(`Успешно!\n\n${name}, вы зарегистрированы на "${eventName}".\nБилет отправлен на почту: ${email}`);

        // Очищаем форму и закрываем окно
        modalForm.reset();
        modal.classList.remove('active');
    });
});