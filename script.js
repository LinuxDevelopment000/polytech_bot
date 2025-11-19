let tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

// Убираем подтверждение при закрытии
tg.enableClosingConfirmation();

// Скрываем MainButton по умолчанию
tg.MainButton.hide();

let currentRating = 5;

// Навигация
function showBookingForm() {
    showScreen('bookingScreen');
    tg.HapticFeedback.impactOccurred('medium');
}

function showExhibitions() {
    showScreen('exhibitionsScreen');
    tg.HapticFeedback.impactOccurred('medium');
}

function showFeedbackForm() {
    showScreen('feedbackScreen');
    initRatingStars();
    tg.HapticFeedback.impactOccurred('medium');
}

function backToMain() {
    showScreen('mainScreen');
    tg.HapticFeedback.impactOccurred('light');
}

function showScreen(screenId) {
    document.querySelectorAll('.container').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
    
    // Управление BackButton
    if (screenId === 'mainScreen') {
        tg.BackButton.hide();
    } else {
        tg.BackButton.show();
        tg.BackButton.onClick(backToMain);
    }
}

// Форма записи
document.getElementById('bookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        guests: document.getElementById('guests').value,
        type: document.getElementById('tourType').value
    };
    
    tg.sendData(JSON.stringify({
        action: 'booking',
        data: formData
    }));
    
    tg.HapticFeedback.notificationOccurred('success');
    
    // Не закрываем приложение, показываем успех
    tg.showAlert('✅ Заявка отправлена! Проверьте сообщения от бота.');
});

// Форма отзыва
document.getElementById('feedbackForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('feedbackName').value,
        rating: currentRating,
        message: document.getElementById('feedbackMessage').value
    };
    
    tg.sendData(JSON.stringify({
        action: 'feedback',
        data: formData
    }));
    
    tg.HapticFeedback.notificationOccurred('success');
    tg.showAlert('💌 Спасибо за отзыв! Проверьте сообщения от бота.');
});

// Рейтинг звезд
function initRatingStars() {
    const stars = document.querySelectorAll('.star');
    stars.forEach((star, index) => {
        if (index < currentRating) {
            star.classList.add('active');
        }
        
        star.addEventListener('click', () => {
            currentRating = index + 1;
            document.getElementById('rating').value = currentRating;
            
            stars.forEach((s, i) => {
                if (i < currentRating) {
                    s.classList.add('active');
                } else {
                    s.classList.remove('active');
                }
            });
            
            tg.HapticFeedback.impactOccurred('light');
        });
    });
}

// Установка минимальной даты для записи (сегодня)
const dateInput = document.getElementById('date');
if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}

// Инициализация
console.log('WebApp загружен:', {
    version: tg.version,
    platform: tg.platform,
    user: tg.initDataUnsafe.user
});
