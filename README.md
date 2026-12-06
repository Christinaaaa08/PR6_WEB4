# Практична робота №6 — валідація та обробка запитів у NestJS

## Мета
Навчитися перевіряти вхідні дані в NestJS і зробити зрозумілу обробку помилок. За основу взято API магазину будівельних матеріалів.

## Що зроблено
- Додано глобальний `ValidationPipe` з налаштуваннями `whitelist`, `forbidNonWhitelisted`, `transform`.
- Створено `TrimPipe`, який прибирає зайві пробіли на початку й у кінці рядків.
- Додано `GlobalHttpExceptionFilter`, щоб помилки повертались в одному форматі.
- Додано `TimingInterceptor`, який рахує час обробки запиту і додає заголовок `X-Response-Time`.
- Додано `HttpLoggingMiddleware`, який пише в консоль метод, шлях, статус-код і час.
- Для матеріалів і замовлень зроблено DTO з перевірками через `class-validator`.

## Як це працює

1. Запит приходить у сервер.
2. `HttpLoggingMiddleware` фіксує запит і результат.
3. `TrimPipe` чистить рядки від зайвих пробілів.
4. `ValidationPipe` перевіряє типи, обов’язкові поля, зайві поля та перетворює query-параметри.
5. `TimingInterceptor` додає `X-Response-Time`.
6. Якщо сталася помилка, `GlobalHttpExceptionFilter` повертає однакову JSON-відповідь.

## Як запустити

```bash
npm install
npm run start
```

Сервер запускається на `http://localhost:3000`.

Для режиму розробки:

```bash
npm run start:dev
```

## Основні перевірки

### 1. Валідний запит + TrimPipe
Поле `title` прийшло з пробілами, але після `TrimPipe` збереглося вже без них. У відповіді також видно `X-Response-Time`.

![Валідний запит](png/POST_VALID_TRIM.png)

### 2. Заборонене зайве поле
Якщо передати поле, якого немає в DTO (наприклад `hackerField`), сервер повертає `400 Bad Request`.

![Заборонене поле](png/VALIDATION_FORBID_FIELDS.png)

### 3. Неправильні типи даних
Якщо `price`, `unitOfMeasure`, `weightPerUnitKg` або `isHeavyCargo` мають неправильний тип/значення, сервер повертає зрозумілий список помилок в одному форматі.

![Неправильні типи](png/VALIDATION_INVALID_DATA.png)

### 4. Query-параметри перетворюються автоматично
`limit=2` і `isHeavyCargo=false` приходять з URL як рядки, але `ValidationPipe` з `transform: true` перетворює їх у потрібні типи.

![Query трансформація](png/QUERY_TRANSFORM_LIMIT.png)

### 5. Некоректний query
Якщо `limit` не число, сервер повертає помилку валідації.

![Некоректний limit](png/QUERY_INVALID_LIMIT.png)

### 6. 404 теж у єдиному форматі
Якщо матеріалу немає, `NotFoundException` проходить через `GlobalHttpExceptionFilter`.

![404 помилка](png/NOT_FOUND_FILTER.png)

### 7. Валідація замовлення
Для `POST /orders` теж працюють DTO-перевірки: порожній `productId`, від’ємна `quantity` і неправильний email повертають `400`.

![Валідація замовлення](png/ORDER_VALIDATION.png)

## Логи в консолі

### Запуск сервера
Під час запуску видно ініціалізацію модулів і маршрути.

![Запуск сервера](png/STARTUP_LOGS.png)

### HTTP-лог і час виконання
`HttpLoggingMiddleware` показує статус і час, а `TimingInterceptor` — час обробки запиту.

![Логи middleware та interceptor](png/HTTP_LOGGER_CONSOLE.png)

## Тести

```bash
npm run test
npm run test:e2e
npm run lint
```

![Тести пройшли](png/TESTS_PASS.png)

## Висновок
У цій роботі налаштовано повний цикл обробки запиту в NestJS: очищення даних, валідація, логування, вимірювання часу та єдиний формат помилок. Завдяки цьому API поводиться передбачувано і повертає зрозумілі відповіді навіть при неправильних даних.
