# EthAum.AI Architecture

## Overview
EthAum.AI is a modular monorepo containing a FastAPI backend and a Next.js frontend, designed for high scalability and separation of concerns.

## Structure
- **apps/backend**: FastAPI application serving the API.
- **apps/frontend**: Next.js application for the UI.
- **packages/ai_services**: Isolated AI logic (embeddings, scoring, generation).
- **packages/shared**: Shared utilities and types.

## Tech Stack
- **Backend**: Python 3.11, FastAPI, Pydantic
- **Frontend**: TypeScript, Next.js (App Router), Tailwind CSS
- **Database**: PostgreSQL
- **AI**: FAISS (Vector DB), Open Source Models (HuggingFace/Ollama compatible interactions)

## Development
Run `docker-compose up` to start all services.
