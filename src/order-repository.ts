export interface Order {
  id: string;
  product: string;
  quantity: number;
  status: 'PENDING';
  createdAt: string;
}

// Guarda las órdenes en memoria: se pierden al apagar el servidor.
// En el paso 2 reemplazaremos este archivo por DynamoDB.
const orders = new Map<string, Order>();

export async function saveOrder(order: Order): Promise<void> {
  orders.set(order.id, order);
}

export async function findOrder(id: string): Promise<Order | undefined> {
  return orders.get(id);
}
