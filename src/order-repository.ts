import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { db, TABLE_NAME } from './dynamo-client';

export interface Order {
  id: string;
  product: string;
  quantity: number;
  status: 'PENDING';
  createdAt: string;
}

export async function saveOrder(order: Order): Promise<void> {
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: order }));
}

export async function findOrder(id: string): Promise<Order | undefined> {
  const result = await db.send(
    new GetCommand({ TableName: TABLE_NAME, Key: { id } }),
  );
  return result.Item as Order | undefined;
}
