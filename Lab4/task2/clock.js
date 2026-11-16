// Построение 7-сегментных цифр и синхронизация CSS-анимаций с текущим временем.
// Сам ход часов выполняет CSS (@keyframes roll / blink / progress).
'use strict';

const SEGMENTS = {
    0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc',
    5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
};

function makeDigit(d) {
    const digit = document.createElement('div');
    digit.className = 'digit';
    for (const s of 'abcdefg') {
        const seg = document.createElement('div');
        seg.className = 'seg ' + s + (SEGMENTS[d].includes(s) ? ' on' : '');
        digit.appendChild(seg);
    }
    return digit;
}

// Заполняем каждое окно лентой значений
document.querySelectorAll('.window').forEach((win) => {
    const count = +win.dataset.values;
    const digits = +win.dataset.digits;
    const strip = document.createElement('div');
    strip.className = 'strip';
    strip.style.setProperty('--n', count);
    strip.style.setProperty('--p', win.dataset.period);
    for (let i = 0; i < count; i++) {
        const value = document.createElement('div');
        value.className = 'value';
        String(i).padStart(digits, '0').split('').forEach((d) => value.appendChild(makeDigit(+d)));
        strip.appendChild(value);
    }
    win.appendChild(strip);
});

// Отрицательная задержка «перематывает» анимацию на текущее время суток
function sync() {
    const now = new Date();
    const sec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() + now.getMilliseconds() / 1000;
    const animated = document.querySelectorAll('.strip, .colon, .progress-bar');
    animated.forEach((el) => {
        el.style.animation = 'none';
        void el.offsetWidth; // перезапуск анимации
        el.style.animation = '';
    });
    document.querySelectorAll('.strip').forEach((el) => {
        el.style.animationDelay = -sec + 's';
    });
    document.querySelectorAll('.colon').forEach((el) => {
        el.style.animationDelay = -(sec % 1) + 's';
    });
    document.querySelector('.progress-bar').style.animationDelay = -(sec % 60) + 's';
}

sync();
// после возврата на вкладку пересинхронизируемся (браузер мог притормозить анимации)
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) sync();
});

// Смена цвета индикаторов — плавно через transition
document.querySelectorAll('.theme').forEach((btn) => {
    btn.addEventListener('click', () => {
        document.documentElement.style.setProperty('--on', getComputedStyle(btn).getPropertyValue('--c').trim());
    });
});
