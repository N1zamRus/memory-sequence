const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const listeners = {};
function element(textContent = '') {
  return { textContent, disabled: false, classList: { add() {}, remove() {} }, addEventListener(name, fn) { this[name] = fn; } };
}
const cards = ['Луна', 'Лес', 'Море', 'Солнце'].map(element);
const start = element();
const status = element();
const document = {
  querySelectorAll: () => cards,
  querySelector: selector => selector === '#start' ? start : status,
  addEventListener: (name, fn) => { listeners[name] = fn; },
};
vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { document, setTimeout: fn => fn() });

(async () => {
  const showing = start.click();
  listeners.keydown({ key: '2' });
  assert.notEqual(status.textContent, 'Ошибка. Попробуйте ещё раз.');
  await showing;
  for (const key of ['1', '3', '2', '4']) listeners.keydown({ key });
  assert.match(status.textContent, /Уровень 2/);
  assert.equal(cards.every(card => card.disabled), true);
  await new Promise(resolve => setImmediate(resolve));
  for (const key of ['1', '3', '2', '4']) listeners.keydown({ key });
  assert.doesNotMatch(status.textContent, /Уровень 3/);
  assert.match(status.textContent, /4 из 5/);
  await start.click();
  assert.match(status.textContent, /Уровень 1/);
  cards[1].click();
  assert.match(status.textContent, /Ошибка/);
})().catch(error => { console.error(error); process.exitCode = 1; });
