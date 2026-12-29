import '../src/local-env';
import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { GetCommand, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';
import { db, TABLE_NAME } from '../src/dynamo-client';

// Estas pruebas miran la base directamente, sin confiar solo en la API.

test('la orden creada por la API queda guardada en DynamoDB', async ({ request }) => {
  const response = await request.post('/orders', {
    data: { product: 'Monitor', quantity: 3 },
  });
  expect(response.status()).toBe(201);
  const order = await response.json();

  const saved = await db.send(
    new GetCommand({ TableName: TABLE_NAME, Key: { id: order.id } }),
  );
  expect(saved.Item).toEqual(order);
});

test('la API devuelve una orden cargada directamente en DynamoDB', async ({ request }) => {
  const order = {
    id: randomUUID(),
    product: 'Webcam',
    quantity: 1,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: order }));

  const response = await request.get(`/orders/${order.id}`);
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(order);
});

test('una orden rechazada no se guarda en DynamoDB', async ({ request }) => {
  const product = randomUUID();
  const response = await request.post('/orders', {
    data: { product, quantity: 0 },
  });
  expect(response.status()).toBe(400);

  const saved = await db.send(
    new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: 'product = :product',
      ExpressionAttributeValues: { ':product': product },
    }),
  );
  expect(saved.Items).toEqual([]);
});