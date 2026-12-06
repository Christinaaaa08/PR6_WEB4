import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication } from "@nestjs/common"
import request from "supertest"
import { App } from "supertest/types.js"
import { AppModule } from "./../src/app.module.js"

describe("Materials store (e2e)", () => {
    let app: INestApplication<App>

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule]
        }).compile()

        app = moduleFixture.createNestApplication()
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    it("GET /materials returns seeded materials with slugs", async () => {
        const res = await request(app.getHttpServer()).get("/materials").expect(200)
        expect(res.body).toHaveLength(3)
        expect(res.body[0].slug).toBe("tsement-pts-500")
    })

    it("POST /materials generates slug", async () => {
        const res = await request(app.getHttpServer())
            .post("/materials")
            .send({
                title: "Цегла керамічна М-150",
                price: 14.5,
                unitOfMeasure: "kg",
                weightPerUnitKg: 3.5,
                isHeavyCargo: false
            })
            .expect(201)
        expect(res.body.slug).toBe("tsehla-keramichna-m-150")
    })

    it("GET /materials/slug/:slug finds material", async () => {
        const res = await request(app.getHttpServer()).get("/materials/slug/beton-m300-tovarnyi").expect(200)
        expect(res.body.id).toBe("3")
    })

    it("POST /orders calculates subtotal, tax and total", async () => {
        const res = await request(app.getHttpServer())
            .post("/orders")
            .send({
                productId: "3",
                quantity: 2,
                customerEmail: "student@college.edu"
            })
            .expect(201)

        expect(res.body).toMatchObject({
            productTitle: "Бетон М300 товарний",
            productSlug: "beton-m300-tovarnyi",
            unitPrice: 2950,
            quantity: 2,
            subtotal: 5900,
            taxPercent: 20,
            taxAmount: 1180,
            total: 7080,
            currency: "UAH",
            status: "confirmed"
        })
    })

    it("POST /orders with unknown productId returns 404", async () => {
        await request(app.getHttpServer())
            .post("/orders")
            .send({ productId: "mat-404", quantity: 1 })
            .expect(404)
    })

    it("GET /orders lists created orders", async () => {
        await request(app.getHttpServer()).post("/orders").send({ productId: "1", quantity: 50 }).expect(201)
        const res = await request(app.getHttpServer()).get("/orders").expect(200)
        expect(res.body).toHaveLength(1)
    })

    it("GET /materials/scope/demo creates new REQUEST-scoped instance per request", async () => {
        const a = await request(app.getHttpServer()).get("/materials/scope/demo")
        const b = await request(app.getHttpServer()).get("/materials/scope/demo")

        expect(a.body.requestScoped.requestId).not.toBe(b.body.requestScoped.requestId)
        expect(b.body.requestScoped.instanceNumber).toBeGreaterThan(a.body.requestScoped.instanceNumber)
        expect(a.body.transientScoped.serviceInstance).toBe(b.body.transientScoped.serviceInstance)
    })
})
