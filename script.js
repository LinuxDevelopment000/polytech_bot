let tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

let isAdmin = false;
let pendingForms = [];

// Проверка статуса админа при загрузке
checkAdminStatus();

// Обработчики меню
document.querySelectorAll('.menu-card').forEach(card => {
    const screenId = card.getAttribute('data-screen');
    if (screenId) {
        card.addEventListener('click', () => {
            showScreen(screenId);
            tg.HapticFeedback.impactOccurred('medium');
        });
    }
});

// Админ вход
document.getElementById('adminBtn').addEventListener('click', () => {
    if (isAdmin) {
        showScreen('adminScreen');
    } else {
        showScreen('adminLoginScreen');
    }
    tg.HapticFeedback.impactOccurred('medium');
});

// Форма ученого
document.getElementById('scientistForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        full_name: document.getElementById('fullName').value,
        birth_year: parseInt(document.getElementById('birthYear').value),
        death_year: document.getElementById('deathYear').value ? 
                    parseInt(document.getElementById('deathYear').value) : null,
        profession: document.getElementById('profession').value,
        achievements: document.getElementById('achievements').value,
        biography: document.getElementById('biography').value,
        photo_url: document.getElementById('photoUrl').value
    };
    
    tg.sendData(JSON.stringify({
        action: 'submit_form',
        data: formData
    }));
    
    tg.HapticFeedback.notificationOccurred('success');
    tg.showPopup({
        title: 'Отправлено!',
        message: 'Ваша заявка отправлена на модерацию',
        buttons: [{type: 'ok'}]
    });
});

// Админ логин
document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const login = document.getElementById('adminLogin').value;
    const password = document.getElementById('adminPassword').value;
    
    tg.sendData(JSON.stringify({
        action: 'admin_login',
        login: login,
        password: password
    }));
    
    // Имитация успешного входа (в реальности ждем ответ от бота)
    setTimeout(() => {
        isAdmin = true;
        showScreen('adminScreen');
        loadPendingForms();
        tg.HapticFeedback.notificationOccurred('success');
    }, 500);
});

// Функция показа экрана
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
    
    if (screenId === 'mainScreen') {
        tg.BackButton.hide();
    } else {
        tg.BackButton.show();
        tg.BackButton.onClick(() => {
            if (screenId === 'formsReviewScreen') {
                showScreen('adminScreen');
            } else if (screenId === 'adminScreen') {
                showScreen('mainScreen');
            } else {
                showScreen('mainScreen');
            }
        });
    }
    
    if (screenId === 'formsReviewScreen') {
        loadPendingForms();
    }
}

// Проверка статуса админа
function checkAdminStatus() {
    // В реальном приложении отправляем запрос к боту
    // tg.sendData(JSON.stringify({ action: 'check_admin' }));
}

// Загрузка форм на модерацию
function loadPendingForms() {
    tg.sendData(JSON.stringify({ action: 'get_forms' }));
    
    // Имитация данных (в реальности получаем от бота)
    setTimeout(() => {
        const mockForms = [
            {
                id: 1,
                full_name: 'Тест Тестович Тестов',
                profession: 'Физик',
                birth_year: 1950,
                achievements: 'Тестовые достижения'
            }
        ];
        
        displayForms(mockForms);
    }, 300);
}

// Отображение форм
function displayForms(forms) {
    const container = document.getElementById('formsList');
    document.getElementById('pendingCount').textContent = `${forms.length} новых`;
    
    if (forms.length === 0) {
        container.innerHTML = '<p style="color: white; text-align: center;">Нет заявок на проверку</p>';
        return;
    }
    
    container.innerHTML = forms.map(form => `
        <div class="form-item">
            <h4>${form.full_name}</h4>
            <p><strong>Профессия:</strong> ${form.profession}</p>
            <p><strong>Годы жизни:</strong> ${form.birth_year}${form.death_year ? '-' + form.death_year : ''}</p>
            <p><strong>Достижения:</strong> ${form.achievements.substring(0, 100)}...</p>
            <div class="form-actions">
                <button class="approve-btn" onclick="reviewForm(${form.id}, 'approved')">✓ Одобрить</button>
                <button class="reject-btn" onclick="reviewForm(${form.id}, 'rejected')">✗ Отклонить</button>
            </div>
        </div>
    `).join('');
}

// Модерация формы
function reviewForm(formId, status) {
    tg.sendData(JSON.stringify({
        action: 'review_form',
        form_id: formId,
        status: status
    }));
    
    tg.HapticFeedback.notificationOccurred('success');
    
    const statusText = status === 'approved' ? 'одобрена' : 'отклонена';
    tg.showAlert(`Заявка ${statusText}`);
    
    setTimeout(() => loadPendingForms(), 500);
}

// Выход из админки
function adminLogout() {
    tg.sendData(JSON.stringify({ action: 'admin_logout' }));
    isAdmin = false;
    showScreen('mainScreen');
    tg.HapticFeedback.impactOccurred('medium');
    tg.showAlert('Вы вышли из админ-панели');
}

// MainButton
tg.MainButton.setText('📞 Связаться');
tg.MainButton.color = '#1a237e';
tg.MainButton.show();
tg.MainButton.onClick(() => {
    tg.openTelegramLink('https://t.me/polytech_museum');
});

console.log('Политех WebApp загружен', {
    version: tg.version,
    user: tg.initDataUnsafe.user
});
