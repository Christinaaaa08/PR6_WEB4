import { Injectable, NotFoundException, OnModuleInit } from "@nestjs/common"
import { MaterialEntity } from "./entities/material.entity.js"
import { CreateMaterialDto } from "./dto/create-material.dto.js"
import { UpdateMaterialDto } from "./dto/update-material.dto.js"
import { SlugService } from "../shared/slug/slug.service.js"
import { TransientCounterService } from "../shared/scope/transient-counter.service.js"

@Injectable()
export class MaterialsService implements OnModuleInit {
    private items: MaterialEntity[] = []

    constructor(
        private slugService: SlugService,
        private transientCounter: TransientCounterService
    ) {}

    // при старті модуля додаємо тестові дані
    onModuleInit() {
        this.items = [
            {
                id: "1",
                title: "Цемент ПЦ-500",
                slug: this.slugService.generateSlug("Цемент ПЦ-500"),
                price: 9.8,
                unitOfMeasure: "kg",
                weightPerUnitKg: 1,
                isHeavyCargo: false
            },
            {
                id: "2",
                title: "Плитка керамічна для підлоги",
                slug: this.slugService.generateSlug("Плитка керамічна для підлоги"),
                price: 420,
                unitOfMeasure: "m2",
                weightPerUnitKg: 18,
                isHeavyCargo: false
            },
            {
                id: "3",
                title: "Бетон М300 товарний",
                slug: this.slugService.generateSlug("Бетон М300 товарний"),
                price: 2950,
                unitOfMeasure: "m3",
                weightPerUnitKg: 2400,
                isHeavyCargo: true
            }
        ]
        console.log(
            "[MaterialsService] Модуль ініціалізовано, завантажено " + this.items.length + " матеріали"
        )
    }

    get transientInstance() {
        return this.transientCounter.instanceNumber
    }

    findAll(query: { search?: string; isHeavyCargo?: boolean; maxPrice?: number; limit?: number } = {}) {
        let result = this.items

        if (query.search) {
            const text = query.search.trim().toLowerCase()
            result = result.filter(m => m.title.toLowerCase().includes(text))
        }
        if (query.isHeavyCargo !== undefined) {
            result = result.filter(m => m.isHeavyCargo === query.isHeavyCargo)
        }
        if (query.maxPrice !== undefined && !isNaN(query.maxPrice)) {
            result = result.filter(m => m.price <= query.maxPrice!)
        }
        if (query.limit !== undefined) {
            result = result.slice(0, query.limit)
        }

        return result
    }

    findOne(id: string) {
        const material = this.items.find(m => m.id === id)
        if (!material) {
            throw new NotFoundException(`Матеріал з ID ${id} не знайдено`)
        }
        return material
    }

    findBySlug(slug: string) {
        const material = this.items.find(m => m.slug === slug.toLowerCase().trim())
        if (!material) {
            throw new NotFoundException(`Матеріал зі slug ${slug} не знайдено`)
        }
        return material
    }

    create(dto: CreateMaterialDto) {
        const material: MaterialEntity = {
            id: Date.now().toString(),
            title: dto.title,
            slug: this.slugService.generateSlug(dto.title),
            price: Number(dto.price),
            unitOfMeasure: dto.unitOfMeasure,
            weightPerUnitKg: Number(dto.weightPerUnitKg),
            isHeavyCargo: String(dto.isHeavyCargo) === "true"
        }
        this.items.push(material)
        return material
    }

    update(id: string, dto: UpdateMaterialDto) {
        const material = this.findOne(id)

        if (dto.title !== undefined) {
            material.title = dto.title
            material.slug = this.slugService.generateSlug(dto.title)
        }
        if (dto.price !== undefined) material.price = Number(dto.price)
        if (dto.unitOfMeasure !== undefined) material.unitOfMeasure = dto.unitOfMeasure
        if (dto.weightPerUnitKg !== undefined) material.weightPerUnitKg = Number(dto.weightPerUnitKg)
        if (dto.isHeavyCargo !== undefined) material.isHeavyCargo = String(dto.isHeavyCargo) === "true"

        return material
    }

    remove(id: string) {
        const index = this.items.findIndex(m => m.id === id)
        if (index === -1) {
            throw new NotFoundException(`Матеріал з ID ${id} не знайдено`)
        }
        this.items.splice(index, 1)
    }
}
