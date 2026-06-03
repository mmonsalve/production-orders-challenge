import { describe, expect, it } from "vitest";
import type { ProductionOrder } from "@production-orders/types";
import { rescheduleConflictingOrders } from "./index";

function order(
  id: string,
  startDate: string,
  endDate: string,
  createdAt: string,
  status: ProductionOrder["status"] = "planned",
): ProductionOrder {
  return {
    id,
    reference: `REF-${id}`,
    product: `Product ${id}`,
    quantity: 1,
    startDate,
    endDate,
    status,
    createdAt,
  };
}

describe("rescheduleConflictingOrders", () => {
  it("does not change orders when there are no conflicts", () => {
    const orders = [
      order("1", "2026-06-01T00:00:00.000Z", "2026-06-02T00:00:00.000Z", "2026-05-01T00:00:00.000Z"),
      order("2", "2026-06-03T00:00:00.000Z", "2026-06-04T00:00:00.000Z", "2026-05-02T00:00:00.000Z"),
    ];

    expect(rescheduleConflictingOrders(orders)).toEqual(orders);
  });

  it("reschedules overlapping planned orders sequentially by createdAt", () => {
    const orders = [
      order("2", "2026-06-01T00:00:00.000Z", "2026-06-03T00:00:00.000Z", "2026-05-02T00:00:00.000Z"),
      order("1", "2026-06-02T00:00:00.000Z", "2026-06-04T00:00:00.000Z", "2026-05-01T00:00:00.000Z"),
    ];

    const result = rescheduleConflictingOrders(orders);

    expect(result.find((item) => item.id === "1")?.startDate).toBe("2026-06-01T00:00:00.000Z");
    expect(result.find((item) => item.id === "1")?.endDate).toBe("2026-06-03T00:00:00.000Z");

    expect(result.find((item) => item.id === "2")?.startDate).toBe("2026-06-03T00:00:00.000Z");
    expect(result.find((item) => item.id === "2")?.endDate).toBe("2026-06-05T00:00:00.000Z");
  });

  it("keeps the original duration of each order", () => {
    const orders = [
      order("1", "2026-06-01T00:00:00.000Z", "2026-06-04T00:00:00.000Z", "2026-05-01T00:00:00.000Z"),
      order("2", "2026-06-02T00:00:00.000Z", "2026-06-04T00:00:00.000Z", "2026-05-02T00:00:00.000Z"),
    ];

    const result = rescheduleConflictingOrders(orders);

    expect(result.find((item) => item.id === "1")?.startDate).toBe("2026-06-01T00:00:00.000Z");
    expect(result.find((item) => item.id === "1")?.endDate).toBe("2026-06-04T00:00:00.000Z");

    expect(result.find((item) => item.id === "2")?.startDate).toBe("2026-06-04T00:00:00.000Z");
    expect(result.find((item) => item.id === "2")?.endDate).toBe("2026-06-06T00:00:00.000Z");
  });

  it("does not reschedule non-planned orders", () => {
    const orders = [
      order("1", "2026-06-01T00:00:00.000Z", "2026-06-04T00:00:00.000Z", "2026-05-01T00:00:00.000Z", "planned"),
      order("2", "2026-06-02T00:00:00.000Z", "2026-06-05T00:00:00.000Z", "2026-05-02T00:00:00.000Z", "completed"),
    ];

    const result = rescheduleConflictingOrders(orders);

    expect(result.find((item) => item.id === "2")).toEqual(orders[1]);
  });
});
