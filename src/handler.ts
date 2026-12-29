import { randomUUID } from 'node:crypto';
import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { findOrder, saveOrder, type Order } from './order-repository';

// Esta es la función Lambda: recibe un evento y devuelve una respuesta.
// "event" tiene el formato que envía API Gateway.
export async function handler(
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyStructuredResultV2> {
  const method = event.requestContext.http.method;
  const path = event.rawPath;

  // En AWS, lo que escribas con console.log aparecerá en CloudWatch.
  console.log(JSON.stringify({ message: 'request', method, path }));

  if (method === 'GET' && path === '/health') {
    return respond(200, { status: 'ok' });
  }

  if (method === 'POST' && path === '/orders') {
    return createOrder(event.body);
  }

  const match = path.match(/^\/orders\/([^/]+)$/);
  if (method === 'GET' && match) {
    const order = await findOrder(match[1]);
    return order
      ? respond(200, order)
      : respond(404, { error: 'Orden no encontrada' });
  }

  return respond(404, { error: 'Ruta no encontrada' });
}

async function createOrder(
  rawBody: string | undefined,
): Promise<APIGatewayProxyStructuredResultV2> {
  let body: { product?: unknown; quantity?: unknown } | null;
  try {
    body = JSON.parse(rawBody ?? '');
  } catch {
    return respond(400, { error: 'El cuerpo debe ser JSON válido' });
  }

  const product = body?.product;
  const quantity = body?.quantity;

  if (typeof product !== 'string' || product.trim() === '') {
    return respond(400, { error: 'product es obligatorio' });
  }
  if (typeof quantity !== 'number' || quantity <= 0 || !Number.isInteger(quantity)) {
    return respond(400, { error: 'quantity debe ser un entero mayor que 0' });
  }

  const order: Order = {
    id: randomUUID(),
    product,
    quantity,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  
  await saveOrder(order);
  return respond(201, order);
}

function respond(
  statusCode: number,
  body: unknown,
): APIGatewayProxyStructuredResultV2 {
  return {
    statusCode,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  };
}
