import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Put,
    Query
} from "@nestjs/common"
import { MaterialsService } from "./materials.service.js"
import { CreateMaterialDto } from "./dto/create-material.dto.js"
import { UpdateMaterialDto } from "./dto/update-material.dto.js"
import { QueryMaterialsDto } from "./dto/query-materials.dto.js"
import { RequestIdService } from "../shared/scope/request-id.service.js"
import { TransientCounterService } from "../shared/scope/transient-counter.service.js"

@Controller("materials")
export class MaterialsController {
    constructor(
        private materialsService: MaterialsService,
        private requestId: RequestIdService,
        private transientCounter: TransientCounterService
    ) {}

    @Get()
    findAll(@Query() query: QueryMaterialsDto) {
        return this.materialsService.findAll(query)
    }

    // для перевірки як працюють scope
    @Get("scope/demo")
    scopeDemo() {
        return {
            requestScoped: {
                requestId: this.requestId.requestId,
                instanceNumber: this.requestId.instanceNumber,
                totalInstancesCreated: RequestIdService.totalCreated
            },
            transientScoped: {
                controllerInstance: this.transientCounter.instanceNumber,
                controllerInstanceHits: this.transientCounter.hit(),
                serviceInstance: this.materialsService.transientInstance
            }
        }
    }

    @Get("slug/:slug")
    findBySlug(@Param("slug") slug: string) {
        return this.materialsService.findBySlug(slug)
    }

    @Get(":id")
    findOne(@Param("id") id: string) {
        return this.materialsService.findOne(id)
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() dto: CreateMaterialDto) {
        return this.materialsService.create(dto)
    }

    @Patch(":id")
    update(@Param("id") id: string, @Body() dto: UpdateMaterialDto) {
        return this.materialsService.update(id, dto)
    }

    @Put(":id")
    replace(@Param("id") id: string, @Body() dto: UpdateMaterialDto) {
        return this.materialsService.update(id, dto)
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id") id: string) {
        this.materialsService.remove(id)
    }
}
