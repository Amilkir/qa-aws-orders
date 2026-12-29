import { expect, test } from '@playwright/test';

test('crea una orden y permite consultarla', async ({ request }) => {
  const created = await request.post('/orders', {
    data: { product: 'Teclado', quantity: 2 },
  });
  expect(created.status()).toBe(201);

  const order = await created.json();
  expect(order).toMatchObject({
    product: 'Teclado',
    quantity: 2,
    status: 'PENDING',
  });

  // No alcanza con el 201: comprobamos que la orden realmente se guardó.
  const found = await request.get(`/orders/${order.id}`);
  expect(found.status()).toBe(200);
  expect(await found.json()).toEqual(order);
});

test('rechaza una orden sin producto', async ({ request }) => {
  const response = await request.post('/orders', { data: { quantity: 1 } });
  expect(response.status()).toBe(400);
  expect((await response.json()).error).toContain('product');
});

test('rechaza una cantidad igual a cero', async ({ request }) => {
  const response = await request.post('/orders', {
    data: { product: 'Mouse', quantity: 0 },
  });
  expect(response.status()).toBe(400);
});

test('devuelve 404 si la orden no existe', async ({ request }) => {
  const response = await request.get('/orders/no-existe');
  expect(response.status()).toBe(404);
});

// Tu turno: agrega aquí tus propios casos.

test('rechaza una cantidad decimal', async ({ request }) => {
  const response = await request.post('/orders', {
    data: { product: 'Mouse', quantity: 1.5 },
  });
  expect(response.status()).toBe(400);
  expect((await response.json()).error).toContain('entero');
});