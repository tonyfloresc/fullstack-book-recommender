<div align="center">

# 📚 Book Recommender

**A full-stack web app to discover books, like your favorites and find which libraries have them.**

React 19 SPA · Spring Boot 4 REST API · MySQL · JWT authentication · Role-based access

![Java](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.0-6DB33F?logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-JWT-6DB33F?logo=springsecurity&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?logo=mysql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-Swagger_UI-85EA2D?logo=swagger&logoColor=black)

</div>

---

## Overview

Book Recommender is a team capstone project built in 2026 by five developers. Readers sign up, browse the catalog through curated carousels (*Most Popular*, *New Books*, *My Likes*), like books, and open a book to see its synopsis and the libraries where it's available, with a direct link to Google Maps. Administrators manage the catalog: they create and edit books (with cover image upload), manage libraries, and assign books to libraries.

The project was first built as two separate repositories (frontend and backend) and later merged into this monorepo, **keeping the full commit history of both**.

## Screenshots

<!-- Drop the images into docs/screenshots/ with these exact names -->

| Sign in | Home |
|---|---|
| ![Sign in](docs/screenshots/01-login.png) | ![Home](docs/screenshots/02-home.png) |
| **Book details & libraries** | **Admin – Books** |
| ![Book details](docs/screenshots/03-book-details.png) | ![Admin books](docs/screenshots/04-admin-books.png) |
| **Admin – Book form** | **Admin – Libraries** |
| ![Book form](docs/screenshots/05-book-form.png) | ![Libraries](docs/screenshots/06-libraries.png) |

<details>
<summary><b>API documentation (Swagger UI)</b></summary>

![Swagger UI](docs/screenshots/07-swagger.png)

</details>

## Features

**For readers (`USER`)**
- Sign up and sign in with JWT-based, stateless authentication (passwords hashed with BCrypt).
- Home page with carousels for **Most Popular** (top 15 by likes), **New Books** and **My Likes**.
- Like / unlike books with optimistic UI updates. Popular lists refresh automatically.
- Book detail modal with synopsis and the libraries that carry the book, each one linked to Google Maps.
- "View all" pages with client-side search (accent-insensitive) and pagination.

**For administrators (`ADMIN`)**
- Full book CRUD with **cover image upload** (multipart, up to 5 MB).
- Assign a book to several libraries at once with a multi-select.
- Full library CRUD in a searchable PrimeReact DataTable.
- Confirmation dialogs and toast notifications for destructive actions.

**Under the hood**
- Role-based access enforced on **both sides**: `@PreAuthorize` on the API and protected routes in React.
- Interactive API documentation with **OpenAPI / Swagger UI**.
- Centralized error handling with a global exception handler and request validation (Jakarta Validation).
- Structured logging with **Log4j2** (rolling files by size and date).

## Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 7, React Router 7, Tailwind CSS 4, PrimeReact, Headless UI, Axios, React Hook Form, React Toastify, jwt-decode |
| **Backend** | Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security, JJWT, Jakarta Validation, springdoc-openapi, Log4j2, Lombok |
| **Database** | MySQL |
| **Tooling** | Maven Wrapper, npm, ESLint, Git / GitHub (feature branches and pull requests) |

## Architecture

```mermaid
flowchart LR
    U([Browser]) --> F["React SPA<br/>Vite · localhost:5173"]
    F -- "REST / JSON<br/>Authorization: Bearer JWT" --> B["Spring Boot API<br/>localhost:8080"]
    B -- "Spring Data JPA<br/>Hibernate" --> D[(MySQL)]
    B -- "multipart upload" --> S["Cover images<br/>(/uploads)"]
    F -.->|loads covers| S
```

### Authentication flow

```mermaid
sequenceDiagram
    participant UI as React app
    participant API as Spring Boot API
    participant DB as MySQL
    UI->>API: POST /api/auth/login {email, password}
    API->>DB: Find user by email
    API->>API: Verify BCrypt hash, sign JWT (HS256) with role + user id
    API-->>UI: { token }
    UI->>UI: Store token, decode role for protected routes
    UI->>API: Request with Authorization: Bearer token
    API->>API: JwtAuthFilter validates token and fills SecurityContext
    API-->>UI: 200 OK, or 403 if @PreAuthorize denies the role
```

## Data model

The domain has **two many-to-many relationships**, each mapped with its own join table:

```mermaid
erDiagram
    USERS ||--o{ USER_BOOK : likes
    BOOKS ||--o{ USER_BOOK : "liked by"
    BOOKS ||--o{ LIBRARY_BOOK : "available in"
    LIBRARIES ||--o{ LIBRARY_BOOK : holds

    USERS {
        bigint id PK
        varchar name
        varchar last_name
        varchar email UK
        varchar password "BCrypt hash"
        varchar roles "USER or ADMIN"
    }
    BOOKS {
        int book_id PK
        varchar title
        varchar author
        varchar genre
        varchar description
        varchar published_date
        varchar added_date
        varchar image "cover path"
    }
    LIBRARIES {
        bigint id PK
        varchar name
        varchar address
    }
    USER_BOOK {
        int book_id FK
        bigint user_id FK
    }
    LIBRARY_BOOK {
        int book_id FK
        bigint library_id FK
    }
```

How the relationships are implemented:
- **Book ↔ Library** (`library_book`) and **Book ↔ User likes** (`user_book`) use `@ManyToMany` + `@JoinTable`, with `Book` as the owning side.
- Each join table has a **unique constraint** on its pair of foreign keys, so a book can't be linked to the same library, or liked by the same user, twice.
- Helper methods (`addLibrary`, `removeLibrary`, `addLikes`, `removeLikes`) keep **both sides of each association in sync** in memory.
- Infinite JSON recursion is avoided with `@JsonManagedReference` / `@JsonBackReference`.
- Relationship-aware **JPQL queries** power the main views: top 15 by `size(b.likes)`, and a user's liked books through `JOIN b.likes`.

## API reference

Full interactive docs at **`http://localhost:8080/swagger-ui.html`** once the backend is running.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create an account and receive a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/books` | Public | List all books with their libraries and likes |
| `GET` | `/api/books/{bookId}` | Public | Get one book |
| `GET` | `/api/books/newest` | Public | Books ordered by date added |
| `GET` | `/api/books/recent-limited` | Public | 15 most recently added books |
| `GET` | `/api/books/most-liked` | Public | Top 15 most-liked books |
| `POST` | `/api/books` | Admin | Create a book (multipart: cover image, fields, `libraryIds`) |
| `PUT` | `/api/books/{bookId}` | Admin | Update a book (cover optional) |
| `DELETE` | `/api/books/{bookId}` | Admin | Delete a book |
| `POST` | `/api/books/{bookId}/{libId}` | Admin | Link a library to a book |
| `DELETE` | `/api/books/{bookId}/{libId}` | Admin | Unlink a library from a book |
| `POST` | `/api/books/collection/{bookId}` | Admin | Link several libraries (`?libraryIds=1,2,3`) |
| `POST` | `/api/books/likes/{bookId}/{userId}` | User | Like a book |
| `DELETE` | `/api/books/likes/{bookId}/{userId}` | User | Remove a like |
| `GET` | `/api/books/me/likes` | User | Books liked by the signed-in user |
| `GET` | `/api/libraries` | Public | List libraries |
| `GET` | `/api/libraries/{id}` | Public | Get one library |
| `POST` | `/api/libraries` | Admin | Create a library |
| `PUT` | `/api/libraries/{id}` | Admin | Update a library |
| `DELETE` | `/api/libraries/{id}` | Admin | Delete a library |
| `POST` | `/api/libraries/{libId}/{bookId}` | Admin | Add a book to a library |
| `DELETE` | `/api/libraries/{libId}/{bookId}` | Admin | Remove a book from a library |

## Getting started

### Prerequisites
- **JDK 21**
- **Node.js** 20.19+ or 22.12+ (required by Vite 7)
- **MySQL** 8 or newer, running on `localhost:3306`

### 1. Clone the repository
```bash
git clone https://github.com/tonyfloresc/fullstack-book-recommender.git
cd fullstack-book-recommender
```

### 2. Start the backend
```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```
On first run the database `capston` is created automatically and Hibernate generates the tables. The API is ready when the log shows `Started BookApplication`.

The default configuration connects as `root` with an **empty password**. If your MySQL user is different, override it without editing any file:
```bash
SPRING_DATASOURCE_USERNAME=myuser SPRING_DATASOURCE_PASSWORD=mypassword ./mvnw spring-boot:run
```

### 3. Start the frontend
In a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. The frontend reads the API URL from `frontend/.env` (`VITE_API_URL=http://localhost:8080/api`).

### 4. Create an admin user
Sign up from the app (new accounts get the `USER` role), then promote your account:
```sql
UPDATE users SET roles = 'ADMIN' WHERE email = 'you@example.com';
```
Log out and sign in again so the new role is included in your token.

### Configuration

| Property (`application.properties`) | Default | Environment override |
|---|---|---|
| `spring.datasource.url` | `jdbc:mysql://localhost:3306/capston?createDatabaseIfNotExist=true` | `SPRING_DATASOURCE_URL` |
| `spring.datasource.username` / `password` | `root` / *(empty)* | `SPRING_DATASOURCE_USERNAME` / `SPRING_DATASOURCE_PASSWORD` |
| `app.jwt.secret` | demo key | `APP_JWT_SECRET` |
| `app.jwt.expiration-ms` | `9999999990` | `APP_JWT_EXPIRATIONMS` |
| `app.upload-dir` | `src/main/resources/static/uploads` | `APP_UPLOADDIR` |

> ⚠️ The JWT secret in the repository is a demo value for local development. Use your own `APP_JWT_SECRET` in any real deployment.

## Project structure

```
.
├── backend/                         # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/capstone/book/
│       ├── configuration/           # Security, CORS, Swagger
│       ├── controller/              # Auth, Book and Library endpoints
│       ├── dto/                     # Request / response objects
│       ├── exception/               # Custom exceptions + global handler
│       ├── jwt/                     # Token generation and request filter
│       ├── model/                   # JPA entities: Book, Library, User
│       ├── repository/              # Spring Data JPA + JPQL queries
│       └── service/                 # Business logic
└── frontend/                        # React + Vite SPA
    └── src/
        ├── BookRecommenderComponents/   # Carousels, forms, tables, admin views
        ├── Components/              # Layout, Home and Error pages
        ├── conecctions/             # Axios API clients
        ├── pages/Login/             # Sign in / Sign up
        ├── utils/                   # ProtectedRoute and JWT helpers
        └── router.jsx               # Route tree with role guards
```

## Roadmap

- [ ] Docker Compose for a one-command setup (MySQL + API + web)
- [ ] Unit and integration tests (JUnit, MockMvc, React Testing Library)
- [ ] Server-side search and pagination (the `BookRepository.search` query is already in place)
- [ ] Cloud storage for cover images (S3 / Cloudinary)
- [ ] Public deployment

## Team

| Name | GitHub | Main focus |
|---|---|---|
| Dorian Arce Vázquez | [@DorianAV](https://github.com/DorianAV) | Backend lead: API, security, integration |
| Cuauhtémoc Villalba Padrón | [@cuauhvip07](https://github.com/cuauhvip07) | Frontend |
| Alejandra Barraza Maiz | — | Frontend |
| Manuel | — | Backend |
| Luis Antonio Flores Camacho | [@tonyfloresc](https://github.com/tonyfloresc) | Frontend |

<!-- TODO: add GitHub handles for Alejandra and Manuel (and Manuel's full name) -->

### My contributions
- Built the first version of the **Home page** and the **navigation bar** (React + CSS), the main screens users see after signing in.
- Wired the Home page into the app's layout and routes (`Layout.jsx`, `router.jsx`).
- Refactored the Home page and navbar styles into reusable CSS classes and polished the final UI.
- Merged the frontend and backend repositories into this monorepo, preserving the full commit history, and wrote the project documentation.
