import {
    IsBoolean,
    IsIn,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    MaxLength
} from "class-validator"

export class UpdateMaterialDto {
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(120)
    title?: string

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    @IsPositive()
    price?: number

    @IsOptional()
    @IsIn(["kg", "m2", "m3"], { message: "unitOfMeasure must be one of the following values: kg, m2, m3" })
    unitOfMeasure?: "kg" | "m2" | "m3"

    @IsOptional()
    @IsNumber()
    @IsPositive()
    weightPerUnitKg?: number

    @IsOptional()
    @IsBoolean()
    isHeavyCargo?: boolean
}
