# Logistics Automation Backend Service

A production-grade backend service for **logistics document processing, shipment validation, and compliance reporting** — built with NestJS and designed around a modular, AI-ready architecture.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture Overview](#architecture-overview)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Live Demo via ngrok](#live-demo-via-ngrok)
- [Getting Started](#getting-started)
- [Docker Compose Quick Start](#docker-compose-quick-start)
- [Running the Project](#running-the-project)
- [Testing](#testing)
- [Project Structure](#project-structure)

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Runtime** | Node.js | 24.x |
| **Framework** | NestJS | 11.x |
| **Language** | TypeScript | 5.7 |
| **Database** | PostgreSQL | 14+ |
| **ORM** | TypeORM | 1.x |
| **API Docs** | Swagger (OpenAPI) | via `@nestjs/swagger` |
| **Testing** | Jest | 30.x |
| **Config** | `@nestjs/config` | `.env` support |

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      NestJS Application                     │
├─────────────────────────────────────────────────────────────┤
│  AppController (GET /)  →  Serves testing dashboard UI      │
├─────────────────────────────────────────────────────────────┤
│  ShipmentModule                                             │
│  ├── ShipmentController    REST endpoints for CRUD,         │
│  │                         validation, reports, bulk import  │
│  ├── ShipmentService       Business logic & orchestration   │
│  └── ShipmentValidation    10 compliance validation rules   │
│       Service                                               │
├─────────────────────────────────────────────────────────────┤
│  AIModule                                                   │
│  └── ClassifierService     NLP/AI HS Code classification    │
│                            (mock LLM — production-ready     │
│                             interface)                       │
├─────────────────────────────────────────────────────────────┤
│  TypeORM  →  PostgreSQL                                     │
│  Auto-migration on startup (migrationsRun: true)            │
└─────────────────────────────────────────────────────────────┘
```

The **ClassifierService** simulates an LLM-based HS Code classifier using keyword matching. It is architecturally separated from domain logic via `LlmClient` interface, so swapping in a real LLM provider (OpenAI, Gemini, etc.) requires only implementing the interface — no changes to ShipmentService or controllers.

---

## Database Schema

The application uses **PostgreSQL** with 3 tables, managed by TypeORM migrations that run automatically on startup.

### `shipment`

Main table storing cargo/shipment records.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `SERIAL` | PRIMARY KEY | Auto-increment ID |
| `shipment_reference` | `VARCHAR` | NOT NULL, UNIQUE | Unique shipment identifier |
| `exporter` | `VARCHAR` | nullable | Exporting company name |
| `importer` | `VARCHAR` | nullable | Importing company name |
| `invoice_number` | `VARCHAR` | nullable | Commercial invoice reference |
| `invoice_value` | `DECIMAL(15,2)` | nullable | Monetary value of goods |
| `currency` | `VARCHAR` | nullable | Currency code (USD, EUR, etc.) |
| `goods_description` | `TEXT` | nullable | Description of cargo contents |
| `hs_code` | `VARCHAR` | nullable | Harmonized System tariff code |
| `country_of_origin` | `VARCHAR` | nullable | Country where goods were produced |
| `gross_weight` | `DECIMAL(12,3)` | nullable | Total weight including packaging (kg) |
| `net_weight` | `DECIMAL(12,3)` | nullable | Weight of goods only (kg) |
| `number_of_packages` | `INTEGER` | nullable | Total package count |
| `container_number` | `VARCHAR` | nullable | ISO 6346 container ID |
| `bill_of_lading_number` | `VARCHAR` | nullable | B/L document reference |
| `packaging_type` | `VARCHAR` | nullable | Type of packaging used |
| `ispm15_certified` | `BOOLEAN` | nullable | ISPM 15 wood packaging certification |
| `arrival_date` | `TIMESTAMPTZ` | nullable | Expected arrival date |
| `current_status` | `VARCHAR` | NOT NULL, DEFAULT 'PENDING' | Status: PENDING, VALIDATED, VALIDATED_WITH_WARNINGS, FAILED_VALIDATION |

### `validation_issue`

Stores validation problems found during compliance checks.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `SERIAL` | PRIMARY KEY | Auto-increment ID |
| `shipmentId` | `INTEGER` | NOT NULL, FK → shipment(id) ON DELETE CASCADE | Parent shipment |
| `issue_type` | `VARCHAR` | NOT NULL | Issue category code |
| `severity` | `VARCHAR` | NOT NULL, CHECK IN (low, medium, high, critical) | Issue severity level |
| `field_involved` | `VARCHAR` | nullable | The specific field with the issue |
| `explanation` | `TEXT` | NOT NULL | Human-readable description |
| `suggested_action` | `TEXT` | NOT NULL | Recommended corrective action |

### `audit_log`

Immutable trail of all actions performed on a shipment.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `SERIAL` | PRIMARY KEY | Auto-increment ID |
| `shipmentId` | `INTEGER` | NOT NULL, FK → shipment(id) ON DELETE CASCADE | Parent shipment |
| `timestamp` | `TIMESTAMPTZ` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | When the action occurred |
| `action` | `VARCHAR` | NOT NULL | Action type (CREATE, DOCUMENT_INGEST, VALIDATE, BULK_IMPORT) |
| `actor` | `VARCHAR` | NOT NULL | Who performed the action (user/system) |
| `details` | `TEXT` | nullable | Additional context |

### ER Diagram

```
┌──────────────────────┐       ┌─────────────────────┐
│      shipment        │       │  validation_issue    │
├──────────────────────┤       ├─────────────────────┤
│ id (PK)              │──┐    │ id (PK)             │
│ shipment_reference   │  │    │ shipmentId (FK)     │──┐
│ exporter             │  ├───>│ issue_type          │  │
│ importer             │  │    │ severity            │  │
│ ...                  │  │    │ field_involved      │  │
│ current_status       │  │    │ explanation         │  │
└──────────────────────┘  │    │ suggested_action    │  │
                          │    └─────────────────────┘  │
                          │                             │
                          │    ┌─────────────────────┐  │
                          │    │     audit_log        │  │
                          │    ├─────────────────────┤  │
                          │    │ id (PK)             │  │
                          └───>│ shipmentId (FK)     │──┘
                               │ timestamp           │
                               │ action              │
                               │ actor               │
                               │ details             │
                               └─────────────────────┘
```

---

## API Reference

Base URL: `http://localhost:3000`

Interactive Swagger documentation is available at: `http://localhost:3000/api-docs`

### Shipment Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/shipments` | Create a new shipment |
| `GET` | `/shipments` | List all shipments |
| `GET` | `/shipments/:id` | Get shipment details by ID |
| `POST` | `/shipments/:id/documents` | Ingest document data into a shipment |
| `POST` | `/shipments/:id/validate` | Run validation rules on a shipment |
| `GET` | `/shipments/:id/issues` | Get validation issues for a shipment |
| `GET` | `/shipments/:id/readiness-report` | Get compliance readiness report |
| `GET` | `/shipments/:id/audit-log` | Get audit trail for a shipment |
| `POST` | `/shipments/:id/suggest-hs-code` | AI-assisted HS Code suggestion |
| `POST` | `/shipments/bulk-import` | Bulk import shipments from CSV data |
| `GET` | `/shipments/download-template` | Download CSV template file |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Testing dashboard UI |

---

### Prerequisites

- **Node.js** ≥ 18.x
- **PostgreSQL** ≥ 14.x (running and accessible)
- **npm** or **yarn**
- **Docker Desktop** or Docker Engine with Docker Compose, if using the quick start below

### 1. Clone the repository

```bash
git clone <repository-url>
cd nodejs
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root (or set environment variables):

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password
DB_DATABASE=postgres
PORT=3000
```

> **Note:** The database tables are created automatically on startup via TypeORM migrations. No manual SQL execution is needed.

### 4. Verify PostgreSQL is running

```bash
# macOS (Homebrew)
brew services start postgresql

# Or check status
pg_isready
```

---

## Docker Compose Quick Start

This starts both the NestJS backend and PostgreSQL locally:

```bash
docker compose up --build
```

After startup:

```text
Dashboard: http://localhost:3000
Swagger:   http://localhost:3000/api-docs
Database:  localhost:5432
```

Useful commands:

| Command | Description |
|---------|-------------|
| `docker compose up --build` | Build and start backend + PostgreSQL |
| `docker compose up -d --build` | Start in the background |
| `docker compose logs -f backend` | Follow backend logs |
| `docker compose down` | Stop containers |
| `docker compose down -v` | Stop containers and delete the local database volume |
| `docker compose --profile public up --build` | Start backend + PostgreSQL + ngrok public tunnel |

The compose setup uses these defaults:

| Variable | Value |
|----------|-------|
| `DB_HOST` | `postgres` |
| `DB_PORT` | `5432` |
| `DB_USERNAME` | `postgres` |
| `DB_PASSWORD` | `postgres` |
| `DB_DATABASE` | `logistics` |
| `PORT` | `3000` |

---

## Running the Project

### Development (with hot-reload)

```bash
npm run start:dev
```

Server starts at `http://localhost:3000/`

### Production build

```bash
npm run build
npm run start:prod
```

### Available scripts

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Development server with file watching |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run start:prod` | Run compiled production build |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |

---

## Testing

### Run all tests

```bash
npm run test
```

### Run tests in watch mode

```bash
npm run test:watch
```

### Run with coverage

```bash
npm run test:cov
```

### Test suites included

| Test File | Coverage |
|-----------|----------|
| `shipment.validation.service.spec.ts` | 10 validation rules (missing fields, HS code format, weight checks, container format, ISPM-15, duplicates, date validation) |
| `classifier.service.spec.ts` | AI/NLP classification engine (keyword matching, confidence scoring, fallback behavior) |
| `app.controller.spec.ts` | Root controller and health check |

---

## Project Structure

```
src/
├── main.ts                          # Application bootstrap + Swagger setup
├── app.module.ts                    # Root module (TypeORM, Config, modules)
├── app.controller.ts                # Serves dashboard UI at GET /
├── app.view.ts                      # Dashboard HTML/CSS/JS template
├── app.service.ts                   # Root service
│
├── shipment/                        # Shipment domain module
│   ├── shipment.module.ts           # Module declaration
│   ├── shipment.controller.ts       # REST API endpoints
│   ├── shipment.service.ts          # Business logic (CRUD, ingest, import)
│   ├── shipment.validation.service.ts   # 10 compliance validation rules
│   ├── shipment.validation.service.spec.ts  # Unit tests
│   ├── dto/
│   │   └── create-shipment.dto.ts   # Data Transfer Object
│   ├── entities/
│   │   ├── shipment.entity.ts       # Shipment TypeORM entity
│   │   ├── validation-issue.entity.ts   # ValidationIssue entity
│   │   └── audit-log.entity.ts      # AuditLog entity
│   └── models/
│       └── readiness-report.model.ts    # ReadinessReport response model
│
├── ai/                              # AI/NLP classification module
│   ├── ai.module.ts                 # Module declaration
│   ├── classifier.service.ts        # Mock LLM HS Code classifier
│   ├── classifier.service.spec.ts   # Unit tests
│   ├── interfaces/
│   │   └── llm-client.interface.ts  # LLM client abstraction
│   └── models/
│       └── hs-classification-result.model.ts  # Classification result type
│
└── migrations/
    └── 1720239281000-CreateShipmentTables.ts  # Database migration
```

---

## Validation Rules

The `ShipmentValidationService` checks shipments against 10 business rules:

| # | Rule | Severity | Fields |
|---|------|----------|--------|
| 1 | Missing required fields (exporter, importer, invoice) | high | exporter, importer, invoice_number, invoice_value |
| 2 | Invalid HS Code format | high | hs_code |
| 3 | Missing country of origin | medium | country_of_origin |
| 4 | Net weight exceeds gross weight | critical | gross_weight, net_weight |
| 5 | Invalid container number (ISO 6346) | medium | container_number |
| 6 | Wood packaging without ISPM-15 certificate | high | ispm15_certified |
| 7 | Duplicate shipment reference | critical | shipment_reference |
| 8 | Negative or zero invoice value | high | invoice_value |
| 9 | Missing bill of lading | medium | bill_of_lading_number |
| 10 | Arrival date too far in the past (>30 days) | low | arrival_date |

---

