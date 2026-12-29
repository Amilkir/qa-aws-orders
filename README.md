# API de órdenes: proyecto de QA con AWS

API serverless de práctica, con pruebas automatizadas en Playwright y TypeScript.

## Uso

Requiere Node.js en su versión LTS y Docker.

```bash
npm install
npm run db:start  # levanta DynamoDB Local en Docker
npm test          # levanta la API y corre las pruebas
npm run report    # abre el reporte HTML
npm start         # deja la API corriendo en http://localhost:3000
npm run db:stop   # apaga la base y borra los datos
```

## Endpoints

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/health` | 200 |
| POST | `/orders` | 201, o 400 si los datos no son válidos |
| GET | `/orders/{id}` | 200, o 404 si no existe |

Reglas de `POST /orders`: `product` es un texto obligatorio y `quantity` es un
número entero mayor que 0.

## Etapas

- [x] 1. API y pruebas en local
- [x] 2. Guardar las órdenes en DynamoDB Local
- [ ] 3. Desplegar en AWS con Lambda, API Gateway y DynamoDB
- [ ] 4. Correr las pruebas en GitHub Actions y guardar el reporte en S3
- [ ] 5. Provocar un error e investigarlo en CloudWatch
