import './local-env';
import { createServer } from 'node:http';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { handler } from './handler';

// Hace de API Gateway en tu computadora: convierte cada petición HTTP
// en un evento y se lo pasa a la función Lambda. No se sube a AWS.
const server = createServer(async (req, res) => {
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of req) chunks.push(chunk as Buffer);

    const url = new URL(req.url ?? '/', 'http://localhost');
    // Solo incluimos los campos del evento que nuestra función usa.
    const event = {
      rawPath: url.pathname,
      requestContext: { http: { method: req.method } },
      body: chunks.length ? Buffer.concat(chunks).toString('utf8') : undefined,
    } as APIGatewayProxyEventV2;

    const result = await handler(event);
    res.writeHead(
      result.statusCode ?? 200,
      result.headers as Record<string, string>,
    );
    res.end(result.body);
  } catch (error) {
    console.error(error);
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'Error interno' }));
  }
});

server.listen(3000, () => console.log('API lista en http://localhost:3000'));
