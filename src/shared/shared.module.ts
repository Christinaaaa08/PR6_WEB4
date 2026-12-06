import { Module } from "@nestjs/common"
import { SlugService } from "./slug/slug.service.js"
import { STORE_CONFIG, StoreConfigProvider } from "./config/app-config.provider.js"
import { FEE_CALCULATOR, FeeCalculatorProvider } from "./config/fee-calculator.provider.js"
import { RequestIdService } from "./scope/request-id.service.js"
import { TransientCounterService } from "./scope/transient-counter.service.js"

@Module({
    providers: [
        SlugService,
        StoreConfigProvider,
        FeeCalculatorProvider,
        RequestIdService,
        TransientCounterService
    ],
    exports: [SlugService, STORE_CONFIG, FEE_CALCULATOR, RequestIdService, TransientCounterService]
})
export class SharedModule {}
