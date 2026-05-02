# Fast-Docker-GraphQL To-Do App

A full-stack To-Do application featuring:
- **Backend:** FastAPI, Strawberry (GraphQL), SQLite, SQLAlchemy, JWT Authentication.
- **Frontend:** Vanilla HTML/CSS/JS (no build steps required).
- **Deployment:** Docker & Docker Compose.

## How to Run

1. **Ensure you have Docker and Docker Compose installed.**
2. **Run the application:**
   ```bash
   docker-compose up --build
   ```
3. **Access the application:**
   - **Frontend:** [http://localhost:8080](http://localhost:8080)
   - **Backend API (GraphQL Playground):** [http://localhost:8000/graphql](http://localhost:8000/graphql)

## Features
- **Authentication:** Register and Login with JWT tokens.
- **Live Updates:** Add, toggle, and delete todos with immediate UI updates.
- **Responsive Design:** Modern and clean UI that works on various screen sizes.
