document.addEventListener('DOMContentLoaded', () => {

    // 1. БАЗА ДАННЫХ: Все файлы (включая stol.mp4 и blender.mp4) на своих местах
    const designPosts = [
        {
            id: 1,
            author: "@arsaltbek_standup",
            title: "Визуальный тайминг и подача в Stand-Up шоу",
            description: "Разбор того, как фоновое освещение сцены и фокусное расстояние камер удерживают внимание зрителя во время живого монолога.",
            category: "🎤 Сцена & Свет",
            videoUrl: "standup.mp4", 
            comments: [{ author: "@mura_vines", text: "Arsen как всегда разносит зал!" }]
        },
        {
            id: 2,
            author: "@ragazzzone",
            title: "Эстетика кадра и кинематографичная композиция",
            description: "Применение правил симметрии и швейцарской сетки в создании трендовых атмосферных видеороликов.",
            category: "📐 Дизайн кадра",
            videoUrl: "stol.mp4", 
            comments: [{ author: "@altynai_k", text: "Цветокоррекция просто нереальная, как в кино." }]
        },
        {
            id: 3,
            author: "@almaty_motion_pro",
            title: "Aesthetic Urban: Атмосфера ночного города",
            description: "Разбор мобильной съемки в условиях низкой освещенности. Настройки экспозиции и работа с неоновыми вывесками в Алматы.",
            category: "📱 Мобильный монтаж",
            videoUrl: "aesthetic1.mp4", 
            comments: []
        },
        {
            id: 4,
            author: "@shinno_edit6",
            title: "Эффект Morphing и маски в After Effects",
            description: "Пошаговый разбор создания плавного перетекания одного объекта в другой (морфинг) с сохранением графического ритма.",
            category: "🎨 Моушн-дизайн",
            videoUrl: "blender.mp4", 
            comments: [{ author: "@designer_312", text: "Жесткий эдит! Туториал будет?" }]
        }
    ];

    // Принудительный сброс кэша (v4), чтобы браузер мгновенно увидел файлы
    if (!localStorage.getItem('db_design_posts_v4')) {
        localStorage.removeItem('db_design_posts');
        localStorage.removeItem('db_design_posts_v2');
        localStorage.removeItem('db_design_posts_v3');
        localStorage.setItem('db_design_posts_v4', JSON.stringify(designPosts));
    }

    let posts = JSON.parse(localStorage.getItem('db_design_posts_v4')) || designPosts;
    let currentUser = JSON.parse(localStorage.getItem('db_design_user')) || null;

    // DOM-элементы страницы
    const portfolioGrid = document.getElementById('portfolioGrid');
    const authBar = document.getElementById('authBar');
    const postModal = document.getElementById('postModal');
    const authModal = document.getElementById('authModal');
    const uploadModal = document.getElementById('uploadModal');
    const commentForm = document.getElementById('commentForm');
    const lockNotice = document.getElementById('lockNotice');
    const uploadVideoForm = document.getElementById('uploadVideoForm');

    let activePostId = null;

    // 2. КОНТРОЛЬ АВТОРИЗАЦИИ
    function updateAuth() {
        if (currentUser) {
            authBar.innerHTML = `<button class="btn-auth" id="logoutBtn">Выйти (${currentUser})</button>`;
            commentForm.style.display = 'flex';
            lockNotice.style.display = 'none';
            document.getElementById('logoutBtn').addEventListener('click', () => {
                currentUser = null; 
                localStorage.removeItem('db_design_user'); 
                updateAuth();
            });
        } else {
            authBar.innerHTML = `<button class="btn-auth" id="loginBtn">Вход</button>`;
            commentForm.style.display = 'none';
            lockNotice.style.display = 'block';
            document.getElementById('loginBtn').addEventListener('click', () => authModal.classList.add('active'));
        }
    }

    // 3. ОТРИСОВКА КАРТОЧЕК ПОРТФОЛИО
    function renderCards() {
        if (!portfolioGrid) return;
        portfolioGrid.innerHTML = '';
        
        posts.forEach(post => {
            const html = `
                <div class="portfolio-card" data-id="${post.id}">
                    <div class="video-wrapper">
                        <video muted loop playsinline>
                            <source src="${post.videoUrl}" type="video/mp4">
                            <source src="${post.videoUrl.replace('.mp4', '.mov')}" type="video/quicktime">
                            <source src="${post.videoUrl.replace('.mp4', '.webm')}" type="video/webm">
                        </video>
                    </div>
                    <div class="card-details">
                        <span class="badge">${post.category}</span>
                        <h3>${post.title}</h3>
                        <span class="card-author">${post.author}</span>
                    </div>
                </div>
            `;
            portfolioGrid.insertAdjacentHTML('beforeend', html);
        });

        // Воспроизведение видео при наведении мышки
        document.querySelectorAll('.portfolio-card').forEach(card => {
            const v = card.querySelector('video');
            card.addEventListener('mouseenter', () => {
                v.play().catch(() => console.log("Интерактивный запуск"));
            });
            card.addEventListener('mouseleave', () => { 
                v.pause(); 
                v.currentTime = 0; 
            });
        });
    }

    // 4. ПРОСМОТР КЕЙСА В МОДАЛЬНОМ ОКНЕ
    if (portfolioGrid) {
        portfolioGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.portfolio-card');
            if (!card) return;
            
            const id = parseInt(card.getAttribute('data-id'));
            const post = posts.find(p => p.id === id);
            if (!post) return;

            activePostId = id;
            
            const modalVideo = document.getElementById('modalVideo');
            modalVideo.innerHTML = `
                <source src="${post.videoUrl}" type="video/mp4">
                <source src="${post.videoUrl.replace('.mp4', '.mov')}" type="video/quicktime">
                <source src="${post.videoUrl.replace('.mp4', '.webm')}" type="video/webm">
            `;
            modalVideo.load();

            document.getElementById('modalTitle').textContent = post.title;
            document.getElementById('modalAuthor').textContent = `Автор разбора: ${post.author}`;
            document.getElementById('modalDesc').textContent = post.description;
            document.getElementById('modalCategory').textContent = post.category;

            renderComments(post.comments);
            postModal.classList.add('active');
        });
    }

    function renderComments(comments) {
        const list = document.getElementById('commentsList');
        if (!list) return;
        document.getElementById('commentsCount').textContent = comments.length;
        list.innerHTML = '';
        
        if (comments.length === 0) {
            list.innerHTML = '<p style="color:var(--text-muted); font-style:italic;">Отзывов пока нет...</p>';
            return;
        }
        comments.forEach(c => {
            list.insertAdjacentHTML('beforeend', `<div class="comment-item"><strong>${c.author}:</strong> ${c.text}</div>`);
        });
    }

    // 5. ЛОГИКА ДОБАВЛЕНИЯ СВОЕГО КЕЙСА С КОМПЬЮТЕРА
    if (uploadVideoForm) {
        uploadVideoForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const fileInput = document.getElementById('upFile');
            const file = fileInput.files[0];
            if (!file) return;

            const objectUrl = URL.createObjectURL(file);

            let authorName = document.getElementById('upAuthor').value.trim();
            if (!authorName.startsWith('@')) authorName = '@' + authorName;

            const newPost = {
                id: Date.now(),
                author: authorName,
                title: document.getElementById('upTitle').value.trim(),
                description: document.getElementById('upDesc').value.trim(),
                category: document.getElementById('upCategory').value.trim(),
                videoUrl: objectUrl, 
                comments: []
            };

            posts.unshift(newPost); 
            localStorage.setItem('db_design_posts_v4', JSON.stringify(posts));
            
            renderCards();
            uploadModal.classList.remove('active');
            uploadVideoForm.reset();
        });
    }

    // 6. ОТПРАВКА ОТЗЫВОВ К ПРОЕКТАМ
    if (commentForm) {
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!currentUser) return;

            const input = document.getElementById('commentInput');
            const index = posts.findIndex(p => p.id === activePostId);
            
            if (index !== -1) {
                posts[index].comments.push({ author: currentUser, text: input.value.trim() });
                localStorage.setItem('db_design_posts_v4', JSON.stringify(posts));
                renderComments(posts[index].comments);
                input.value = '';
            }
        });
    }

    // 7. ОБРАБОТКА ВХОДА
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        let name = document.getElementById('usernameInput').value.trim();
        if (!name.startsWith('@')) name = '@' + name;
        
        currentUser = name;
        localStorage.setItem('db_design_user', JSON.stringify(currentUser));
        authModal.classList.remove('active');
        document.getElementById('loginForm').reset();
        updateAuth();
    });

    // 8. УПРАВЛЕНИЕ КНОПКАМИ ОТКРЫТИЯ/ЗАКРЫТИЯ ОКОН
    const uploadTriggerBtn = document.getElementById('uploadTriggerBtn');
    if (uploadTriggerBtn) {
        uploadTriggerBtn.addEventListener('click', () => uploadModal.classList.add('active'));
    }
    
    document.getElementById('closeUploadBtn').addEventListener('click', () => uploadModal.classList.remove('active'));
    
    document.getElementById('closeModalBtn').addEventListener('click', () => { 
        postModal.classList.remove('active'); 
        document.getElementById('modalVideo').pause(); 
    });
    
    document.getElementById('closeAuthBtn').addEventListener('click', () => authModal.classList.remove('active'));

    // СТАРТ ПЛАТФОРМЫ
    updateAuth();
    renderCards();
});