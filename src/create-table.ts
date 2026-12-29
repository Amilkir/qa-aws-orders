import './local-env';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  CreateTableCommand,
  ResourceInUseException,
} from '@aws-sdk/client-dynamodb';
import { client, TABLE_NAME } from './dynamo-client';

const MAX_ATTEMPTS = 10;

// El contenedor puede tardar unos segundos en responder, así que reintentamos.
for (let attempt = 1; ; attempt++) {
  try {
    await client.send(
      new CreateTableCommand({
        TableName: TABLE_NAME,
        // Solo se declara la clave; los demás campos son libres (NoSQL).
        AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
        KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
        BillingMode: 'PAY_PER_REQUEST',
      }),
    );
    console.log(`Tabla "${TABLE_NAME}" creada`);
    break;
  } catch (error) {
    if (error instanceof ResourceInUseException) {
      console.log(`La tabla "${TABLE_NAME}" ya existe`);
      break;
    }
    if (attempt === MAX_ATTEMPTS) {
      console.error('No se pudo preparar DynamoDB Local. ¿Corriste "npm run db:start"?');
      console.error(error);
      process.exit(1);
    }
    await sleep(1000);
  }
}
