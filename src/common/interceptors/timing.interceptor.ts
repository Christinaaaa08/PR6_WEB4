import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common"
import { Observable, tap } from "rxjs"

@Injectable()
export class TimingInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest()
        const res = context.switchToHttp().getResponse()
        const start = Date.now()

        const done = () => {
            const time = Date.now() - start
            if (!res.headersSent) {
                res.setHeader("X-Response-Time", time + "ms")
            }
            console.log(`[Timing] ${req.method} ${req.originalUrl}: ${time}ms`)
        }

        return next.handle().pipe(tap({ next: done, error: done }))
    }
}
