import { Injectable, Scope } from "@nestjs/common"

// новий екземпляр для кожного класу куди його інжектять
@Injectable({ scope: Scope.TRANSIENT })
export class TransientCounterService {
    static created = 0

    instanceNumber: number
    calls = 0

    constructor() {
        TransientCounterService.created++
        this.instanceNumber = TransientCounterService.created
        console.log("TransientCounterService створено #" + this.instanceNumber)
    }

    hit() {
        this.calls++
        return this.calls
    }
}
