import { INestApplication, ValidationPipe } from "@nestjs/common"
import { TrimPipe } from "./common/pipes/trim.pipe.js"
import { GlobalHttpExceptionFilter } from "./common/filters/http-exception.filter.js"
import { TimingInterceptor } from "./common/interceptors/timing.interceptor.js"

// винесено окремо щоб використовувати і в main.ts і в e2e тестах
export function configureApp(app: INestApplication) {
    app.useGlobalPipes(
        new TrimPipe(),
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true
        })
    )
    app.useGlobalFilters(new GlobalHttpExceptionFilter())
    app.useGlobalInterceptors(new TimingInterceptor())
    return app
}
