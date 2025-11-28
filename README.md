# Primetrade API + React Frontend

FastAPI backend with JWT auth and role-based access, Postgres via Docker, and a React (Vite) frontend for testing APIs.

Getting Started (Local)

1) Create a virtualenv and install dependencies

```powershell
python -m venv .venv; .\.venv\Scripts\Activate.ps1; pip install -r requirements.txt
```

2) Configure environment
- Create `.env` in project root. Examples:
	- For local (Docker Postgres running):
		- `DATABASE_URL=postgresql+psycopg2://primetrade:primetrade@127.0.0.1:5434/primetrade`
		- `SECRET_KEY=replace-with-long-random`
		- `ACCESS_TOKEN_EXPIRE_MINUTES=10080`

3) Run backend (without Docker)

```powershell
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8080
```

4) Run the React frontend (Vite dev server)

```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. By default, the frontend calls `http://localhost:8080/api/v1`. Override with `VITE_API_URL` if needed.

Docker Deployment

```powershell
docker compose build
docker compose up
```
- API: `http://localhost:8080`
- Docs: `http://localhost:8080/docs`
- Postgres: host `localhost:5434` (container `db:5432`)

Authentication Flow
- Register: `POST /api/v1/auth/register`
- Login (token): `POST /api/v1/auth/token` (form fields `username`, `password`)
- Current user: `GET /api/v1/users/me` (requires `Authorization: Bearer <token>`)

Tasks CRUD
- Create task: `POST /api/v1/tasks`
- List my tasks: `GET /api/v1/tasks`
- Get task by id: `GET /api/v1/tasks/{task_id}`
- Update task: `PUT /api/v1/tasks/{task_id}`
- Delete task: `DELETE /api/v1/tasks/{task_id}`
- Admin list all tasks (optional): `GET /api/v1/admin/tasks` (admin role required)

Headers
- Authenticated endpoints require: `Authorization: Bearer <token>`
- JSON requests: `Content-Type: application/json`
- Token endpoint requires: `Content-Type: application/x-www-form-urlencoded`

Frontend
- React 18 + Vite + Bootstrap. Pages: Login, Register, Dashboard.
- Store token in `localStorage`; logout clears it.

Scalability Notes
- JWT HS256 with long `SECRET_KEY`.
- Use Postgres connection pooling; set worker count appropriately for Uvicorn/Gunicorn.
- Consider rate limiting and Redis cache. Add reverse proxy (NGINX) and container orchestration (Kubernetes) for scaling.

Project Layout
- Backend: `backend/app`
- Frontend: `frontend/`
- Docker: `docker-compose.yml`, `backend/Dockerfile`
- Postman: `postman_collection.json`
