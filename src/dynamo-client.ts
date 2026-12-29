import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

export const TABLE_NAME = process.env.TABLE_NAME ?? 'orders';

// Si DYNAMODB_ENDPOINT está definida, hablamos con la base local.
// En AWS no existirá, y el SDK se conectará solo al DynamoDB real.
export const client = new DynamoDBClient({
  endpoint: process.env.DYNAMODB_ENDPOINT,
});

// Permite trabajar con objetos de JavaScript comunes en lugar del
// formato interno de DynamoDB, por ejemplo { quantity: { N: "2" } }.
export const db = DynamoDBDocumentClient.from(client);
