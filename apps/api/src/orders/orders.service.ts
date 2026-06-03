import { Injectable } from '@nestjs/common';
import type { ProductionOrder } from '@production-orders/types';
import { rescheduleConflictingOrders } from '@production-orders/scheduler';

type DirectusOrder = {
  id: string;
  reference: string;
  product: string;
  quantity: number;
  startDate: string;
  endDate: string;
  status: ProductionOrder['status'];
  date_created: string;
};

@Injectable()
export class OrdersService {
  private readonly directusUrl = process.env.DIRECTUS_URL ?? 'http://localhost:8055';
  private readonly directusEmail = process.env.DIRECTUS_ADMIN_EMAIL ?? 'admin@example.com';
  private readonly directusPassword = process.env.DIRECTUS_ADMIN_PASSWORD ?? 'admin123';

	async getOrders() {
	  const token = await this.getDirectusToken();
	  const directusOrders = await this.getProductionOrders(token);

	  return directusOrders.map(this.toProductionOrder);
	}
	
	
	async createOrder(data: unknown) {
	  const token = await this.getDirectusToken();

	  const response = await fetch(`${this.directusUrl}/items/production_orders`, {
		method: 'POST',
		headers: {
		  Authorization: `Bearer ${token}`,
		  'Content-Type': 'application/json',
		},
		body: JSON.stringify(data),
	  });

	  if (!response.ok) {
		throw new Error(`Could not create production order: ${response.status}`);
	  }

	  const body = await response.json();

	  return this.toProductionOrder(body.data);
	}	
	
  async rescheduleConflicts() {
    const token = await this.getDirectusToken();
    const directusOrders = await this.getProductionOrders(token);

    const orders = directusOrders.map(this.toProductionOrder);
    const rescheduled = rescheduleConflictingOrders(orders);

    const changedOrders = rescheduled.filter((order) => {
      const original = orders.find((item) => item.id === order.id);

      return (
        original &&
        (original.startDate !== order.startDate || original.endDate !== order.endDate)
      );
    });

    await Promise.all(
      changedOrders.map((order) =>
        this.updateProductionOrder(token, order.id, {
          startDate: order.startDate,
          endDate: order.endDate,
        }),
      ),
    );

    return {
      updated: changedOrders.length,
      orders: rescheduled,
    };
  }

  private async getDirectusToken(): Promise<string> {
    const response = await fetch(`${this.directusUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: this.directusEmail,
        password: this.directusPassword,
      }),
    });

    if (!response.ok) {
      throw new Error(`Directus login failed: ${response.status}`);
    }

    const body = await response.json();

    return body.data.access_token;
  }

  private async getProductionOrders(token: string): Promise<DirectusOrder[]> {
    const params = new URLSearchParams({
      fields: 'id,reference,product,quantity,startDate,endDate,status,date_created',
      limit: '-1',
    });

    const response = await fetch(
      `${this.directusUrl}/items/production_orders?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Could not fetch production orders: ${response.status}`);
    }

    const body = await response.json();

    return body.data;
  }

  private async updateProductionOrder(
    token: string,
    id: string,
    data: Pick<ProductionOrder, 'startDate' | 'endDate'>,
  ) {
    const response = await fetch(`${this.directusUrl}/items/production_orders/${id}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Could not update production order ${id}: ${response.status}`);
    }
  }

  private toProductionOrder(order: DirectusOrder): ProductionOrder {
    return {
      id: order.id,
      reference: order.reference,
      product: order.product,
      quantity: order.quantity,
      startDate: order.startDate,
      endDate: order.endDate,
      status: order.status,
      createdAt: order.date_created,
    };
  }
}
