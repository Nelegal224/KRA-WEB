'use strict';

/* =====================================================================
   Задание 1. Дан год. Определить, високосный он или нет,
   и вывести количество дней в году.
   ===================================================================== */
function isLeapYear(year) {
    // По григорианскому календарю: делится на 4, но не на 100, либо делится на 400
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function task1(year) {
    if (!Number.isInteger(year) || year <= 0) {
        return 'Ошибка: год должен быть целым положительным числом';
    }
    const leap = isLeapYear(year);
    const days = leap ? 366 : 365;
    const message = `${year} год — ${leap ? 'високосный' : 'не високосный'}. Количество дней в году: ${days}`;
    console.log(message);
    return message;
}

/* =====================================================================
   Задание 2. Обработка массива действительных чисел.
   ===================================================================== */
const EPS = 1e-5;

// Условие варианта: |√x − ∛x| ≤ 10^-5 (для отрицательных чисел √x не определён)
function satisfies(x) {
    return x >= 0 && Math.abs(Math.sqrt(x) - Math.cbrt(x)) <= EPS;
}

// Часть А — без методов объекта Array (только цикл и индексы)
function task2A(arr) {
    let first = -1;
    let last = -1;
    for (let i = 0; i < arr.length; i++) {
        if (satisfies(arr[i])) {
            if (first === -1) first = i;
            last = i;
        }
    }

    if (first === -1) {
        return { ok: false, text: 'В массиве нет элементов, удовлетворяющих условию' };
    }
    if (first === last) {
        return { ok: false, text: `Найден только один подходящий элемент (индекс ${first}), промежутка нет` };
    }

    let sum = 0;
    for (let i = first + 1; i < last; i++) {
        sum += arr[i];
    }
    return { ok: true, first, last, sum: Math.round(sum * 1e10) / 1e10 };
}

// Сумма цифр натурального числа
function digitSum(n) {
    return String(n).split('').reduce((acc, d) => acc + Number(d), 0);
}

// Часть Б — с методами объекта Array
function task2B(arr) {
    const removed = arr.filter((x) => digitSum(Math.abs(Math.trunc(x))) % 2 === 0);
    const result = arr.filter((x) => digitSum(Math.abs(Math.trunc(x))) % 2 !== 0);
    return { removed, result };
}

function parseArray(text) {
    const parts = text.split(/[\s,;]+/).filter((s) => s !== '');
    const numbers = parts.map((s) => Number(s.replace(',', '.')));
    const bad = parts.filter((s, i) => Number.isNaN(numbers[i]));
    return { numbers, bad };
}

function randomArray() {
    const length = 8 + Math.floor(Math.random() * 6);
    const arr = Array.from({ length }, () => Math.round((Math.random() * 200 - 100) * 100) / 100);
    // подмешиваем числа, удовлетворяющие условию части А (0 и 1), чтобы было что считать
    arr[1 + Math.floor(Math.random() * 3)] = 1;
    arr[length - 1 - Math.floor(Math.random() * 3)] = Math.random() < 0.5 ? 0 : 1;
    return arr;
}

/* =====================================================================
   Задание 4. Дана строка. Поделить строку на фрагменты по 3 символа.
   ===================================================================== */
function splitBy3(str) {
    const parts = [];
    for (let i = 0; i < str.length; i += 3) {
        parts.push(str.slice(i, i + 3));
    }
    return parts;
}

/* =====================================================================
   Интерфейс страницы
   ===================================================================== */
const $ = (id) => document.getElementById(id);

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function runTask1() {
    const value = $('year').value.trim();
    const text = task1(Number(value === '' ? NaN : value));
    $('outYear').textContent = text;
    $('outYear').className = 'output ' + (text.startsWith('Ошибка') ? 'error' : 'success');
}

function runTask2() {
    const { numbers, bad } = parseArray($('array').value);
    const out = $('outArray');
    if (bad.length || numbers.length === 0) {
        out.className = 'output error';
        out.textContent = numbers.length === 0 ? 'Ошибка: введите хотя бы одно число' : `Ошибка: не числа — ${bad.join(', ')}`;
        return;
    }

    const a = task2A(numbers);
    const b = task2B(numbers);

    console.log('Исходный массив:', numbers);
    console.log('Часть А:', a.ok ? `индексы ${a.first} и ${a.last}, сумма = ${a.sum}` : a.text);
    console.log('Часть Б: удалены', b.removed, 'результат', b.result);

    const cells = numbers.map((x, i) => {
        let cls = '';
        if (a.ok && (i === a.first || i === a.last)) cls = 'bound';
        else if (a.ok && i > a.first && i < a.last) cls = 'inside';
        return `<span class="cell ${cls}"><small>${i}</small>${x}</span>`;
    }).join('');

    out.className = 'output';
    out.innerHTML = `
        <p><b>Исходный массив:</b></p>
        <div class="cells">${cells}</div>
        <p><b>Часть А.</b> ${a.ok
            ? `Первый подходящий элемент — индекс ${a.first} (${numbers[a.first]}), последний — индекс ${a.last} (${numbers[a.last]}).<br>
               Сумма элементов между ними: <span class="answer">${a.sum}</span>`
            : escapeHtml(a.text)}</p>
        <p><b>Часть Б.</b> Удалены элементы: ${b.removed.length ? b.removed.join(', ') : 'нет'}<br>
           Результат: <span class="answer">[${b.result.join(', ')}]</span></p>`;
}

function runTask4() {
    const str = $('str').value;
    const out = $('outStr');
    if (str.length === 0) {
        out.className = 'output error';
        out.textContent = 'Ошибка: строка пустая';
        return;
    }
    const parts = splitBy3(str);
    console.log('Фрагменты по 3 символа:', parts);
    out.className = 'output';
    out.innerHTML = `<p>Количество фрагментов: <b>${parts.length}</b></p>
        <div class="cells">${parts.map((p) => `<span class="cell frag">${escapeHtml(p).replace(/ /g, '&#9251;')}</span>`).join('')}</div>`;
}

$('btnYear').addEventListener('click', runTask1);
$('btnArray').addEventListener('click', runTask2);
$('btnRandom').addEventListener('click', () => {
    $('array').value = randomArray().join(', ');
    runTask2();
});
$('btnStr').addEventListener('click', runTask4);

// Enter в поле ввода запускает расчёт
[['year', runTask1], ['array', runTask2], ['str', runTask4]].forEach(([id, fn]) => {
    $(id).addEventListener('keydown', (e) => {
        if (e.key === 'Enter') fn();
    });
});

// Первичный расчёт для значений по умолчанию
runTask1();
runTask2();
runTask4();
