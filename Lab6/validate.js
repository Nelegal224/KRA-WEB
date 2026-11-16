// Lab6: проверка формуляра читателя библиотеки (вариант 4)
'use strict';

const form = document.getElementById('readerForm');
const result = document.getElementById('result');

const NAME_RE = /^[A-Za-zА-Яа-яЁё]+([ -][A-Za-zА-Яа-яЁё]+)*$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PASSPORT_RE = /^\d{4}\s?\d{6}$/;

// Правила проверки: каждая функция возвращает текст ошибки или пустую строку
const rules = {
    lastName(v) {
        if (!v) return 'Укажите фамилию';
        if (!NAME_RE.test(v)) return 'Фамилия может содержать только буквы, пробел и дефис';
        if (v.length < 2 || v.length > 50) return 'Длина фамилии — от 2 до 50 символов';
        return '';
    },
    firstName(v) {
        if (!v) return 'Укажите имя';
        if (!NAME_RE.test(v)) return 'Имя может содержать только буквы, пробел и дефис';
        if (v.length < 2 || v.length > 50) return 'Длина имени — от 2 до 50 символов';
        return '';
    },
    middleName(v) {
        if (v && !NAME_RE.test(v)) return 'Отчество может содержать только буквы, пробел и дефис';
        return '';
    },
    birthDate(v) {
        if (!v) return 'Укажите дату рождения';
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
        if (!m) return 'Некорректная дата';
        const d = new Date(+m[1], m[2] - 1, +m[3]);
        if (d.getDate() !== +m[3] || d.getMonth() !== m[2] - 1) return 'Такой даты не существует';
        const now = new Date();
        if (d > now) return 'Дата рождения не может быть в будущем';
        let age = now.getFullYear() - d.getFullYear();
        if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
        if (age < 6) return 'Читателю должно быть не меньше 6 лет';
        if (age > 120) return 'Проверьте год рождения';
        return '';
    },
    gender() {
        return form.querySelector('input[name="gender"]:checked') ? '' : 'Выберите пол';
    },
    passport(v) {
        if (!v) return 'Укажите серию и номер паспорта';
        if (!PASSPORT_RE.test(v)) return 'Формат: 4 цифры серии и 6 цифр номера (1234 567890)';
        return '';
    },
    photo() {
        const file = form.photo.files[0];
        if (!file) return '';
        if (!file.type.startsWith('image/')) return 'Файл должен быть изображением';
        if (file.size > 5 * 1024 * 1024) return 'Размер фото не должен превышать 5 МБ';
        return '';
    },
    address(v) {
        if (!v) return 'Укажите домашний адрес';
        if (v.length < 10) return 'Адрес слишком короткий (минимум 10 символов)';
        return '';
    },
    phone(v) {
        if (!v) return 'Укажите номер телефона';
        if (!/^[\d\s()+-]+$/.test(v)) return 'Телефон может содержать только цифры, пробелы, скобки, + и -';
        const digits = v.replace(/\D/g, '');
        if (digits.length !== 11 || !/^[78]/.test(digits)) return 'Введите номер из 11 цифр, начиная с +7 или 8';
        return '';
    },
    email(v) {
        if (v && !EMAIL_RE.test(v)) return 'Некорректный адрес электронной почты';
        return '';
    },
    ticket(v) {
        if (!v) return 'Укажите номер читательского билета';
        if (!/^\d+$/.test(v)) return 'Номер билета должен быть целым положительным числом';
        const n = Number(v);
        if (n < 1 || n > 999999) return 'Номер билета — от 1 до 999999';
        return '';
    },
    category(v) {
        return v ? '' : 'Выберите категорию читателя';
    },
    workplace(v) {
        if (v.length > 100) return 'Не более 100 символов';
        return '';
    },
    password(v) {
        if (!v) return 'Придумайте пароль';
        if (v.length < 6) return 'Пароль должен быть не короче 6 символов';
        if (!/[A-Za-zА-Яа-яЁё]/.test(v) || !/\d/.test(v)) return 'Пароль должен содержать буквы и цифры';
        return '';
    },
    notes(v) {
        if (v.length > 500) return 'Примечание — не более 500 символов';
        return '';
    },
    agree() {
        return form.agree.checked ? '' : 'Необходимо согласие с правилами';
    },
};

// Где показывать сообщение об ошибке для поля
function getRow(name) {
    const el = form.elements[name];
    const node = el instanceof RadioNodeList ? el[0] : el;
    return node.closest('.row') || node.closest('.agree');
}

function getValue(name) {
    const el = form.elements[name];
    return typeof el.value === 'string' ? el.value.trim() : '';
}

function showError(name, message) {
    const row = getRow(name);
    let box = row.querySelector('.error-msg');
    if (!box) {
        box = document.createElement('div');
        box.className = 'error-msg';
        row.appendChild(box);
    }
    box.textContent = message;
    row.classList.toggle('invalid', Boolean(message));
    row.classList.toggle('valid', !message && getValue(name) !== '');
}

function validateField(name) {
    const message = rules[name](getValue(name));
    showError(name, message);
    return !message;
}

// Проверка «на лету» после того, как пользователь покинул поле
Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    const nodes = el instanceof RadioNodeList ? Array.from(el) : [el];
    nodes.forEach((node) => {
        const event = (node.type === 'radio' || node.type === 'checkbox' || node.type === 'file' || node.tagName === 'SELECT') ? 'change' : 'blur';
        node.addEventListener(event, () => validateField(name));
        node.addEventListener('input', () => {
            if (getRow(name).classList.contains('invalid')) validateField(name);
        });
    });
});

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatDate(iso) {
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
}

function collectData() {
    const genres = Array.from(form.querySelectorAll('input[name="genres"]:checked')).map((g) => g.value);
    const photo = form.photo.files[0];
    return [
        ['Фамилия', getValue('lastName')],
        ['Имя', getValue('firstName')],
        ['Отчество', getValue('middleName') || '—'],
        ['Дата рождения', formatDate(getValue('birthDate'))],
        ['Пол', form.querySelector('input[name="gender"]:checked').value],
        ['Паспорт', getValue('passport')],
        ['Фотография', photo ? photo.name : 'не загружена'],
        ['Адрес', getValue('address')],
        ['Телефон', getValue('phone')],
        ['E-mail', getValue('email') || '—'],
        ['Читательский билет', '№ ' + getValue('ticket')],
        ['Категория', getValue('category')],
        ['Место работы / учёбы', getValue('workplace') || '—'],
        ['Жанры', genres.length ? genres.join(', ') : '—'],
        ['Посещений в месяц', form.visits.value],
        ['Пароль', '•'.repeat(getValue('password').length)],
        ['Примечание', getValue('notes') || '—'],
    ];
}

function showResult(data) {
    const rows = data.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join('');
    result.innerHTML = `<h2>Читатель успешно зарегистрирован</h2><table>${rows}</table>`;
    result.hidden = false;
    result.scrollIntoView({ behavior: 'smooth' });
}

// Убирает подсветку ошибок и возвращает служебные поля в исходное состояние
function clearMarks() {
    form.birthDate.type = 'text';
    document.getElementById('visitsOut').value = form.visits.value;
    form.querySelectorAll('.error-msg').forEach((e) => e.remove());
    form.querySelectorAll('.invalid, .valid').forEach((e) => e.classList.remove('invalid', 'valid'));
}

let resetAfterSubmit = false;

function clearForm() {
    resetAfterSubmit = true;
    form.reset();
    resetAfterSubmit = false;
    clearMarks();
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    Object.keys(rules).forEach((name) => {
        if (!validateField(name) && !firstInvalid) firstInvalid = name;
    });
    if (firstInvalid) {
        result.hidden = true;
        const el = form.elements[firstInvalid];
        (el instanceof RadioNodeList ? el[0] : el).focus();
        return;
    }
    showResult(collectData());
    clearForm();
});

// Кнопка «Очистить»: значения сбрасывает сам браузер, мы убираем отметки после сброса
form.addEventListener('reset', () => {
    if (resetAfterSubmit) return;
    result.hidden = true;
    setTimeout(clearMarks, 0);
});
