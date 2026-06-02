document.addEventListener('DOMContentLoaded', () => {
    
    // БАЗА ДАННЫХ ИВЕНТОВ
    const defaultPosts = [
        {
            id: 1,
            title: "Кубок Президента по хоккею в Nomad Arena! Кто идет?",
            content: "Хоккей • 27 МАЙ - 04 ИЮН • Nomad Arena. Сильнейшие клубы сойдутся в борьбе за кубок. Собираем студенческий сектор!",
            category: "🎮 Игры & Спорт",
            author: "@admin_forum",
            time: "27 мая - 04 июня",
            votes: 45,
            comments: [
                { author: "@ice_king", text: "Nomad Arena далеко находится? Как туда доехать с центра?" },
                { author: "@ganibet_student", text: "Туда автобусы ходят, можно скооперироваться и поехать вместе на машинах." },
                { author: "@hockey_girl", text: "Финал будет самым жарким, билеты советую брать заранее!" }
            ]
        },
        {
            id: 2,
            title: "Персональная выставка Халиды Шимовой в Галерее М",
            content: "Выставка • 20 МАЙ - 09 ИЮН • Вход свободный • Галерея М (ЦУМ-2). Потрясающие картины, сочетающие традиции и современность.",
            category: "💡 Флудилка",
            author: "@art_bishkek",
            time: "20 мая - 09 июня",
            votes: 32,
            comments: [
                { author: "@mirlan_art", text: "Шимова шикарно пишет. Был там вчера, всем советую сходить." },
                { author: "@altynai", text: "Классно, что вход свободный, обязательно загляну после пар." }
            ]
        },
        {
            id: 3,
            title: "KIT FORUM 2026 / КИТ ФОРУМ в МУК",
            content: "Форум • 04 ИЮН - 05 ИЮН • Международный Университет Кыргызстана. Главное IT событие для всех программистов.",
            category: "💻 Учеба & IT",
            author: "@it_pro",
            time: "04 - 05 июня",
            votes: 89,
            comments: [
                { author: "@code_monkey", text: "Регистрация обязательна или пускают всех подряд?" },
                { author: "@ganibet_student", text: "Для студентов МУК вход изи, остальным вроде надо было форму на сайте заполнять." }
            ]
        }
    ];

    // Системные переменные баз данных (Загрузка из LocalStorage)
    let posts = JSON.parse(localStorage.getItem('forum_posts_ganibet')) || defaultPosts;
    let users = JSON.parse(localStorage.getItem('forum_users_ganibet')) || [
        { username: "@ganibet_student", password: "123" } // Дефолтный тестовый аккаунт
    ];
    let currentUser = JSON.parse(localStorage.getItem('forum_current_user_ganibet')) || null;

    if (!localStorage.getItem('forum_posts_ganibet')) {
        localStorage.setItem('forum_posts_ganibet', JSON.stringify(posts));
    }
    if (!localStorage.getItem('forum_users_ganibet')) {
        localStorage.setItem('forum_users_ganibet', JSON.stringify(users));
    }

    // DOM Элементы основных блоков
    const postsFeed = document.getElementById('postsFeed');
    const totalThreadsElem = document.getElementById('totalThreads');
    const newPostForm = document.getElementById('newPostForm');
    const authBar = document.getElementById('authBar');
    const formLock = document.getElementById('formLock');
    const commentLock = document.getElementById('commentLock');
    const addCommentForm = document.getElementById('addCommentForm');

    // Модалки
    const authModal = document.getElementById('authModal');
    const postModal = document.getElementById('postModal');
    const closeAuthModal = document.getElementById('closeAuthModal');
    const closePostModalBtn = document.getElementById('closePostModal');

    // Вкладки авторизации
    const tabLoginBtn = document.getElementById('tabLoginBtn');
    const tabRegisterBtn = document.getElementById('tabRegisterBtn');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    let currentOpenPostId = null;

    // --- СИСТЕМА УПРАВЛЕНИЯ СЕССИЕЙ (ПРОФИЛИ) ---
    function updateAuthUI() {
        if (currentUser) {
            // Если юзер вошел
            const firstLetter = currentUser.username.replace('@', '').charAt(0).toUpperCase();
            authBar.innerHTML = `
                <div class="user-profile-info">
                    <div class="user-avatar-circle">${firstLetter}</div>
                    <span>${currentUser.username}</span>
                </div>
                <button class="btn-header-logout" id="logoutBtn">Выйти</button>
            `;
            formLock.style.display = 'none'; // Снимаем замок с создания постов
            commentLock.style.display = 'none'; // Снимаем замок с комментов
            
            document.getElementById('logoutBtn').addEventListener('click', () => {
                currentUser = null;
                localStorage.removeItem('forum_current_user_ganibet');
                updateAuthUI();
            });
        } else {
            // Если зашел как Гость
            authBar.innerHTML = `<button class="btn-header-login" id="loginBtn">Войти / Регистрация</button>`;
            formLock.style.display = 'flex'; // Вешаем замок
            commentLock.style.display = 'block'; // Блокируем комменты
            
            document.getElementById('loginBtn').addEventListener('click', () => openAuthModal());
        }
    }

    function openAuthModal() {
        authModal.classList.add('active');
        switchTab('login');
    }

    function switchTab(type) {
        if (type === 'login') {
            tabLoginBtn.classList.add('active');
            tabRegisterBtn.classList.remove('active');
            loginForm.classList.add('active');
            registerForm.classList.remove('active');
        } else {
            tabRegisterBtn.classList.add('active');
            tabLoginBtn.classList.remove('active');
            registerForm.classList.add('active');
            loginForm.classList.remove('active');
        }
    }

    tabLoginBtn.addEventListener('click', () => switchTab('login'));
    tabRegisterBtn.addEventListener('click', () => switchTab('register'));
    closeAuthModal.addEventListener('click', () => authModal.classList.remove('active'));

    // Ссылки блокировок кликабельны
    document.getElementById('lockAuthLink').addEventListener('click', (e) => { e.preventDefault(); openAuthModal(); });
    document.getElementById('commentAuthLink').addEventListener('click', (e) => { e.preventDefault(); openAuthModal(); });

    // Сабмит формы регистрации
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value;

        if (!username.startsWith('@')) username = '@' + username;

        if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
            alert('Этот никнейм уже занят другим студентом!');
            return;
        }

        if (password.length < 4) {
            alert('Пароль слишком короткий (минимум 4 знака)');
            return;
        }

        const newUser = { username, password };
        users.push(newUser);
        localStorage.setItem('forum_users_ganibet', JSON.stringify(users));

        currentUser = newUser;
        localStorage.setItem('forum_current_user_ganibet', JSON.stringify(currentUser));
        
        authModal.classList.remove('active');
        updateAuthUI();
        registerForm.reset();
        alert(`Регистрация успешна! Добро пожаловать, ${username}`);
    });

    // Сабмит формы входа
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        let username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!username.startsWith('@')) username = '@' + username;

        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

        if (user) {
            currentUser = user;
            localStorage.setItem('forum_current_user_ganibet', JSON.stringify(currentUser));
            authModal.classList.remove('active');
            updateAuthUI();
            loginForm.reset();
        } else {
            alert('Неверный никнейм или пароль!');
        }
    });


    // --- СИСТЕМА ЛЕНТЫ ПОСТОВ ---
    function renderPosts() {
        postsFeed.innerHTML = '';
        totalThreadsElem.textContent = posts.length;

        posts.forEach(post => {
            const html = `
                <div class="forum-post" data-id="${post.id}">
                    <div class="post-votes">
                        <i class="fas fa-chevron-up vote-btn-up"></i>
                        <span class="vote-count">${post.votes}</span>
                        <i class="fas fa-chevron-down vote-btn-down"></i>
                    </div>
                    <div class="post-content">
                        <div class="post-header">
                            <span class="post-badge">${post.category}</span>
                            <span class="post-author">Опубликовал: ${post.author}</span>
                            <span class="post-time">• ${post.time}</span>
                        </div>
                        <h3 class="post-title">${post.title}</h3>
                        <p class="post-text">${post.content.substring(0, 140)}...</p>
                        <div class="post-footer">
                            <span class="comment-link"><i class="far fa-comment-alt"></i> Обсуждение и ответы (${post.comments.length})</span>
                        </div>
                    </div>
                </div>
            `;
            postsFeed.insertAdjacentHTML('beforeend', html);
        });
    }

    newPostForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentUser) return; // Защита

        const title = document.getElementById('postTitle').value;
        const content = document.getElementById('postContent').value;
        const category = document.getElementById('postCategory').value;

        const newPost = {
            id: Date.now(),
            title: title,
            content: content,
            category: category,
            author: currentUser.username, // Сюда встает реальный ник авторизованного юзера!
            time: "только что",
            votes: 1,
            comments: []
        };

        posts.unshift(newPost);
        localStorage.setItem('forum_posts_ganibet', JSON.stringify(posts));
        renderPosts();
        newPostForm.reset();
    });

    postsFeed.addEventListener('click', (e) => {
        const postCard = e.target.closest('.forum-post');
        if (!postCard) return;
        
        const id = parseInt(postCard.getAttribute('data-id'));
        const postIndex = posts.findIndex(p => p.id === id);

        if (e.target.classList.contains('vote-btn-up')) {
            posts[postIndex].votes += 1;
            localStorage.setItem('forum_posts_ganibet', JSON.stringify(posts));
            renderPosts();
            return;
        }
        if (e.target.classList.contains('vote-btn-down')) {
            posts[postIndex].votes -= 1;
            localStorage.setItem('forum_posts_ganibet', JSON.stringify(posts));
            renderPosts();
            return;
        }

        openPostModal(posts[postIndex]);
    });

    // Модалка чтения поста
    const modalTitle = document.getElementById('modalTitle');
    const modalFullText = document.getElementById('modalFullText');
    const modalBadge = document.getElementById('modalBadge');
    const modalAuthor = document.getElementById('modalAuthor');
    const modalCommentsList = document.getElementById('modalCommentsList');
    const modalCommentsCount = document.getElementById('modalCommentsCount');

    function openPostModal(post) {
        currentOpenPostId = post.id;
        modalTitle.textContent = post.title;
        modalFullText.textContent = post.content;
        modalBadge.textContent = post.category;
        modalAuthor.textContent = `Автор: ${post.author}`;
        
        renderComments(post.comments);
        postModal.classList.add('active');
    }

    function renderComments(comments) {
        modalCommentsList.innerHTML = '';
        modalCommentsCount.textContent = comments.length;

        if (comments.length === 0) {
            modalCommentsList.innerHTML = '<p style="color:#aaa; font-style:italic; padding-top:10px;">В этой ветке пока нет ответов. Напишите первый!</p>';
            return;
        }

        comments.forEach(c => {
            modalCommentsList.insertAdjacentHTML('beforeend', `
                <div class="comment-item">
                    <strong>${c.author}:</strong> ${c.text}
                </div>
            `);
        });
    }

    // Добавление комментария
    addCommentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!currentUser) return; // Защита

        const text = document.getElementById('commentText').value;
        const postIndex = posts.findIndex(p => p.id === currentOpenPostId);
        
        if (postIndex !== -1) {
            posts[postIndex].comments.push({ 
                author: currentUser.username, // Автоматический ник текущего пользователя
                text: text 
            });
            localStorage.setItem('forum_posts_ganibet', JSON.stringify(posts));
            renderComments(posts[postIndex].comments);
            renderPosts();
            document.getElementById('commentText').value = '';
        }
    });

    closePostModalBtn.addEventListener('click', () => postModal.classList.remove('active'));
    postModal.addEventListener('click', (e) => { if (e.target === postModal) postModal.classList.remove('active'); });
    authModal.addEventListener('click', (e) => { if (e.target === authModal) authModal.classList.remove('active'); });

    // Старт
    updateAuthUI();
    renderPosts();
});