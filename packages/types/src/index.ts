export type ProductionOrderStatus =
  | "planned"
  | "scheduled"
  | "in_progress"
  | "completed";

export interface ProductionOrder {
  id: string;
  reference: string;
  product: string;
  quantity: number;
  startDate: string;
  endDate: string;
  status: ProductionOrderStatus;
  createdAt: string;
}
