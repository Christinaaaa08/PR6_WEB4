import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common"
import { createObserveModule } from "@nestjs/observe"
import { AppController } from "./app.controller.js"
import { AppService } from "./app.service.js"
import { MaterialsModule } from "./materials/materials.module.js"
import { OrdersModule } from "./orders/orders.module.js"
import { SharedModule } from "./shared/shared.module.js"
import { HttpLoggingMiddleware } from "./common/middleware/http-logger.middleware.js"

export const { ObserveModule, ObserveInstrument } = createObserveModule()

@Module({
    imports: [
        ObserveModule.forRoot({
            appKey: "YOUR_APP_KEY",
            appSecret: "YOUR_APP_SECRET",
            serviceId: "construction-materials-store"
        }),
        SharedModule,
        MaterialsModule,
        OrdersModule
    ],
    controllers: [AppController],
    providers: [AppService]
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer): void {
        consumer.apply(HttpLoggingMiddleware).forRoutes("*")
    }
}
