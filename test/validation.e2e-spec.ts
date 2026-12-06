import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication } from "@nestjs/common"
import request from "supertest"
import { App } from "supertest/types.js"
import { AppModule } from "./../src/app.module.js"
import { configureApp } from "./../src/app.setup.js"

const validMaterial = {
    title: "Гіпсокартон 12.5 мм",
    price: 115,
    unitOfMeasure: "m2",
    weightPerUnitKg: 8.5,
    isHeavyCargo: false
}

describe("Request pipeline (e2e)", () => {
    let app: INestApplication<App>

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule]
        }).compile()

        app = moduleFixture.createNestApplication()
        configureApp(app)
        await app.init()
    })

    afterEach(async () => {
        await app.close()
    })

    it("Тест 1: valid payload is trimmed, 201 and X-Response-Time header", async () => {
        const res = await request(app.getHttpServer())
            .post("/materials")
            .send({ ...validMaterial, title: "   Гіпсокартон 12.5 мм   " })
            .expect(201)

        expect(res.body.title).toBe("Гіпсокартон 12.5 мм")
        expect(res.body.slug).toBe("hipsokarton-12-5-mm")
        expect(res.headers["x-response-time"]).toMatch(/^\d+(\.\d+)?ms$/)
    })

    it("Тест 2: unknown field is rejected by forbidNonWhitelisted", async () => {
        const res = await request(app.getHttpServer())
            .post("/materials")
            .send({ ...validMaterial, hackerField: "malicious" })
            .expect(400)

        expect(res.body.message).toContain("property hackerField should not exist")
    })

    it("Тест 3: wrong types produce unified error body from GlobalHttpExceptionFilter", async () => {
        const res = await request(app.getHttpServer())
            .post("/materials")
            .send({
                title: "Пісок",
                price: "дорого",
                unitOfMeasure: "tons",
                weightPerUnitKg: -5,
                isHeavyCargo: "так"
            })
            .expect(400)

        expect(res.body).toMatchObject({
            success: false,
            statusCode: 400,
            path: "/materials",
            method: "POST",
            error: "Bad Request"
        })
        expect(typeof res.body.timestamp).toBe("string")
        expect(res.body.message).toEqual(
            expect.arrayContaining([
                "price must be a positive number",
                "unitOfMeasure must be one of the following values: kg, m2, m3",
                "weightPerUnitKg must be a positive number",
                "isHeavyCargo must be a boolean value"
            ])
        )
        expect(res.headers["x-response-time"]).toBeDefined()
    })

    it("Тест 4: ?limit=2 is transformed to number", async () => {
        const res = await request(app.getHttpServer())
            .get("/materials?limit=2&isHeavyCargo=false")
            .expect(200)

        expect(res.body).toHaveLength(2)
        expect(res.body.every((m: { isHeavyCargo: boolean }) => !m.isHeavyCargo)).toBe(true)
    })

    it("invalid query (?limit=abc) returns 400", async () => {
        const res = await request(app.getHttpServer()).get("/materials?limit=abc").expect(400)
        expect(res.body.message).toContain("limit must be an integer number")
    })

    it("404 is also wrapped by the filter", async () => {
        const res = await request(app.getHttpServer()).get("/materials/does-not-exist").expect(404)
        expect(res.body).toMatchObject({
            success: false,
            statusCode: 404,
            error: "Not Found",
            message: "Матеріал з ID does-not-exist не знайдено"
        })
    })

    it("PATCH with partial valid data works, invalid enum fails", async () => {
        await request(app.getHttpServer()).patch("/materials/1").send({ price: 10.2 }).expect(200)
        await request(app.getHttpServer()).patch("/materials/1").send({ unitOfMeasure: "litre" }).expect(400)
    })

    it("POST /orders validates body", async () => {
        const res = await request(app.getHttpServer())
            .post("/orders")
            .send({ productId: "", quantity: -1, customerEmail: "not-an-email" })
            .expect(400)
        expect(res.body.message).toEqual(
            expect.arrayContaining([
                "productId should not be empty",
                "quantity must be a positive number",
                "customerEmail must be an email"
            ])
        )
    })
})
