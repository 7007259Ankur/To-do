import strawberry
from typing import List, Optional
from strawberry.types import Info
from . import models, auth, database
from sqlalchemy.orm import Session

@strawberry.type
class UserType:
    id: int
    username: str

@strawberry.type
class TodoType:
    id: int
    title: str
    completed: bool

@strawberry.type
class AuthResponse:
    token: str
    username: str

def get_db(info: Info) -> Session:
    return info.context["db"]

def get_current_user(info: Info) -> Optional[models.User]:
    token = info.context.get("token")
    if not token:
        return None
    payload = auth.decode_access_token(token)
    if not payload:
        return None
    username = payload.get("sub")
    db = get_db(info)
    return db.query(models.User).filter(models.User.username == username).first()

@strawberry.type
class Query:
    @strawberry.field
    def me(self, info: Info) -> Optional[UserType]:
        user = get_current_user(info)
        if user:
            return UserType(id=user.id, username=user.username)
        return None

    @strawberry.field
    def get_todos(self, info: Info) -> List[TodoType]:
        user = get_current_user(info)
        if not user:
            return []
        db = get_db(info)
        todos = db.query(models.Todo).filter(models.Todo.owner_id == user.id).all()
        return [TodoType(id=t.id, title=t.title, completed=t.completed) for t in todos]

@strawberry.type
class Mutation:
    @strawberry.mutation
    def register(self, info: Info, username: str, password: str) -> AuthResponse:
        db = get_db(info)
        existing_user = db.query(models.User).filter(models.User.username == username).first()
        if existing_user:
            raise Exception("Username already exists")
        
        hashed_password = auth.get_password_hash(password)
        user = models.User(username=username, hashed_password=hashed_password)
        db.add(user)
        db.commit()
        db.refresh(user)
        
        token = auth.create_access_token({"sub": user.username})
        return AuthResponse(token=token, username=user.username)

    @strawberry.mutation
    def login(self, info: Info, username: str, password: str) -> AuthResponse:
        db = get_db(info)
        user = db.query(models.User).filter(models.User.username == username).first()
        if not user or not auth.verify_password(password, user.hashed_password):
            raise Exception("Invalid credentials")
        
        token = auth.create_access_token({"sub": user.username})
        return AuthResponse(token=token, username=user.username)

    @strawberry.mutation
    def create_todo(self, info: Info, title: str) -> TodoType:
        user = get_current_user(info)
        if not user:
            raise Exception("Not authenticated")
        db = get_db(info)
        todo = models.Todo(title=title, owner_id=user.id)
        db.add(todo)
        db.commit()
        db.refresh(todo)
        return TodoType(id=todo.id, title=todo.title, completed=todo.completed)

    @strawberry.mutation
    def toggle_todo(self, info: Info, id: int) -> TodoType:
        user = get_current_user(info)
        if not user:
            raise Exception("Not authenticated")
        db = get_db(info)
        todo = db.query(models.Todo).filter(models.Todo.id == id, models.Todo.owner_id == user.id).first()
        if not todo:
            raise Exception("Todo not found")
        todo.completed = not todo.completed
        db.commit()
        db.refresh(todo)
        return TodoType(id=todo.id, title=todo.title, completed=todo.completed)

    @strawberry.mutation
    def delete_todo(self, info: Info, id: int) -> bool:
        user = get_current_user(info)
        if not user:
            raise Exception("Not authenticated")
        db = get_db(info)
        todo = db.query(models.Todo).filter(models.Todo.id == id, models.Todo.owner_id == user.id).first()
        if not todo:
            raise Exception("Todo not found")
        db.delete(todo)
        db.commit()
        return True

schema = strawberry.Schema(query=Query, mutation=Mutation)
