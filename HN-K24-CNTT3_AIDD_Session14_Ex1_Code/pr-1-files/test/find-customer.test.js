const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./helpers');

test('GET /customers?q=Lan tìm theo tên', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/customers?q=Lan');
  await app.close();
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.map(k => k.id), [1, 7]);
});

test('GET /customers?q=0900000103 tìm theo số điện thoại', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/customers?q=0900000103');
  await app.close();
  assert.equal(r.status, 200);
  assert.equal(r.body[0].name, 'Lê Thị Hoa');
});

test('GET /customers không có q thì 400', async () => {
  const app = await startApp();
  const r = await app.call('GET', '/customers');
  await app.close();
  assert.equal(r.status, 400);
});
