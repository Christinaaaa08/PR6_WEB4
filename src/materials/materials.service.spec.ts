import { Test, TestingModule } from "@nestjs/testing"
import { NotFoundException } from "@nestjs/common"
import { MaterialsService } from "./materials.service.js"
import { SlugService } from "../shared/slug/slug.service.js"
import { TransientCounterService } from "../shared/scope/transient-counter.service.js"

describe("MaterialsService", () => {
    let service: MaterialsService

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [MaterialsService, SlugService, TransientCounterService]
        }).compile()

        service = module.get(MaterialsService)
        service.onModuleInit()
    })

    describe("onModuleInit", () => {
        it("should seed initial materials with generated slugs", () => {
            const all = service.findAll()
            expect(all.length).toBe(3)
            expect(all[0].slug).toBe("tsement-pts-500")
            expect(all.every(m => m.slug.length > 0)).toBe(true)
        })
    })

    describe("findAll", () => {
        it("should filter by search (case-insensitive)", () => {
            const result = service.findAll({ search: "БЕТОН" })
            expect(result).toHaveLength(1)
            expect(result[0].id).toBe("3")
        })

        it("should filter by isHeavyCargo", () => {
            const heavy = service.findAll({ isHeavyCargo: true })
            expect(heavy.length).toBeGreaterThan(0)
            expect(heavy.every(m => m.isHeavyCargo)).toBe(true)
        })

        it("should filter by maxPrice", () => {
            expect(service.findAll({ maxPrice: 500 }).every(m => m.price <= 500)).toBe(true)
        })
    })

    describe("findOne / findBySlug", () => {
        it("should return material by id", () => {
            expect(service.findOne("2").title).toBe("Плитка керамічна для підлоги")
        })

        it("should throw NotFoundException for unknown id", () => {
            expect(() => service.findOne("missing")).toThrow(NotFoundException)
        })

        it("should return material by slug", () => {
            expect(service.findBySlug("beton-m300-tovarnyi").id).toBe("3")
        })

        it("should throw NotFoundException for unknown slug", () => {
            expect(() => service.findBySlug("no-such-slug")).toThrow(NotFoundException)
        })
    })

    describe("create", () => {
        it("should create material and generate slug via SlugService", () => {
            const created = service.create({
                title: "Гіпсокартон 12.5 мм",
                price: 115,
                unitOfMeasure: "m2",
                weightPerUnitKg: 8.5,
                isHeavyCargo: false
            })

            expect(created.id).toBeDefined()
            expect(created.slug).toBe("hipsokarton-12-5-mm")
            expect(service.findOne(created.id)).toEqual(created)
        })
    })

    describe("update", () => {
        it("should regenerate slug when title changes", () => {
            const updated = service.update("1", { title: "Цемент ПЦ-400" })
            expect(updated.slug).toBe("tsement-pts-400")
            expect(updated.price).toBe(9.8)
        })

        it("should keep slug when title is not changed", () => {
            const updated = service.update("2", { price: 399 })
            expect(updated.price).toBe(399)
            expect(updated.slug).toBe("plytka-keramichna-dlya-pidlohy")
        })

        it("should throw NotFoundException for unknown id", () => {
            expect(() => service.update("999", { price: 1 })).toThrow(NotFoundException)
        })
    })

    describe("remove", () => {
        it("should remove existing material", () => {
            service.remove("1")
            expect(() => service.findOne("1")).toThrow(NotFoundException)
        })

        it("should throw NotFoundException for unknown id", () => {
            expect(() => service.remove("999")).toThrow(NotFoundException)
        })
    })
})
