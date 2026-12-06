import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from "class-validator"

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    productId: string

    @IsNumber()
    @IsPositive()
    quantity: number

    @IsOptional()
    @IsEmail()
    customerEmail?: string
}
