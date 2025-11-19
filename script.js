// Инициализация Telegram WebApp
let tg = window.Telegram.WebApp;
tg.expand();
tg.enableClosingConfirmation();

// Настройка темы
document.body.style.backgroundColor = tg.themeParams.bg_color || '#ffffff';

// Текущий экран
let currentScreen = 'main';

// Обработчики кнопок главного меню
document.getElementById('exhibitionsBtn').addEventListener('click', () => {
    showScreen('exhibitionsScreen');
    tg.HapticFeedback.impactOccurred('medium');
});

document.getElementById('ticketsBtn').addEventListener('click', () => {
    showScreen('ticketsScreen');
    tg.HapticFeedback.impactOccurred('medium');
});

document.getElementById('guideBtn').addEventListener('click', () => {
    showScreen('guideScreen');
    tg.HapticFeedback.impactOccurred('medium');
});

document.getElementById('aboutBtn').addEventListener('click', () => {
    showScreen('aboutScreen');
    tg.HapticFeedback.impactOccurred('medium');
});

// Функция показа экрана
function showScreen(screenId) {
    document.getElementById('mainScreen').classList.add('hidden');
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById(screenId).classList.remove('hidden');
    currentScreen = screenId;
    
    // Показываем кнопку "Назад"
    tg.BackButton.show();
    tg.BackButton.onClick(goBack);
}

// Функция возврата
function goBack() {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });
    document.getElementById('mainScreen').classList.remove('hidden');
    currentScreen = 'main';
    
    tg.BackButton.hide();
    tg.HapticFeedback.impactOccurred('light');
}

// Обработчик покупки билетов
function buyTicket(type) {
    tg.HapticFeedback.notificationOccurred('success');
    
    const ticketTypes = {
        'adult': 'Взрослый билет',
        'child': 'Детский билет',
        'family': 'Семейный билет'
    };
    
    const data = {
        action: 'buy_ticket',
        ticket_type: type,
        ticket_name: ticketTypes[type],
        user_id: tg.initDataUnsafe.user?.id,
        timestamp: new Date().toISOString()
    };
    
    tg.sendData(JSON.stringify(data));
    
    // Показываем уведомление
    tg.showPopup({
        title: 'Билет добавлен',
        message: `${ticketTypes[type]} добавлен в корзину`,
        buttons: [{type: 'ok'}]
    });
}

// Сканирование QR-кода
function scanQR() {
    tg.HapticFeedback.impactOccurred('medium');
    
    tg.showScanQrPopup({
        text: 'Наведите камеру на QR-код экспоната'
    }, (data) => {
        if (data) {
            tg.showAlert(`QR-код отсканирован: ${data}`);
            
            // Отправляем данные боту
            tg.sendData(JSON.stringify({
                action: 'qr_scanned',
                qr_data: data,
                timestamp: new Date().toISOString()
            }));
        }
        return true;
    });
}

// Настройка MainButton
tg.MainButton.setText('Связаться с нами');
tg.MainButton.color = '#2A5885';
tg.MainButton.show();

tg.MainButton.onClick(() => {
    tg.HapticFeedback.impactOccurred('medium');
    tg.sendData(JSON.stringify({
        action: 'contact_request',
        user_id: tg.initDataUnsafe.user?.id,
        timestamp: new Date().toISOString()
    }));
});

// Логирование для отладки
console.log('WebApp initialized:', {
    version: tg.version,
    platform: tg.platform,
    colorScheme: tg.colorScheme,
    user: tg.initDataUnsafe.user
});
