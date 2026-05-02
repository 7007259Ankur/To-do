# 🚀 Fast Docker GraphQL App

This project contains a **FastAPI backend + frontend**, fully containerized using Docker.
You can run the entire app without installing Python, Node, or any dependencies.

---

## 📦 Prerequisites

* Install **Docker Desktop**
* Ensure Docker is running

---

## ⚡ Run the App (Recommended Way)

### 1. Create `docker-compose.yml`

```yaml
version: '3.8'

services:
  backend:
    image: ankur7753/todo-backend:v1
    ports:
      - "8000:8000"

  frontend:
    image: ankur7753/todo-frontend:v1
    ports:
      - "8080:80"
    depends_on:
      - backend
```

---

### 2. Start the application

```bash
docker-compose up
```

---

### 3. Access the app

* Frontend → http://localhost:8080
* Backend API → http://localhost:8000

---

## 🛑 Stop the app

```bash
docker-compose down
```

---

## 🔄 Updating to New Version

If a new version is pushed:

```bash
docker-compose pull
docker-compose up
```

---

## 🧱 Project Architecture

```
Frontend (Nginx)  →  Backend (FastAPI)
        |                    |
     Port 8080          Port 8000
```

---

## 📦 Alternative: Run Without Docker Compose

### Backend

```bash
docker run -p 8000:8000 ankur7753/todo-backend:v1
```

### Frontend

```bash
docker run -p 8080:80 ankur7753/todo-frontend:v1
```

---

## 📁 Offline Setup (No Internet)

### 1. Load images

```bash
docker load -i backend.tar
docker load -i frontend.tar
```

### 2. Run using Docker Compose

```bash
docker-compose up
```

---

## ⚠️ Notes

* No need to install Python, Node, or dependencies
* Docker handles everything
* Make sure ports **8000** and **8080** are free

---

## 🧠 Summary

* `docker-compose up` → start everything
* `docker-compose down` → stop everything
* Images are pulled from Docker Hub automatically

---


Backend:
docker run -p 8000:8000 ankur7753/todo-backend:v1
Frontend:
docker run -p 8080:80 ankur7753/todo-frontend:v1

services:
  backend:
    image: ankur7753/todo-backend:v1
    ports:
      - "8000:8000"

  frontend:
    image: ankur7753/todo-frontend:v1
    ports:
      - "8080:80"



docker-compose up      

## 👨‍💻 Author

Ankur Gupta
