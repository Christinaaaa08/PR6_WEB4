import { Injectable, Scope } from "@nestjs/common"

// новий екземпляр на кожен запит
@Injectable({ scope: Scope.REQUEST })
export class RequestIdService {
    static totalCreated = 0

    instanceNumber: number
    requestId: string

    constructor() {
        RequestIdService.totalCreated++
        this.instanceNumber = RequestIdService.totalCreated
        this.requestId = "req-" + Math.random().toString(16).slice(2, 10)
        console.log("RequestIdService створено #" + this.instanceNumber + " " + this.requestId)
    }
}
