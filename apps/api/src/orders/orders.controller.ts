import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async getOrders() {
    return this.ordersService.getOrders();
  }

  @Post()
  async createOrder(@Body() body: unknown) {
    return this.ordersService.createOrder(body);
  }

  @Post('reschedule-conflicts')
  async rescheduleConflicts() {
    return this.ordersService.rescheduleConflicts();
  }
}