const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../logic.js');
const at = (h, d = 15) => new Date(2026, 11, d, h, 30);

test('birth number reduces to a single digit and keeps the steps', () => {
  assert.deepEqual(L.birthNumberSteps('1990-08-29', at(12)), [38, 11, 2]);
  assert.deepEqual(L.birthNumberSteps('2000-01-01', at(12)), [4]);
});
test('birth number rejects impossible, future and empty dates', () => {
  for (const d of ['2001-02-30', '2030-01-01', '1800-01-01', '', undefined])
    assert.equal(L.birthNumberSteps(d, at(12)), null);
});
test('slots run 10 AM to 8 PM and hide hours already gone today', () => {
  assert.equal(L.slotsFor(at(9, 16), at(12)).length, 10);
  assert.deepEqual(L.slotsFor(at(17), at(17)), [18, 19]);
});
test('day list never offers a day with no slots left', () => {
  for (let h = 0; h < 24; h++)
    for (const d of L.nextDays(14, at(h))) assert.ok(L.slotsFor(d, at(h)).length > 0, `hour ${h}`);
});
test('day list crosses month and year ends', () => {
  const days = L.nextDays(14, new Date(2026, 11, 25, 9)).map(L.isoDate);
  assert.equal(days[0], '2026-12-25');
  assert.equal(days[13], '2027-01-07');
});
test('hour labels', () => {
  assert.deepEqual([10, 12, 19].map(L.hourLabel), ['10:00 AM', '12:00 PM', '7:00 PM']);
});
test('phone numbers', () => {
  for (const p of ['9876543210', '+91 98765 43210', '098765-43210', '919876543210'])
    assert.equal(L.cleanPhone(p), '+919876543210');
  assert.equal(L.cleanPhone('+61 412 345 678'), '+61412345678');
  for (const p of ['12345', '', 'abc', '5876543210', '+91 12345']) assert.equal(L.cleanPhone(p), null);
});
test('WhatsApp message survives special characters', () => {
  const msg = L.bookingMessage({ name: 'A & B #1', phone: '+91', service: 'Numerology', topics: [], when: 'x', note: '' });
  assert.ok(!msg.includes('Areas:') && !msg.includes('Note:'));
  assert.equal(new URL(L.whatsappUrl(msg)).searchParams.get('text'), msg);
});
