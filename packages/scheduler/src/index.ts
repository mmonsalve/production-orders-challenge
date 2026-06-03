import type { ProductionOrder } from "@production-orders/types";


function toTime(value: string): number {
  const time = new Date(value).getTime();

  if (Number.isNaN(time)) {
    throw new Error(`Invalid date: ${value}`);
  }

  return time;
}

function toIsoDateTime(time: number): string {
  return new Date(time).toISOString();
}

function getDurationMs(order: ProductionOrder): number {
  const start = toTime(order.startDate);
  const end = toTime(order.endDate);

  if (end <= start) {
    throw new Error(`Order ${order.id} has an invalid date range`);
  }

  return end - start;
}

function rangesOverlap(a: ProductionOrder, b: ProductionOrder): boolean {
  const aStart = toTime(a.startDate);
  const aEnd = toTime(a.endDate);
  const bStart = toTime(b.startDate);
  const bEnd = toTime(b.endDate);

  return aStart < bEnd && bStart < aEnd;
}

function hasAnyConflict(orders: ProductionOrder[]): boolean {
  for (let i = 0; i < orders.length; i++) {
    for (let j = i + 1; j < orders.length; j++) {
      if (rangesOverlap(orders[i], orders[j])) {
        return true;
      }
    }
  }

  return false;
}

export function rescheduleConflictingOrders(
  orders: ProductionOrder[],
): ProductionOrder[] {
  const plannedOrders = orders.filter((order) => order.status === "planned");

  if (plannedOrders.length < 2 || !hasAnyConflict(plannedOrders)) {
    return orders;
  }

  const orderedPlanned = [...plannedOrders].sort((a, b) => {
    const createdDiff = toTime(a.createdAt) - toTime(b.createdAt);

    if (createdDiff !== 0) {
      return createdDiff;
    }

    return a.id.localeCompare(b.id);
  });

  let cursor = Math.min(...orderedPlanned.map((order) => toTime(order.startDate)));

  const rescheduledById = new Map<string, ProductionOrder>();

  for (const order of orderedPlanned) {
    const duration = getDurationMs(order);
    const newStart = cursor;
    const newEnd = newStart + duration;

    rescheduledById.set(order.id, {
      ...order,
      startDate: toIsoDateTime(newStart),
      endDate: toIsoDateTime(newEnd),
    });

    cursor = newEnd;
  }

  return orders.map((order) => rescheduledById.get(order.id) ?? order);
}
