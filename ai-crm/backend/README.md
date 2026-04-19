# FastAPI + LangGraph + PostgreSQL

This backend now includes a real persistence layer for submitted HCP interactions.

## Stack

- `FastAPI` for API endpoints
- `Pydantic` for request and response schemas
- `SQLAlchemy` for ORM/database access
- `PostgreSQL` as the default database
- `psycopg` as the PostgreSQL driver

## Environment

Create a `.env` or export the database URL before running the backend:

```bash
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/ai_crm
```

You can also point `DATABASE_URL` to MySQL later by changing only the connection string and
installing the appropriate SQLAlchemy driver, but this scaffold defaults to PostgreSQL.

## Install

```bash
pip install -r backend/requirements.txt
```

## Run

```bash
uvicorn app.main:app --reload
```

## Endpoints

- `GET /health` - healthcheck with database label
- `GET /agent/role` - LangGraph role and tool catalog
- `POST /agent/log-interaction` - mock extraction/orchestration endpoint
- `POST /interactions` - save a submitted HCP interaction to PostgreSQL
- `GET /interactions` - list previously saved submissions

## LangGraph tool model

- `Log Interaction`: converts rep notes into structured interaction data.
- `Edit Interaction`: supports correcting previously captured data.
- `HCP Lookup`: resolves HCP identity against CRM data.
- `Compliance Guard`: validates required and policy-sensitive fields.
- `Next Best Action`: recommends follow-up tasks.
- `Content Matcher`: suggests approved materials or samples.
