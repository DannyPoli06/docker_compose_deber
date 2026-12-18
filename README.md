# Aplicaciones Distribuidas — Tarea Semana 11

Aplicación web CRUD de **Solicitudes de Contacto** orquestada con Docker Compose en cuatro contenedores: frontend web, API REST en Bun/Express, base de datos MySQL 8.0 primaria y réplica MySQL 8.0 en modo solo lectura con replicación basada en GTID.

## Pasos para ejecutar

Partiendo de la carpeta extraída del proyecto:

1. Levantar los cuatro contenedores (construye las imágenes y espera a que todos los servicios y la replicación estén listos):

```sh
docker compose up -d --wait
```

2. Crear el esquema de la base de datos en el contenedor primario (la creación de la tabla se replica automáticamente en la réplica):

```sh
docker compose exec mysql-primary mysql -u root -psecret -e "source /db/schema.sql"
```

3. Acceder a la aplicación:
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:8080/api/contact_requests`

## API

URL base: `http://localhost:8080`

| Metodo | Ruta | Cuerpo (ejemplo) | Respuesta |
|--------|------|------------------|-----------|
| POST | `/api/contact_requests` | `{"name": "Ana Lopez", "email": "ana@example.com"}` | `201` + objeto (nueva solicitud) |
| GET | `/api/contact_requests` | --- | `200` + lista de solicitudes |
| GET | `/api/contact_requests/1` | --- | `200` + objeto (solicitud) |
| PUT | `/api/contact_requests/1` | `{"name": "Ana Maria", "email": "ana.maria@example.com"}` | `200` + objeto (solicitud actualizada) |
| DELETE | `/api/contact_requests/1` | --- | `204` (solicitud eliminada) |

## Verificar datos en la base principal

```sh
docker compose exec mysql-primary mysql -u root -psecret mydb -e "SELECT * FROM contact_requests;"
```

## Verificar datos en la replica

```sh
docker compose exec mysql-replica mysql -u root -psecret mydb -e "SELECT * FROM contact_requests;"
```

Para comprobar además el estado de la replicación (`Replica_IO_Running: Yes` y `Replica_SQL_Running: Yes`):

```sh
docker compose exec mysql-replica mysql -u root -psecret -e "SHOW REPLICA STATUS\G"
```

## Arquitectura

| Contenedor | Imagen | Tecnologia | Puerto expuesto |
|------------|--------|------------|-----------------|
| `frontend` | imagen propia (`nginx:alpine`) | HTML/CSS/JS + Nginx | `3000` |
| `backend` | imagen propia (`oven/bun:1`) | Bun + Express (TypeScript) | `8080` |
| `mysql-primary` | `mysql:8.0` | MySQL 8.0 (primaria) | `3308` |
| `mysql-replica` | `mysql:8.0` | MySQL 8.0 (replica) | `3307` |

## Detener y limpiar

```sh
docker compose down -v
```
