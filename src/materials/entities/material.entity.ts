export class MaterialEntity {
    id: string
    title: string
    slug: string
    price: number
    unitOfMeasure: "kg" | "m2" | "m3"
    weightPerUnitKg: number
    isHeavyCargo: boolean
}
