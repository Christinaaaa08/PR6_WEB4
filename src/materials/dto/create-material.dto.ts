import { IsBoolean, IsIn, IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength } from "class-validator"

export class CreateMaterialDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    title: string

    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    price: number

    @IsIn(["kg", "m2", "m3"], { message: "unitOfMeasure must be one of the following values: kg, m2, m3" })
    unitOfMeasure: "kg" | "m2" | "m3"

    @IsNumber()
    @IsPositive()
    weightPerUnitKg: number

    @IsBoolean()
    isHeavyCargo: boolean
}
