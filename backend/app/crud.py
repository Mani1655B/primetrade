from sqlmodel import Session, select
from . import models, schemas


def create_user(session: Session, user_in: schemas.UserCreate, hashed_password: str):
    user = models.User(email=user_in.email, hashed_password=hashed_password)
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def get_user(session: Session, user_id: int):
    return session.get(models.User, user_id)


def get_user_by_email(session: Session, email: str):
    statement = select(models.User).where(models.User.email == email)
    return session.exec(statement).first()


def create_task(session: Session, owner_id: int, task_in: schemas.TaskCreate):
    task = models.Task(title=task_in.title, description=task_in.description, owner_id=owner_id)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def get_task(session: Session, task_id: int):
    return session.get(models.Task, task_id)


def list_tasks_for_user(session: Session, user_id: int):
    statement = select(models.Task).where(models.Task.owner_id == user_id)
    return session.exec(statement).all()


def update_task(session: Session, task_id: int, data: dict):
    task = session.get(models.Task, task_id)
    if not task:
        return None
    for k, v in data.items():
        setattr(task, k, v)
    session.add(task)
    session.commit()
    session.refresh(task)
    return task


def delete_task(session: Session, task_id: int):
    task = session.get(models.Task, task_id)
    if not task:
        return None
    session.delete(task)
    session.commit()
    return task
