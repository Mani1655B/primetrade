from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from . import db, schemas, crud, auth, models
from .config import settings


app = FastAPI(title=settings.PROJECT_NAME)


# @app.on_event("startup")
# def on_startup():
#     db.create_db_and_tables()
try:
    db.create_db_and_tables()
except Exception as e:
    # Log and continue; useful if DB isn’t up yet
    print(f"DB init error: {e}")

# Enable CORS for local React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/v1/auth/register", response_model=schemas.UserRead)
def register(user_in: schemas.UserCreate):
    with Session(db.engine) as session:
        existing = crud.get_user_by_email(session, user_in.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        hashed = auth.get_password_hash(user_in.password)
        user = crud.create_user(session, user_in, hashed)
        return schemas.UserRead.from_orm(user)


@app.post("/api/v1/auth/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    with Session(db.engine) as session:
        user = auth.authenticate_user(session, form_data.username, form_data.password)
        if not user:
            raise HTTPException(status_code=401, detail="Incorrect username or password")
        access_token = auth.create_access_token({"sub": user.email})
        return {"access_token": access_token, "token_type": "bearer"}


@app.get("/api/v1/users/me", response_model=schemas.UserRead)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return schemas.UserRead.from_orm(current_user)


@app.post("/api/v1/tasks", response_model=schemas.TaskRead)
def create_task(task_in: schemas.TaskCreate, current_user: models.User = Depends(auth.get_current_user)):
    with Session(db.engine) as session:
        task = crud.create_task(session, current_user.id, task_in)
        return schemas.TaskRead.from_orm(task)


@app.get("/api/v1/tasks", response_model=list[schemas.TaskRead])
def list_tasks(current_user: models.User = Depends(auth.get_current_user)):
    with Session(db.engine) as session:
        if current_user.is_admin:
            tasks = session.exec(select(models.Task)).all()
        else:
            tasks = crud.list_tasks_for_user(session, current_user.id)
        return [schemas.TaskRead.from_orm(t) for t in tasks]


@app.get("/api/v1/tasks/{task_id}", response_model=schemas.TaskRead)
def get_task(task_id: int, current_user: models.User = Depends(auth.get_current_user)):
    with Session(db.engine) as session:
        task = crud.get_task(session, task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task.owner_id != current_user.id and not current_user.is_admin:
            raise HTTPException(status_code=403, detail="Not authorized")
        return schemas.TaskRead.from_orm(task)


@app.put("/api/v1/tasks/{task_id}", response_model=schemas.TaskRead)
def update_task(task_id: int, task_in: schemas.TaskCreate, current_user: models.User = Depends(auth.get_current_user)):
    with Session(db.engine) as session:
        task = crud.get_task(session, task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task.owner_id != current_user.id and not current_user.is_admin:
            raise HTTPException(status_code=403, detail="Not authorized")
        updated = crud.update_task(session, task_id, task_in.dict())
        return schemas.TaskRead.from_orm(updated)


@app.delete("/api/v1/tasks/{task_id}", response_model=schemas.TaskRead)
def delete_task(task_id: int, current_user: models.User = Depends(auth.get_current_user)):
    with Session(db.engine) as session:
        task = crud.get_task(session, task_id)
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        if task.owner_id != current_user.id and not current_user.is_admin:
            raise HTTPException(status_code=403, detail="Not authorized")
        deleted = crud.delete_task(session, task_id)
        return schemas.TaskRead.from_orm(deleted)
