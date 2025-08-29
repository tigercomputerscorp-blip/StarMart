document.addEventListener('DOMContentLoaded', () => {
    const welcomeScreen = document.getElementById('welcome-screen');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const startButton = document.getElementById('start-button');
    const mainContent = document.getElementById('main-content');
    const rulesPage = document.getElementById('rules-page');
    const rulesButton = document.getElementById('rules-button');
    const backToWelcomeButton = document.getElementById('back-to-welcome-button');

    const mainMenu = document.getElementById('main-menu');
    const mobileNav = document.getElementById('mobile-nav');

    const sellButton = document.getElementById('sell-button');
    const buyButton = document.getElementById('buy-button');
    const myListingsButton = document.getElementById('my-listings-button');
    const profileButton = document.getElementById('profile-button');
    const adminPanelButton = document.getElementById('admin-panel-button');

    const mobileSellButton = document.getElementById('mobile-sell-button');
    const mobileBuyButton = document.getElementById('mobile-buy-button');
    const mobileMyListingsButton = document.getElementById('mobile-my-listings-button');
    const mobileProfileButton = document.getElementById('mobile-profile-button');

    const allTabs = document.querySelectorAll('.tab-content');
    const sellTab = document.getElementById('sell-tab');
    const buyTab = document.getElementById('buy-tab');
    const myListingsTab = document.getElementById('my-listings-tab');
    const profileTab = document.getElementById('profile-tab');
    const adminPanelTab = document.getElementById('admin-panel-tab');
    const listingsContainer = document.getElementById('listings-container');
    const myListingsContainer = document.getElementById('my-listings-container');
    const profileInfoContainer = document.getElementById('profile-info-container');
    const myReviewsList = document.getElementById('my-reviews-list');
    const listingModal = document.getElementById('listing-modal');
    const modalDetails = document.getElementById('modal-details');
    const listingForm = document.getElementById('listing-form');
    const userProfileModal = document.getElementById('user-profile-modal');
    const userProfileInfoContainer = document.getElementById('user-profile-info-container');
    const userProfileListingsContainer = document.getElementById('user-profile-listings-container');
    const userProfileReviewsContainer = document.getElementById('user-profile-reviews-container');
    const userReviewFormContainer = document.getElementById('user-review-form-container');
    const userProfileModalCloseButton = document.getElementById('user-profile-modal-close-button');
    const adminListingsButton = document.getElementById('admin-listings-button');
    const adminReviewsButton = document.getElementById('admin-reviews-button');
    const adminUsersButton = document.getElementById('admin-users-button');
    const adminContentContainer = document.getElementById('admin-content-container');
    const adminUserModal = document.getElementById('admin-user-modal');
    const adminUserInfo = document.getElementById('admin-user-info');
    const banForm = document.getElementById('ban-form');
    const banDurationInput = document.getElementById('ban-duration');
    const banReasonSelect = document.getElementById('ban-reason');
    const adminUserModalCloseButton = document.getElementById('admin-user-modal-close-button');
    const listingModalCloseButton = document.querySelector('#listing-modal .modal-close');

    let currentUser = null;
    let allListings = [];
    let allReviews = [];
    const ADMIN_USERNAME = 'bronechixu';
    const ADMIN_PASSWORD = 'fomvan123F';

    const forbiddenWords = [];

    function loadData() {
        const storedListings = localStorage.getItem('allListings');
        if (storedListings) {
            allListings = JSON.parse(storedListings);
        }
        const storedReviews = localStorage.getItem('allReviews');
        if (storedReviews) {
            allReviews = JSON.parse(storedReviews);
        }
    }

    function saveData() {
        localStorage.setItem('allListings', JSON.stringify(allListings));
        localStorage.setItem('allReviews', JSON.stringify(allReviews));
    }

    function isProfane(text) {
        if (!forbiddenWords || forbiddenWords.length === 0) {
            return false;
        }
        const lowerText = text.toLowerCase();
        return forbiddenWords.some(word => lowerText.includes(word.toLowerCase()));
    }

    function showPage(pageToShow) {
        welcomeScreen.style.display = 'none';
        rulesPage.style.display = 'none';
        mainContent.style.display = 'none';
        mobileNav.style.display = 'none';

        if (pageToShow === 'welcome') {
            welcomeScreen.style.display = 'flex';
        } else if (pageToShow === 'rules') {
            rulesPage.style.display = 'block';
        } else if (pageToShow === 'main') {
            mainContent.style.display = 'block';
            adjustUIForScreenWidth();
        }
    }

    function showBlockedMessage(reason, remainingTime) {
        let message = '';
        if (remainingTime && remainingTime !== Number.MAX_SAFE_INTEGER) {
            const hours = Math.floor(remainingTime / (1000 * 60 * 60));
            const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((remainingTime % (1000 * 60)) / 1000);
            message = `Ваш аккаунт был заблокирован по причине: **${reason}**. Осталось: ${hours} ч ${minutes} мин ${seconds} с.`;
        } else {
            message = `Ваш аккаунт был заблокирован по причине: **${reason}**. Блокировка постоянная.`;
        }

        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.innerHTML = `
            <h2>Аккаунт заблокирован</h2>
            <p>${message}</p>
            <button class="menu-button" onclick="window.location.reload();">Закрыть</button>
        `;

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        modal.style.display = 'flex';
    }

    startButton.addEventListener('click', () => {
        const username = usernameInput.value.trim().toLowerCase();
        const password = passwordInput.value.trim();

        if (!username) {
            alert('Пожалуйста, введите ваше имя пользователя.');
            return;
        }

        const blockedInfo = localStorage.getItem(`blockedUntil_${username}`);
        if (blockedInfo) {
            const parsedBlockedInfo = JSON.parse(blockedInfo);
            const banUntil = parsedBlockedInfo.until;
            const banReason = parsedBlockedInfo.reason || 'Неизвестная причина';
            const currentTime = new Date().getTime();

            if (banUntil === Number.MAX_SAFE_INTEGER) {
                showBlockedMessage(banReason);
                return;
            } else if (currentTime < banUntil) {
                const remainingTime = banUntil - currentTime;
                showBlockedMessage(banReason, remainingTime);
                return;
            }
        }

        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
            currentUser = { id: username, first_name: username, isAdmin: true };
            showPage('main');
            showTab(adminPanelTab);
            renderAdminListings();
            return;
        }

        const storedPassword = localStorage.getItem(`password_${username}`);
        if (storedPassword) {
            if (password === storedPassword) {
                currentUser = { id: username, first_name: username, isAdmin: false };
                showPage('main');
                showTab(profileTab);
                renderProfile();
                setActiveButton(profileButton);
            } else {
                alert('Неверный пароль.');
            }
        } else {
            if (!password) {
                alert('Пожалуйста, придумайте пароль для регистрации.');
                return;
            }
            localStorage.setItem(`password_${username}`, password);
            currentUser = { id: username, first_name: username, isAdmin: false };
            alert('Пользователь зарегистрирован!');
            showPage('main');
            showTab(profileTab);
            renderProfile();
            setActiveButton(profileButton);
        }
    });

    rulesButton.addEventListener('click', () => {
        showPage('rules');
    });

    backToWelcomeButton.addEventListener('click', () => {
        showPage('welcome');
    });

    function setActiveButton(activeButton) {
        document.querySelectorAll('.menu-button').forEach(button => {
            button.classList.remove('active');
        });
        document.querySelectorAll('.mobile-nav-button').forEach(button => {
            button.classList.remove('active');
        });

        if (activeButton) {
            activeButton.classList.add('active');

            if (window.innerWidth <= 768) {
                if (activeButton.id === 'mobile-sell-button') setActiveDesktopButton(sellButton);
                if (activeButton.id === 'mobile-buy-button') setActiveDesktopButton(buyButton);
                if (activeButton.id === 'mobile-my-listings-button') setActiveDesktopButton(myListingsButton);
                if (activeButton.id === 'mobile-profile-button') setActiveDesktopButton(profileButton);
            } else {
                if (activeButton.id === 'sell-button') setActiveMobileButton(mobileSellButton);
                if (activeButton.id === 'buy-button') setActiveMobileButton(mobileBuyButton);
                if (activeButton.id === 'my-listings-button') setActiveMobileButton(mobileMyListingsButton);
                if (activeButton.id === 'profile-button') setActiveMobileButton(mobileProfileButton);
            }
        }
    }

    function setActiveDesktopButton(button) {
        document.querySelectorAll('.menu-button').forEach(btn => btn.classList.remove('active'));
        if (button) button.classList.add('active');
    }

    function setActiveMobileButton(button) {
        document.querySelectorAll('.mobile-nav-button').forEach(btn => btn.classList.remove('active'));
        if (button) button.classList.add('active');
    }

    buyButton.addEventListener('click', () => { showTab(buyTab); renderListings(); setActiveButton(buyButton); });
    sellButton.addEventListener('click', () => { showTab(sellTab); setActiveButton(sellButton); });
    myListingsButton.addEventListener('click', () => { showTab(myListingsTab); renderMyListings(); setActiveButton(myListingsButton); });
    profileButton.addEventListener('click', () => { showTab(profileTab); renderProfile(); setActiveButton(profileButton); });
    adminPanelButton.addEventListener('click', () => {
        if (currentUser && currentUser.isAdmin) {
            showTab(adminPanelTab);
            renderAdminListings();
            setActiveButton(adminPanelButton);
        }
    });

    mobileBuyButton.addEventListener('click', () => { showTab(buyTab); renderListings(); setActiveButton(mobileBuyButton); });
    mobileSellButton.addEventListener('click', () => { showTab(sellTab); setActiveButton(mobileSellButton); });
    mobileMyListingsButton.addEventListener('click', () => { showTab(myListingsTab); renderMyListings(); setActiveButton(mobileMyListingsButton); });
    mobileProfileButton.addEventListener('click', () => { showTab(profileTab); renderProfile(); setActiveButton(mobileProfileButton); });

    adminListingsButton.addEventListener('click', renderAdminListings);
    adminReviewsButton.addEventListener('click', renderAdminReviews);
    adminUsersButton.addEventListener('click', renderAdminUsers);

    function showTab(tabToShow) {
        allTabs.forEach(tab => tab.style.display = 'none');
        tabToShow.style.display = 'block';
    }

    function renderProfile() {
        if (!currentUser) {
            profileInfoContainer.innerHTML = '<p>Пожалуйста, войдите в свой аккаунт, чтобы просмотреть профиль.</p>';
            myReviewsList.innerHTML = '';
            return;
        }

        const userListingsCount = allListings.filter(l => l.userId === currentUser.id).length;
        const receivedReviews = allReviews.filter(r => r.recipientId === currentUser.id);

        profileInfoContainer.innerHTML = `
            <h3>Имя пользователя: ${currentUser.first_name}</h3>
            <p><strong>Всего предложений:</strong> ${userListingsCount}</p>
        `;

        renderReviews(receivedReviews, myReviewsList);
    }

    function showUserProfile(userId, username) {
        userProfileInfoContainer.innerHTML = '';
        userProfileListingsContainer.innerHTML = '';
        userProfileReviewsContainer.innerHTML = '';
        userReviewFormContainer.innerHTML = '';

        const userListings = allListings.filter(l => l.userId === userId);
        const userReviews = allReviews.filter(r => r.recipientId === userId);

        userProfileInfoContainer.innerHTML = `<h2>Профиль пользователя: ${username}</h2>`;

        userProfileListingsContainer.innerHTML = `<h3>Предложения пользователя:</h3>`;
        if (userListings.length === 0) {
            userProfileListingsContainer.innerHTML += '<p>У пользователя нет активных предложений.</p>';
        } else {
            userListings.forEach(listing => {
                const listingElement = document.createElement('div');
                listingElement.className = 'listing';
                listingElement.innerHTML = `
                    <p><strong>Количество:</strong> ${listing.quantity}</p>
                    <p><strong>Цена:</strong> ${listing.price} ${listing.currency.toUpperCase()}</p>
                    <p><strong>Описание:</strong> ${listing.description}</p>
                `;
                userProfileListingsContainer.appendChild(listingElement);
            });
        }

        userProfileReviewsContainer.innerHTML = `<h3>Отзывы о пользователе:</h3>`;
        if (userReviews.length === 0) {
            userProfileReviewsContainer.innerHTML += '<p>Отзывов пока нет.</p>';
        } else {
            userReviews.forEach(review => {
                const reviewElement = document.createElement('div');
                reviewElement.className = 'review-item';
                reviewElement.innerHTML = `
                    <p><strong>Отзыв от:</strong> ${review.reviewerUsername}</p>
                    <p>${review.text}</p>
                `;
                userProfileReviewsContainer.appendChild(reviewElement);
            });
        }

        if (currentUser && currentUser.id !== userId) {
            const leaveReviewButton = document.createElement('button');
            leaveReviewButton.className = 'menu-button';
            leaveReviewButton.id = 'leave-review-button';
            leaveReviewButton.textContent = 'Оставить отзыв';
            userReviewFormContainer.appendChild(leaveReviewButton);

            leaveReviewButton.addEventListener('click', () => {
                userReviewFormContainer.innerHTML = `
                    <form id="user-review-form">
                        <div class="form-group">
                            <label for="user-review-text">Ваш отзыв:</label>
                            <textarea id="user-review-text" placeholder="Напишите ваш отзыв..."></textarea>
                        </div>
                        <button type="submit" class="submit-button">Отправить отзыв</button>
                    </form>
                `;
                document.getElementById('user-review-form').addEventListener('submit', (event) => {
                    event.preventDefault();
                    const reviewText = document.getElementById('user-review-text').value.trim();
                    if (reviewText) {
                        if (isProfane(reviewText)) {
                            const blockUntil = new Date().getTime() + (24 * 60 * 60 * 1000);
                            localStorage.setItem(`blockedUntil_${currentUser.id}`, JSON.stringify({ until: blockUntil, reason: 'Некорректное поведение' }));
                            alert('Ваш отзыв содержит нецензурную лексику и не может быть отправлен. Ваш аккаунт заблокирован на 24 часа.');
                            return;
                        }
                        const newReview = {
                            id: Date.now(),
                            userId: currentUser.id,
                            recipientId: userId,
                            reviewerUsername: currentUser.first_name,
                            text: reviewText
                        };
                        allReviews.push(newReview);
                        saveData();
                        alert('Ваш отзыв отправлен!');
                        hideUserProfileModal();
                    } else {
                        alert('Пожалуйста, напишите отзыв.');
                    }
                });
            });
        }

        userProfileModal.style.display = 'flex';
    }

    function renderReviews(reviews, container, showDelete = false) {
        container.innerHTML = '';
        if (reviews.length === 0) {
            container.innerHTML = '<p>Отзывов пока нет.</p>';
            return;
        }
        reviews.forEach(review => {
            const reviewElement = document.createElement('div');
            reviewElement.className = 'review-item';
            reviewElement.innerHTML = `
                <p><strong>Отзыв от:</strong> ${review.reviewerUsername}</p>
                <p>${review.text}</p>
            `;
            if (showDelete) {
                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Удалить';
                deleteButton.className = 'delete-button';
                deleteButton.addEventListener('click', () => {
                    deleteReview(review.id);
                });
                reviewElement.appendChild(deleteButton);
            }
            container.appendChild(reviewElement);
        });
    }

    listingForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const quantity = document.getElementById('quantity').value;
        const price = document.getElementById('price').value;
        const currency = document.getElementById('currency').value;
        const paymentMethod = document.getElementById('payment-method').value;
        const saleMethod = document.getElementById('sale-method').value;
        const description = document.getElementById('description').value;

        if (isProfane(description)) {
            const blockUntil = new Date().getTime() + (24 * 60 * 60 * 1000);
            localStorage.setItem(`blockedUntil_${currentUser.id}`, JSON.stringify({ until: blockUntil, reason: 'Некорректное поведение' }));
            alert('Ваш аккаунт был временно заблокирован на 24 часа за использование нецензурной лексики. Вы не можете публиковать предложения.');
            return;
        }

        if (price && quantity && description) {
            const newListing = {
                id: Date.now(),
                userId: currentUser.id,
                username: currentUser.first_name,
                quantity: quantity,
                price: price,
                currency: currency,
                paymentMethod: paymentMethod,
                saleMethod: saleMethod,
                description: description,
                views: 0
            };

            allListings.push(newListing);
            saveData();
            alert('Предложение опубликовано!');

            document.getElementById('quantity').value = '';
            document.getElementById('price').value = '';
            document.getElementById('description').value = '';

            renderMyListings();
            renderListings();
        } else {
            alert('Пожалуйста, заполните все поля!');
        }
    });

    function renderListings() {
        listingsContainer.innerHTML = '';
        const otherListings = allListings.filter(listing => {
            if (currentUser) {
                return listing.userId !== currentUser.id;
            } else {
                return true;
            }
        });

        if (otherListings.length === 0) {
            listingsContainer.innerHTML = '<p>Предложений пока нет.</p>';
            return;
        }

        otherListings.forEach(listing => {
            const listingElement = document.createElement('div');
            listingElement.className = 'listing';
            listingElement.innerHTML = `
                <p><strong>Продавец:</strong> <span class="username-link" data-user-id="${listing.userId}" data-username="${listing.username}">${listing.username}</span></p>
                <p><strong>Количество:</strong> ${listing.quantity}</p>
                <p><strong>Цена:</strong> ${listing.price} ${listing.currency.toUpperCase()}</p>
                <p><strong>Метод оплаты:</strong> ${listing.paymentMethod}</p>
                <p><strong>Способ продажи:</strong> ${listing.saleMethod}</p>
            `;

            listingElement.addEventListener('click', () => {
                const listingToUpdate = allListings.find(item => item.id === listing.id);
                if (listingToUpdate) {
                    listingToUpdate.views++;
                    saveData();
                }
                showListingDetails(listing);
            });

            const usernameLink = listingElement.querySelector('.username-link');
            if (usernameLink) {
                usernameLink.addEventListener('click', (event) => {
                    event.stopPropagation();
                    const userId = usernameLink.dataset.userId;
                    const username = usernameLink.dataset.username;
                    showUserProfile(userId, username);
                });
            }

            listingsContainer.appendChild(listingElement);
        });
    }

    function renderMyListings() {
        myListingsContainer.innerHTML = '';
        const myListings = allListings.filter(listing => listing.userId === (currentUser ? currentUser.id : 'anonymous_user'));
        if (myListings.length === 0) {
            myListingsContainer.innerHTML = '<p>У вас пока нет активных предложений.</p>';
            return;
        }

        myListings.forEach(listing => {
            const myListingElement = document.createElement('div');
            myListingElement.className = 'my-listing-item';
            myListingElement.innerHTML = `
                <p><strong>Количество:</strong> ${listing.quantity}</p>
                <p><strong>Цена:</strong> ${listing.price} ${listing.currency.toUpperCase()}</p>
                <p><strong>Метод оплаты:</strong> ${listing.paymentMethod}</p>
                <p><strong>Способ продажи:</strong> ${listing.saleMethod}</p>
                <p class="views-count">Просмотры: ${listing.views}</p>
                <button class="delete-button" data-id="${listing.id}">Удалить</button>
            `;

            const deleteButton = myListingElement.querySelector('.delete-button');
            deleteButton.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteListing(listing.id);
            });

            myListingsContainer.appendChild(myListingElement);
        });
    }

    function renderAdminListings() {
        adminContentContainer.innerHTML = '<h3>Все предложения</h3>';
        if (allListings.length === 0) {
            adminContentContainer.innerHTML += '<p>Предложений пока нет.</p>';
            return;
        }

        allListings.forEach(listing => {
            const listingElement = document.createElement('div');
            listingElement.className = 'my-listing-item';
            listingElement.innerHTML = `
                <p><strong>Продавец:</strong> ${listing.username}</p>
                <p><strong>Количество:</strong> ${listing.quantity}</p>
                <p><strong>Цена:</strong> ${listing.price} ${listing.currency.toUpperCase()}</p>
                <button class="delete-button" data-id="${listing.id}">Удалить</button>
            `;
            const deleteButton = listingElement.querySelector('.delete-button');
            deleteButton.addEventListener('click', () => {
                deleteListing(listing.id);
                renderAdminListings();
            });
            adminContentContainer.appendChild(listingElement);
        });
    }

    function renderAdminReviews() {
        adminContentContainer.innerHTML = '<h3>Все отзывы</h3>';
        if (allReviews.length === 0) {
            adminContentContainer.innerHTML += '<p>Отзывов пока нет.</p>';
            return;
        }

        allReviews.forEach(review => {
            const reviewElement = document.createElement('div');
            reviewElement.className = 'review-item';
            reviewElement.innerHTML = `
                <p><strong>Отзыв от:</strong> ${review.reviewerUsername}</p>
                <p><strong>Получатель:</strong> ${allListings.find(l => l.userId === review.recipientId)?.username || review.recipientId}</p>
                <p>${review.text}</p>
                <button class="delete-button" data-id="${review.id}">Удалить</button>
            `;
            const deleteButton = reviewElement.querySelector('.delete-button');
            deleteButton.addEventListener('click', () => {
                deleteReview(review.id);
                renderAdminReviews();
            });
            adminContentContainer.appendChild(reviewElement);
        });
    }

    function renderAdminUsers() {
        adminContentContainer.innerHTML = '<h3>Управление пользователями</h3>';
        const users = [...new Set(allListings.map(l => l.userId).concat(allReviews.map(r => r.userId)))];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith('password_')) {
                const userId = key.replace('password_', '');
                if (!users.includes(userId)) {
                    users.push(userId);
                }
            }
        }

        if (users.length === 0) {
            adminContentContainer.innerHTML += '<p>Пользователей пока нет.</p>';
            return;
        }
        users.forEach(userId => {
            if (userId === ADMIN_USERNAME) return;

            const username = allListings.find(l => l.userId === userId)?.username || userId;

            const blockedInfo = localStorage.getItem(`blockedUntil_${userId}`);
            let banStatus = 'Не заблокирован';
            let banButtonText = 'Заблокировать';
            let banButtonClass = 'ban-button';

            if (blockedInfo) {
                const parsedBlockedInfo = JSON.parse(blockedInfo);
                const banUntil = parsedBlockedInfo.until;
                const banReason = parsedBlockedInfo.reason || 'Неизвестная причина';
                const currentTime = new Date().getTime();

                if (banUntil === Number.MAX_SAFE_INTEGER) {
                    banStatus = `Заблокирован навсегда (Причина: ${banReason})`;
                    banButtonText = 'Разблокировать';
                    banButtonClass = 'unban-button';
                } else if (currentTime < banUntil) {
                    const remainingTime = banUntil - currentTime;
                    const hours = Math.floor(remainingTime / (1000 * 60 * 60));
                    const minutes = Math.floor((remainingTime % (1000 * 60 * 60)) / (1000 * 60));
                    banStatus = `Заблокирован до ${new Date(banUntil).toLocaleString()} (Причина: ${banReason})`;
                    banButtonText = 'Разблокировать';
                    banButtonClass = 'unban-button';
                } else {
                    localStorage.removeItem(`blockedUntil_${userId}`);
                }
            }

            const userElement = document.createElement('div');
            userElement.className = 'review-item';
            userElement.innerHTML = `
                <p><strong>Имя пользователя:</strong> ${username}</p>
                <p><strong>Статус:</strong> ${banStatus}</p>
                <button class="${banButtonClass}" data-user-id="${userId}">${banButtonText}</button>
            `;
            const actionButton = userElement.querySelector(`.${banButtonClass}`);
            actionButton.addEventListener('click', () => {
                if (actionButton.classList.contains('unban-button')) {
                    unbanUser(userId);
                } else {
                    showAdminUserModal(userId, username);
                }
            });
            adminContentContainer.appendChild(userElement);
        });
    }

    function showAdminUserModal(userId, username) {
        adminUserModal.style.display = 'flex';
        adminUserInfo.innerHTML = `<h4>Пользователь: ${username}</h4>`;
        banForm.dataset.userId = userId;

        const banDurationGroup = document.getElementById('ban-duration-group');
        banReasonSelect.addEventListener('change', () => {
            if (banReasonSelect.value === 'custom') {
                banDurationGroup.style.display = 'block';
                banDurationInput.setAttribute('required', 'required');
            } else {
                banDurationGroup.style.display = 'none';
                banDurationInput.removeAttribute('required');
            }
        });

        banReasonSelect.value = '';
        banDurationGroup.style.display = 'none';
        banDurationInput.value = '';
        banDurationInput.removeAttribute('required');
    }

    banForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const userId = banForm.dataset.userId;
        const banReason = banReasonSelect.value;
        let banDurationHours = 0;
        let reasonText = '';

        if (banReason === '') {
            alert('Пожалуйста, выберите причину бана.');
            return;
        }

        switch (banReason) {
            case 'spam':
                banDurationHours = 48;
                reasonText = 'Спам';
                break;
            case 'inappropriate_behavior':
                banDurationHours = 24;
                reasonText = 'Некорректное поведение';
                break;
            case 'fraud':
                banDurationHours = Number.MAX_SAFE_INTEGER;
                reasonText = 'Мошенничество';
                break;
            case 'custom':
                const duration = parseInt(banDurationInput.value, 10);
                if (isNaN(duration) || duration <= 0) {
                    alert('Пожалуйста, введите корректный срок блокировки (в часах).');
                    return;
                }
                banDurationHours = duration;
                reasonText = 'Указана администратором';
                break;
            default:
                alert('Неизвестная причина бана.');
                return;
        }

        const banUntil = (banDurationHours === Number.MAX_SAFE_INTEGER) ? Number.MAX_SAFE_INTEGER : new Date().getTime() + banDurationHours * 60 * 60 * 1000;
        localStorage.setItem(`blockedUntil_${userId}`, JSON.stringify({ until: banUntil, reason: reasonText }));
        alert(`Пользователь ${userId} заблокирован на ${banDurationHours === Number.MAX_SAFE_INTEGER ? 'постоянно' : banDurationHours + ' час(а/ов)'}. Причина: ${reasonText}`);
        banDurationInput.value = '';
        hideAdminUserModal();
        renderAdminUsers();
    });

    function unbanUser(userId) {
        localStorage.removeItem(`blockedUntil_${userId}`);
        alert(`Пользователь ${userId} разблокирован.`);
        renderAdminUsers();
    }

    function deleteListing(id) {
        allListings = allListings.filter(listing => listing.id !== id);
        saveData();
        alert('Предложение удалено!');
        renderMyListings();
        renderListings();
    }

    function deleteReview(id) {
        allReviews = allReviews.filter(review => review.id !== id);
        saveData();
        alert('Отзыв удален!');
        renderReviews(allReviews, myReviewsList, true);
    }

    function showListingDetails(listing) {
        modalDetails.innerHTML = `
            <h2>Детали предложения</h2>
            <p><strong>Продавец:</strong> <span class="username-link" data-user-id="${listing.userId}" data-username="${listing.username}">${listing.username}</span></p>
            <p><strong>Количество:</strong> ${listing.quantity}</p>
            <p><strong>Цена:</strong> ${listing.price} ${listing.currency.toUpperCase()}</p>
            <p><strong>Метод оплаты:</strong> ${listing.paymentMethod}</p>
            <p><strong>Способ продажи:</strong> ${listing.saleMethod}</p>
            <p><strong>Описание:</strong> ${listing.description}</p>
            <button class="buy-now-button" data-index="${listing.id}">Купить</button>
        `;

        const buyNowButton = modalDetails.querySelector('.buy-now-button');
        buyNowButton.addEventListener('click', () => {
            alert(`Вы хотите купить предложение по цене ${listing.price}. Свяжитесь с продавцом (${listing.username}) для завершения сделки.`);
            hideListingModal();
        });

        const usernameLink = modalDetails.querySelector('.username-link');
        if (usernameLink) {
            usernameLink.addEventListener('click', (event) => {
                event.stopPropagation();
                hideListingModal();
                const userId = usernameLink.dataset.userId;
                const username = usernameLink.dataset.username;
                showUserProfile(userId, username);
            });
        }

        listingModal.style.display = 'flex';
    }

    function hideListingModal() {
        listingModal.style.display = 'none';
    }

    function hideUserProfileModal() {
        userProfileModal.style.display = 'none';
    }

    function hideAdminUserModal() {
        adminUserModal.style.display = 'none';
    }

    if (listingModalCloseButton) {
        listingModalCloseButton.addEventListener('click', hideListingModal);
    }
    if (userProfileModalCloseButton) {
        userProfileModalCloseButton.addEventListener('click', hideUserProfileModal);
    }
    if (adminUserModalCloseButton) {
        adminUserModalCloseButton.addEventListener('click', hideAdminUserModal);
    }

    function adjustUIForScreenWidth() {
        if (window.innerWidth <= 768) {
            mainMenu.style.display = 'none';
            if (currentUser && !currentUser.isAdmin) {
                mobileNav.style.display = 'flex';
            } else {
                mobileNav.style.display = 'none';
            }
        } else {
            mainMenu.style.display = 'flex';
            mobileNav.style.display = 'none';
        }

        if (currentUser && currentUser.isAdmin) {
            adminPanelButton.style.display = window.innerWidth > 768 ? 'block' : 'none';
        } else {
            adminPanelButton.style.display = 'none';
        }
    }

    window.addEventListener('resize', adjustUIForScreenWidth);

    loadData();
    showPage('welcome');
    adjustUIForScreenWidth();

    if (currentUser && !currentUser.isAdmin) {
        showTab(profileTab);
        setActiveButton(profileButton);
    } else if (currentUser && currentUser.isAdmin) {
        showTab(adminPanelTab);
        renderAdminListings();
        setActiveButton(adminPanelButton);
    }
});