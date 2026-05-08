# Sales Order Management — SalesFlow

A full-stack Sales Order Management application built with **.NET 8 Web API** and **React + Redux Toolkit**.

## Tech Stack

### Backend
- .NET 8 Web API (Clean Architecture)
- Entity Framework Core (Code First + Auto-Migrations)
- SQL Server (LocalDB)
- AutoMapper + DTOs
- Dependency Injection

### Frontend
- React 18 (Functional Components + Hooks)
- Redux Toolkit (state management)
- React Router v6 (navigation)
- Axios (API calls)
- Tailwind CSS v3 (styling)
- Vite (build tool)

## Getting Started

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- SQL Server (LocalDB or full instance)

### Backend

```bash
cd backend/SalesOrderApp
dotnet restore
dotnet run --project SalesOrderApp.API
```

The API will start on `http://localhost:5119`. Swagger UI is available at `http://localhost:5119/swagger`.

The database is auto-created and seeded on first run via EF Core migrations.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will start on `http://localhost:5173`.

## Features

- **Home Page**: Sortable, searchable grid of all sales orders
- **New Order**: Full form with client selection, auto-populated addresses, dynamic line items
- **Edit Order**: Edit any existing order with pre-filled data
- **Print View**: Clean, print-friendly invoice layout with browser print support
- **Auto-calculations**: Real-time subtotals, GST (10%), discounts, and totals

## Project Structure

```
├── backend/
│   └── SalesOrderApp/
│       ├── SalesOrderApp.API/           # Controllers, Program.cs
│       ├── SalesOrderApp.Application/   # Services, DTOs, Interfaces
│       ├── SalesOrderApp.Domain/        # Entity models
│       └── SalesOrderApp.Infrastructure/ # DbContext, Repositories
├── frontend/
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Page components (Home, SalesOrder, Print)
│       ├── services/       # Axios API layer
│       └── store/          # Redux store + slices
└── database/
    └── init.sql            # Database schema + seed data (optional)
```
