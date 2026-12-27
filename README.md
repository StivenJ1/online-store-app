# TecnoVirtual · Checkout de accesorios tecnológicos

Aplicación full-stack para comprar un producto pagando con tarjeta de crédito (entorno Sandbox, sin dinero real), con datos de entrega y actualización de stock.

| Recurso | Enlace |
|---|---|
| Aplicación | `https://tecnovirtual-store.duckdns.org` |
| API (salud) | `https://tecnovirtual-store.duckdns.org/api/health` |
| Colección Postman | [postman/online-store-api.postman_collection.json](postman/online-store-api.postman_collection.json) |

## Probar la API con Postman

1. Importar la colección.
2. En sus variables, completar `paymentUrl` (URL Sandbox de la pasarela) y `pub_key` (llave pública de pruebas).
3. `baseUrl` apunta a producción; para local usar `http://localhost:3000/api`.
4. Ejecutar las peticiones en orden. Los ids y tokens se guardan automáticamente.

Si el estado sigue en `PENDING`, repetir la petición de estado. Cada compra aprobada descuenta una unidad.

## Flujo de negocio

`Producto → Tarjeta y entrega → Resumen → Resultado → Producto`

1. Se muestran los productos con descripción, precio y unidades disponibles.
2. **Pay with credit card** abre un modal con tarjeta y entrega. La tarjeta se valida y se detecta VISA o Mastercard.
3. Un backdrop resume producto, tarifa base, envío y total.
4. Al pagar se crea una transacción `PENDING`, se cobra en la pasarela y se consulta el resultado.
5. Si se aprueba, se asigna la entrega; si no, se devuelve el stock.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Redux Toolkit, Tailwind CSS |
| Backend | NestJS 12, TypeScript, TypeORM |
| Base de datos | PostgreSQL 16 |
| Pruebas | Jest, Testing Library |
| Despliegue | AWS EC2, Docker Compose, Caddy, Nginx |

## Estructura

```
database/                  esquema y datos de prueba (SQL)
online-store-back-end/     API
online-store-front-end/    SPA
postman/                   colección de la API
docker-compose.prod.yml    despliegue
Caddyfile                  proxy, HTTPS y cabeceras
```

## Arquitectura del backend

Hexagonal (puertos y adaptadores). Cada módulo (`products`, `customers`, `transactions`, `deliveries`) se divide en:

- `domain/`: tipos y reglas de negocio.
- `application/`: casos de uso y puertos (interfaces).
- `infrastructure/`: controladores HTTP, repositorios TypeORM y cliente de la pasarela.

Los casos de uso devuelven un `Result` (éxito o error), siguiendo Railway Oriented Programming. Los controladores solo traducen el resultado a HTTP.

## Modelo de datos

```mermaid
erDiagram
  PRODUCTS ||--o{ TRANSACTIONS : "se vende en"
  CUSTOMERS ||--o{ TRANSACTIONS : realiza
  TRANSACTIONS ||--|| DELIVERIES : genera
  PRODUCTS {
    uuid id PK
    varchar name
    text description
    varchar image_url
    int price_in_cents
    int stock
  }
  CUSTOMERS {
    uuid id PK
    varchar full_name
    varchar email UK
    varchar phone
  }
  TRANSACTIONS {
    uuid id PK
    varchar reference UK
    uuid idempotency_key UK
    uuid product_id FK
    uuid customer_id FK
    int quantity
    int product_amount_in_cents
    int base_fee_in_cents
    int delivery_fee_in_cents
    int total_in_cents
    enum status
    varchar gateway_transaction_id UK
    timestamptz payment_started_at
  }
  DELIVERIES {
    uuid id PK
    uuid transaction_id FK
    varchar address
    varchar city
    varchar region
    varchar notes
    enum status
  }
```

Los montos son enteros en centavos. Una restricción valida que el total sea la suma de sus partes y otra impide stock negativo.

## API

| Método y ruta | Descripción | Respuestas |
|---|---|---|
| `GET /api/health` | Estado de la API y la base | 200, 503 |
| `GET /api/v1/products` | Lista de productos y stock | 200, 503 |
| `GET /api/v1/products/:id` | Un producto | 200, 400, 404 |
| `POST /api/v1/customers` | Crea o actualiza un cliente por email | 201, 400 |
| `GET /api/v1/customers/:id` | Cliente con datos enmascarados | 200, 404 |
| `GET /api/fees` | Tarifa base y envío | 200 |
| `GET /api/payments/acceptance` | Tokens de aceptación | 200, 503 |
| `POST /api/v1/transactions` | Crea la compra y reserva stock | 201, 400, 404, 409 |
| `GET /api/v1/transactions/:id` | Consulta la compra | 200, 404 |
| `POST /api/v1/transactions/:id/pay` | Cobra | 200, 404, 409, 422, 503 |
| `GET /api/v1/transactions/:id/status` | Sincroniza el estado | 200, 404, 503 |
| `GET /api/v1/deliveries/transaction/:transactionId` | Entrega de una compra | 200, 404 |

## Seguridad

- El número de tarjeta y el CVC van del navegador a la pasarela; el backend solo recibe un token.
- En `localStorage` no se guardan número ni CVC, y el token se elimina al terminar el pago.
- La llave privada y el secreto de integridad solo existen en el servidor.
- El backend calcula los montos y firma cada cobro.
- Validación estricta de entradas, `helmet`, CORS restringido y contenedor sin usuario root.
- HTTPS con certificado automático y cabeceras HSTS, CSP, `X-Frame-Options`, `X-Content-Type-Options` y `Referrer-Policy`.
- PostgreSQL y el backend no están expuestos a Internet.

## Resiliencia

- El progreso se recupera al refrescar la página.
- `idempotencyKey` evita compras duplicadas.
- Solo una petición puede cobrar cada transacción.
- El stock se descuenta de forma atómica.

## Ejecución local

Requisitos: Node.js 24.9 o superior y PostgreSQL 16 o superior.

```bash
# Base de datos
createdb shopping_db
psql -d shopping_db -f database/01-schema.sql -f database/02-seed.sql

# Backend
cd online-store-back-end
npm ci
cp .env.example .env      # completar valores
npm run start:dev         # http://localhost:3000/api

# Frontend (otra terminal)
cd online-store-front-end
npm ci
cp .env.example .env      # completar valores
npm run dev               # http://localhost:5173
```

### Variables del backend

`PORT`, `DATABASE_URL`, `FRONTEND_URL`, `PAYMENT_API_URL`, `PAYMENT_PUBLIC_KEY`, `PAYMENT_PRIVATE_KEY`, `PAYMENT_INTEGRITY_SECRET`, `BASE_FEE_IN_CENTS`, `DELIVERY_FEE_IN_CENTS`.

### Variables del frontend

`VITE_API_URL`, `VITE_PAYMENT_API_URL`, `VITE_PAYMENT_PUBLIC_KEY`.

### Tarjetas de prueba (Sandbox)

| Número | Resultado |
|---|---|
| 4242 4242 4242 4242 | Aprobada |
| 4111 1111 1111 1111 | Rechazada |

Usar cualquier fecha futura y CVC de 3 dígitos.

## Pruebas

```bash
npm run test:cov   # en cada proyecto
```

| Proyecto | Suites | Pruebas | Sentencias | Ramas | Funciones | Líneas |
|---|---|---|---|---|---|---|
| Backend | 28 | 88 | 98.89 % | 87.42 % | 100 % | 98.71 % |
| Frontend | 10 | 33 | 98.78 % | 95.87 % | 98.88 % | 99.63 % |

## Despliegue en AWS

Una instancia EC2 (`us-east-1`, Ubuntu 24.04) ejecuta cuatro contenedores con Docker Compose.

```
Internet ──443──► Caddy ──┬── /      ──► Nginx (React)
                          └── /api/* ──► NestJS ──► PostgreSQL
```

- Security Group: puertos 22 (administración), 80 y 443.
- Dominio con DuckDNS y certificado de Let's Encrypt gestionado por Caddy.
- 2 GB de swap para compilar en una instancia de 1 GB.

En el servidor, con un archivo `.env.prod` (no versionado) con las variables anteriores más `APP_DOMAIN`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` y `PAYMENT_API_ORIGIN`:

```bash
docker compose --env-file .env.prod -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.prod -f docker-compose.prod.yml ps
```

## Limitaciones y mejoras futuras

- Sin webhook: el estado se actualiza cuando el cliente lo consulta.
- Si la pasarela no responde, la compra queda `PENDING` con el stock reservado.
- Las compras creadas y nunca pagadas no liberan el stock automáticamente.
- La API no tiene autenticación ni límite de peticiones.
- La base vive en la misma instancia y no tiene copias de seguridad automáticas.
