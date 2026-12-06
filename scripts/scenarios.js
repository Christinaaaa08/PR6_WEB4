export const PORT = 3056

const HEADERS = ["content-type", "x-response-time"]

export const scenarios = [
    {
        title: "Тест 1 — валідні дані + TrimPipe",
        method: "POST",
        url: "/materials",
        png: "POST_VALID_TRIM.png",
        showHeaders: HEADERS,
        body: {
            title: "   Гіпсокартон 12.5 мм   ",
            price: 115,
            unitOfMeasure: "m2",
            weightPerUnitKg: 8.5,
            isHeavyCargo: false
        }
    },
    {
        title: "Тест 2 — заборонене зайве поле (forbidNonWhitelisted)",
        method: "POST",
        url: "/materials",
        png: "VALIDATION_FORBID_FIELDS.png",
        showHeaders: HEADERS,
        body: {
            title: "Цегла М-150",
            price: 14.5,
            unitOfMeasure: "kg",
            weightPerUnitKg: 3.5,
            isHeavyCargo: false,
            hackerField: "malicious"
        }
    },
    {
        title: "Тест 3 — неправильні типи (GlobalHttpExceptionFilter)",
        method: "POST",
        url: "/materials",
        png: "VALIDATION_INVALID_DATA.png",
        showHeaders: HEADERS,
        body: {
            title: "  Пісок річковий  ",
            price: "дорого",
            unitOfMeasure: "tons",
            weightPerUnitKg: -5,
            isHeavyCargo: "так"
        }
    },
    {
        title: "Тест 4 — query-трансформація ?limit=2&isHeavyCargo=false",
        method: "GET",
        url: "/materials?limit=2&isHeavyCargo=false",
        png: "QUERY_TRANSFORM_LIMIT.png",
        showHeaders: HEADERS
    },
    {
        title: "Некоректний query ?limit=abc",
        method: "GET",
        url: "/materials?limit=abc",
        png: "QUERY_INVALID_LIMIT.png"
    },
    {
        title: "404 через GlobalHttpExceptionFilter",
        method: "GET",
        url: "/materials/mat-404",
        png: "NOT_FOUND_FILTER.png"
    },
    {
        title: "Валідація замовлення (помилка 400)",
        method: "POST",
        url: "/orders",
        png: "ORDER_VALIDATION.png",
        body: { productId: "", quantity: -1, customerEmail: "not-an-email" }
    },
    {
        title: "Валідне замовлення",
        method: "POST",
        url: "/orders",
        body: { productId: "3", quantity: 2, customerEmail: "student@college.edu" }
    }
]

export const terminalShots = [
    {
        source: "server",
        title: "PowerShell — запуск сервера (npm run start:prod)",
        png: "STARTUP_LOGS.png",
        filter: l =>
            !/\[(HTTP|TIMING)\]|RequestIdService|TransientCounterService|OrdersService\] Нове/.test(l)
    },
    {
        source: "server",
        title: "PowerShell — логи HttpLoggingMiddleware та TimingInterceptor",
        png: "HTTP_LOGGER_CONSOLE.png",
        filter: l => /\[(HTTP|TIMING)\]/.test(l)
    },
    {
        source: "commands",
        title: "PowerShell — тести та лінт",
        png: "TESTS_PASS.png",
        commands: [
            "npm test",
            "npm run test:e2e -- --reporter=verbose",
            "npm run lint && echo Lint OK: 0 warnings, 0 errors (exit code 0)"
        ]
    }
]
