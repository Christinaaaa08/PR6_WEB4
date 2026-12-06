import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post } from "@nestjs/common"
import { OrdersService } from "./orders.service.js"
import { CreateOrderDto } from "./dto/create-order.dto.js"

@Controller("orders")
export class OrdersController {
    constructor(private ordersService: OrdersService) {}

    @Get()
    findAll() {
        return this.ordersService.findAll()
    }

    @Get(":id")
    findOne(@Param("id") id: string) {
        return this.ordersService.findOne(id)
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    createOrder(@Body() dto: CreateOrderDto) {
        return this.ordersService.createOrder(dto)
    }
}
