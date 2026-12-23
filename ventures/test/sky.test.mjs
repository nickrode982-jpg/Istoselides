// The sky against facts that can be looked up elsewhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
vm.runInThisContext(readFileSync(new URL('../public/nyxta/astronomy.js', import.meta.url), 'utf8'));
await import('../public/nyxta/sky.js');
const data = JSON.parse(readFileSync(new URL('../public/nyxta/stars.json', import.meta.url))), { utc, scene } = globalThis.SKY;
const athens = { tz: 'Europe/Athens', lat: 37.98, lng: 23.73 };

test('the clock of the place, with the summer time of that year', () => {
  assert.equal(utc('2019-06-15T22:30', 'Europe/Athens').toISOString(), '2019-06-15T19:30:00.000Z');
  assert.equal(utc('2019-01-15T22:30', 'Europe/Athens').toISOString(), '2019-01-15T20:30:00.000Z');
  // Greece had summer time in 1975 and not yet in 1974
  assert.equal(utc('1974-07-24T04:00', 'Europe/Athens').toISOString(), '1974-07-24T02:00:00.000Z'); assert.equal(utc('1975-07-24T04:00', 'Europe/Athens').toISOString(), '1975-07-24T01:00:00.000Z');
  assert.equal(utc('2024-12-31T23:59', 'Australia/Melbourne').toISOString(), '2024-12-31T12:59:00.000Z');
});
test('the pole star stands as high as the latitude, due north', () => {
  const only = { stars: [37.95, 89.26, 2, .6], lines: [], mw: [] };
  for (const at of ['2020-01-01T21:00', '1985-08-10T03:00']) { const [x, y] = scene({ ...athens, at }, only).stars[0], r = Math.hypot(x, y), high = 90 - 2 * Math.atan(r) * 180 / Math.PI; assert.ok(Math.abs(high - 37.98) < 1, String(high)); assert.ok(y < 0 && Math.abs(x) < .02); }
});
test('Orion stands in the south on a winter evening, Sirius to its left; it is gone in summer', () => {
  const two = { stars: [83.82, -5.39, 2, 0, 101.29, -16.72, -1.4, 0], lines: [], mw: [] }, w = scene({ ...athens, at: '2020-01-15T22:30' }, two).stars;
  assert.ok(w[0][1] > 0 && Math.abs(w[0][0]) < .2); assert.ok(w[1][0] < w[0][0]); assert.equal(scene({ ...athens, at: '2020-06-15T22:30' }, two).stars.length, 0);
});
test('the moon: full, new, and Jupiter beside Saturn in December 2020', () => {
  assert.ok(scene({ ...athens, at: '2019-07-16T23:30' }, data).moon.lit > .99); // the eclipse of 16 July 2019
  assert.equal(scene({ ...athens, at: '2019-07-02T23:30' }, data).moon, false); // new moon, below the horizon with the sun
  const p = Object.fromEntries(scene({ ...athens, at: '2020-12-21T18:00' }, data).planets); assert.ok(Math.hypot(p.Jupiter[0] - p.Saturn[0], p.Jupiter[1] - p.Saturn[1]) < .004);
  assert.ok(p.Jupiter[0] > 0 && p.Jupiter[1] > 0, 'south-west after sunset: right and low on the chart');
});
test('a dark sky shows some thousands of stars', () => { const n = scene({ ...athens, at: '2020-08-12T23:30' }, data).stars.length; assert.ok(n > 1800 && n < 3200, String(n)); });
