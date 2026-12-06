import { TrimPipe } from "./trim.pipe.js"

describe("TrimPipe", () => {
    const pipe = new TrimPipe()

    it("should trim a plain string", () => {
        expect(pipe.transform("  Цемент  ")).toBe("Цемент")
    })

    it("should trim nested string fields recursively and keep other types", () => {
        const input = {
            title: "  Бетон М300  ",
            price: 2950,
            isHeavyCargo: true,
            meta: { supplier: " ТОВ Будпостач ", tags: [" важкий ", "м3 "] }
        }

        expect(pipe.transform(input)).toEqual({
            title: "Бетон М300",
            price: 2950,
            isHeavyCargo: true,
            meta: { supplier: "ТОВ Будпостач", tags: ["важкий", "м3"] }
        })
        expect(input.title).toBe("  Бетон М300  ")
    })

    it("should pass through null and numbers", () => {
        expect(pipe.transform(null)).toBeNull()
        expect(pipe.transform(42)).toBe(42)
    })
})
