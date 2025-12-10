// ==== Настройки: замените на свои значения ====
const BOT_TOKEN = '7912941633:AAFJCFudXz3Ijyz_riZEJXGGPFQSb6Dofmk';    // например: '123456789:ABCdefGHI...'
const CHAT_ID   = '883388317';     // например: '1195065009'
// =============================================

// Локальные настройки интерфейса
const submitBtn = () => document.getElementById('submitBtn');
const btnText    = () => document.getElementById('btnText');
const btnSpinner = () => document.getElementById('btnSpinner');
const messageBox = () => document.getElementById('messageContainer');

document.addEventListener('DOMContentLoaded', () => {
    // год в футере
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // форма
    const form = document.getElementById('feedbackForm');
    form.addEventListener('submit', onSubmit);

    // ограничение ввода
    document.getElementById('phone').addEventListener('input', e => {
        e.target.value = e.target.value.replace(/[^\d+\-\s()]/g, '');
    });
    document.getElementById('name').addEventListener('input', e => {
        e.target.value = e.target.value.replace(/[^a-zA-Zа-яА-ЯёЁ\s\-]/g, '');
    });
});

function setLoading(state){
    const btn = submitBtn();
    if (!btn) return;
    if (state){
        btn.disabled = true;
        btnSpinner().style.display = 'inline-block';
        btnText().textContent = 'Отправка...';
    } else {
        btn.disabled = false;
        btnSpinner().style.display = 'none';
        btnText().textContent = 'Отправить в Telegram';
    }
}

function showMessage(text, type = 'success'){
    const box = messageBox();
    if(!box) { alert(text); return; }
    box.textContent = text;
    box.className = 'result ' + (type === 'success' ? 'success' : 'error');
    box.style.display = 'block';
    if (type === 'success') {
        setTimeout(()=>{ box.style.display = 'none'; }, 6000);
    }
}

/**
 * Основная обработка отправки формы
 */
async function onSubmit(e){
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const type = document.getElementById('type').value;
    const message = document.getElementById('message').value.trim();

    // простая валидация
    if (!name || !phone || !message){
        showMessage('Пожалуйста, заполните обязательные поля: имя, телефон и сообщение.', 'error');
        return;
    }

    setLoading(true);

    // Формируем аккуратное сообщение для Telegram
    const typeNames = {
        'feedback': '📝 Отзыв',
        'question': '❓ Вопрос',
        'reservation': '🪑 Бронирование',
        'complaint': '⚠️ Жалоба',
        'suggestion': '💡 Предложение'
    };

    const telegramText = [
        '🔔 Новое обращение с сайта',
        '',
        `📋 Тип: ${typeNames[type] || type}`,
        `👤 Имя: ${escapeForTelegram(name)}`,
        `📞 Телефон: ${escapeForTelegram(phone)}`,
        `📧 Email: ${email ? escapeForTelegram(email) : 'Не указан'}`,
        '',
        '💬 Сообщение:',
        escapeForTelegram(message),
        '',
        `⏰ Время: ${new Date().toLocaleString('ru-RU')}`
    ].join('\n');

    try {
        const res = await sendToTelegram(telegramText);
        if (res && res.ok) {
            showMessage('✅ Сообщение успешно отправлено в Telegram.', 'success');
            document.getElementById('feedbackForm').reset();
        } else {
            const desc = res && res.description ? res.description : 'Неизвестная ошибка';
            showMessage('❌ Ошибка отправки: ' + desc, 'error');
            console.error('Telegram response error:', res);
        }
    } catch (err) {
        console.error('Ошибка отправки:', err);
        showMessage('❌ Ошибка сети или CORS: ' + (err.message || err), 'error');
    } finally {
        // небольшая задержка для UX и чтобы не отправлять мгновенно повторно
        setTimeout(()=> setLoading(false), 700);
    }
}

/**
 * Отправка GET-запросом (работает из браузера).
 * ВАЖНО: при таком подходе BOT_TOKEN видим в исходниках.
 */
async function sendToTelegram(text){
    if (!BOT_TOKEN || BOT_TOKEN === 'YOUR_BOT_TOKEN_HERE') {
        throw new Error('BOT_TOKEN не задан. Откройте script.js и вставьте токен бота.');
    }
    if (!CHAT_ID || CHAT_ID === 'YOUR_CHAT_ID_HERE') {
        throw new Error('CHAT_ID не задан. Откройте script.js и вставьте chat_id.');
    }

    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage?chat_id=${CHAT_ID}&text=${encodeURIComponent(text)}`;
    const resp = await fetch(url);
    return resp.json();
}

/**
 * Небольшая экранизация специальных символов для Telegram
 */
function escapeForTelegram(str){
    // мы используем простой текст, поэтому достаточно убрать лишние управляющие символы
    return String(str).replace(/\r/g, '').trim();
}

// Экспортируем для тестирования в консоли (необязательно)
window.__testSend = async function(){
    const testText = `🛠️ Тест от сайта\nВремя: ${new Date().toLocaleString('ru-RU')}`;
    try {
        const r = await sendToTelegram(testText);
        console.log('test result', r);
        alert(JSON.stringify(r));
    } catch (e){
        alert('Ошибка теста: ' + e.message);
    }
};
