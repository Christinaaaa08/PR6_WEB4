import { Transform, Type } from "class-transformer"
import { IsBoolean, IsInt, IsNumber, IsOptional, IsPositive, IsString, Max, Min } from "class-validator"

export class QueryMaterialsDto {
    @IsOptional()
    @IsString()
    search?: string

    // з query приходить рядок 'true' або 'false'
    @IsOptional()
    @Transform(({ value }) => {
        if (value === "true" || value === "1") return true
        if (value === "false" || value === "0") return false
        return value
    })
    @IsBoolean()
    isHeavyCargo?: boolean

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @IsPositive()
    maxPrice?: number

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number
}
