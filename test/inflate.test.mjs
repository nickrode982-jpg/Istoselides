// The unpacker for old phones must read whatever a new phone packs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { constants, deflateRawSync } from 'node:zlib';
import '../js/doc.js';

const { inflate, pack, unpack } = globalThis.DOC;
test('unpacks stored, fixed and dynamic blocks', () => {
  const menu = JSON.stringify(Array.from({ length: 150 }, (_, i) => ({ el: 'Πιάτο ' + i, en: 'Dish ' + i * 7, c: i * 35 })));
  const texts = ['', 'α', 'aaaaaaaaaa'.repeat(200), menu, 'x'.repeat(40_000) + menu + 'x', randomBytes(3000), Buffer.concat([randomBytes(20_000), Buffer.from(menu), randomBytes(500)])];
  for (const t of texts) for (const o of [{}, { level: 0 }, { level: 1 }, { level: 9 }, { strategy: constants.Z_FIXED }, { strategy: constants.Z_HUFFMAN_ONLY }]) assert.deepEqual(Buffer.from(inflate(deflateRawSync(t, o))), Buffer.from(t));
});
test('broken data ends in an error, not in a loop', () => {
  const good = deflateRawSync('Μουσακάς '.repeat(50) + randomBytes(200).toString('hex'));
  assert.throws(() => inflate(good.subarray(0, 40))); assert.throws(() => inflate(new Uint8Array()));
  for (let i = 0; i < 300; i++) { try { inflate(randomBytes(200)); } catch (e) { assert.ok(e instanceof Error); } }
});
test('a packed page opens without the browser\'s own unpacker', async () => {
  const link = await pack({ t: 'menu', n: 'Ταβέρνα Το Κύμα', cats: [{ n: { el: 'Ορεκτικά' }, items: [{ n: { el: 'Τζατζίκι' }, c: 450 }] }] }), D = globalThis.DecompressionStream, same = await unpack(link);
  assert.equal(link[0], 'z'); assert.equal(same.n, 'Ταβέρνα Το Κύμα');
  delete globalThis.DecompressionStream; try { assert.deepEqual(await unpack(link), same); } finally { globalThis.DecompressionStream = D; }
});
