import { Module } from "@nestjs/common"
import { MaterialsController } from "./materials.controller.js"
import { MaterialsService } from "./materials.service.js"
import { SharedModule } from "../shared/shared.module.js"

@Module({
    imports: [SharedModule],
    controllers: [MaterialsController],
    providers: [MaterialsService],
    exports: [MaterialsService]
})
export class MaterialsModule {}
