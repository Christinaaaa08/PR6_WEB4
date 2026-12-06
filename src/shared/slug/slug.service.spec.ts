import { Test, TestingModule } from "@nestjs/testing"
import { SlugService } from "./slug.service.js"

describe("SlugService", () => {
    let service: SlugService

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [SlugService]
        }).compile()

        service = module.get(SlugService)
    })

    it("should convert latin title to slug", () => {
        expect(service.generateSlug("Pro Laptop 16")).toBe("pro-laptop-16")
    })

    it("should transliterate ukrainian title", () => {
        expect(service.generateSlug("Цемент ПЦ-500")).toBe("tsement-pts-500")
        expect(service.generateSlug("Бетон М300 товарний")).toBe("beton-m300-tovarnyi")
    })

    it("should drop apostrophes and special symbols", () => {
        expect(service.generateSlug("Пісок річковий (м’ятий) & щебінь!")).toBe(
            "pisok-richkovyi-myatyi-shchebin"
        )
    })

    it("should collapse repeated spaces and dashes", () => {
        expect(service.generateSlug("  Гіпсокартон   12.5 --- мм  ")).toBe("hipsokarton-12-5-mm")
    })

    it("should return empty string for empty input", () => {
        expect(service.generateSlug("")).toBe("")
        expect(service.generateSlug("   ")).toBe("")
    })
})
