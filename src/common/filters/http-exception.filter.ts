import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common"
import { Request, Response } from "express"

@Catch(HttpException)
export class GlobalHttpExceptionFilter implements ExceptionFilter {
    catch(exception: HttpException, host: ArgumentsHost) {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse<Response>()
        const request = ctx.getRequest<Request>()
        const status = exception.getStatus()
        const exResponse: any = exception.getResponse()

        let error = exception.name
        let message = exception.message
        if (typeof exResponse === "string") {
            message = exResponse
        } else if (exResponse) {
            if (exResponse.error) error = exResponse.error
            if (exResponse.message) message = exResponse.message
        }

        response.status(status).json({
            success: false,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.originalUrl,
            method: request.method,
            error: error,
            message: message
        })
    }
}
