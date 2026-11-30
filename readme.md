# EventHive API – Event & Ticket Booking Platform

EventHive is a backend REST API for managing events and ticket bookings. It allows users to
register, authenticate, create and manage events, book event tickets, view their bookings, and
cancel bookings.

The application is built with Node.js, Express.js, TypeScript, and PostgreSQL, following a modular
and layered architecture.

## 🌐 Live Deployment

**Live API:** https://eventhieve-api.vercel.app/

**GitHub Repository:** https://github.com/DeveloperMonirBD/eventhive-api

## Technical Interview Videos

1. **Role-Based Authorization (RBAC):**
   [Watch Video](https://drive.google.com/file/d/11-IKKtfSPIy2jJ_PztEZ-MZxL9LjWBwY/view?usp=sharing)

2. **SQL Injection & Parameterized Queries:**
   [Watch Video](https://drive.google.com/file/d/1CcwLb_RXfOfXrpHfvxdowdpZ0Cby-zZh/view?usp=sharing)

## Features

### Authentication

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Role-based authorization
- Protected API routes

### Event Management

- Create new events (Organizer only)
- Retrieve all events
- Search events
- Retrieve a single event
- Update events (Event owner only)
- Delete events (Event owner only)
- Track available seats

### Booking Management

- Book event tickets
- Calculate total booking price automatically
- Prevent booking for past events
- Prevent booking more tickets than available seats
- View personal booking history
- Cancel bookings
- Automatically restore available seats after cancellation

### Additional Features

- Centralized error handling
- Request validation using Zod
- Reusable response utility
- Asynchronous error handling
- PostgreSQL transactions for booking operations
- Parameterized SQL queries

## Tech Stack

| Technology   | Purpose                   |
| ------------ | ------------------------- |
| Node.js      | JavaScript runtime        |
| Express.js 5 | Backend framework         |
| TypeScript   | Type safety               |
| PostgreSQL   | Relational database       |
| NeonDB       | Cloud PostgreSQL hosting  |
| `pg`         | PostgreSQL connection     |
| JWT          | Authentication            |
| bcryptjs     | Password hashing          |
| Zod          | Request validation        |
| dotenv       | Environment configuration |
| tsx          | Development server        |

## Project Architecture

The project follows a modular architecture with four main application layers:

**Route → Controller → Service → Repository**

```text
eventhive-api/
│
├── src/
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   ├── db.ts
│   │   └── env.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── authorizeRole.ts
│   │   ├── globalErrorHandler.ts
│   │   └── validateRequest.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.interface.ts
│   │   │   ├── auth.repository.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   │
│   │   ├── event/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.interface.ts
│   │   │   ├── event.repository.ts
│   │   │   ├── event.route.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.validation.ts
│   │   │
│   │   └── booking/
│   │       ├── booking.controller.ts
│   │       ├── booking.interface.ts
│   │       ├── booking.repository.ts
│   │       ├── booking.route.ts
│   │       ├── booking.service.ts
│   │       └── booking.validation.ts
│   │
│   ├── types/
│   │   ├── express.d.ts
│   │   └── index.ts
│   │
│   └── utils/
│       ├── AppError.ts
│       ├── catchAsync.ts
│       └── sendResponse.ts
│
├── postman/
│   └── EventHive-API.postman_collection.json
│
├── .env
├── .env.example
├── .gitignore
├── eventhive-erd.drawio
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

### Layer Responsibilities

- **Route:** Defines API endpoints and applies middleware.
- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains application business logic.
- **Repository:** Handles PostgreSQL database operations.
- **Middleware:** Handles authentication, authorization, validation, and errors.
- **Utils:** Provides reusable helper functions.

## Database Schema

EventHive uses PostgreSQL with three main tables.

### Users

Stores user account information.

| Column     | Description           |
| ---------- | --------------------- |
| id         | Primary key           |
| name       | User's name           |
| email      | Unique email address  |
| password   | Hashed password       |
| role       | attendee or organizer |
| is_active  | Account status        |
| created_at | Account creation time |
| updated_at | Last update time      |

### Events

Stores event information.

| Column          | Description              |
| --------------- | ------------------------ |
| id              | Primary key              |
| title           | Event title              |
| description     | Event description        |
| category        | Event category           |
| date            | Event date and time      |
| location        | Event location           |
| total_seats     | Total available capacity |
| available_seats | Remaining seats          |
| price           | Ticket price             |
| organizer_id    | Event creator's user ID  |
| created_at      | Creation time            |
| updated_at      | Last update time         |

### Bookings

Stores ticket booking information.

| Column         | Description            |
| -------------- | ---------------------- |
| id             | Primary key            |
| event_id       | References events      |
| attendee_id    | References users       |
| tickets_booked | Number of tickets      |
| total_price    | Total booking price    |
| status         | confirmed or cancelled |
| created_at     | Booking creation time  |
| updated_at     | Last update time       |

### Relationships

- One user can create multiple events.
- One event belongs to one organizer.
- One user can have multiple bookings.
- One event can have multiple bookings.
- Deleting an event cascades its related booking records.

## API Endpoints

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication APIs

| Method | Endpoint       | Access | Description         |
| ------ | -------------- | ------ | ------------------- |
| POST   | `/auth/signup` | Public | Register a new user |
| POST   | `/auth/login`  | Public | Login user          |

### Event APIs

| Method | Endpoint      | Access    | Description      |
| ------ | ------------- | --------- | ---------------- |
| POST   | `/events`     | Organizer | Create an event  |
| GET    | `/events`     | Public    | Get all events   |
| GET    | `/events/:id` | Public    | Get single event |
| PATCH  | `/events/:id` | Organizer | Update own event |
| DELETE | `/events/:id` | Organizer | Delete own event |

**Search events:**

```http
GET /api/v1/events?search=technology
```

### Booking APIs

| Method | Endpoint               | Access        | Description           |
| ------ | ---------------------- | ------------- | --------------------- |
| POST   | `/bookings`            | Authenticated | Book event tickets    |
| GET    | `/bookings`            | Authenticated | Get personal bookings |
| PATCH  | `/bookings/:id/cancel` | Booking owner | Cancel a booking      |

### Authentication

Protected endpoints require a JWT access token.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The authentication middleware also accepts a raw token.

## Example API Requests

### User Signup

```http
POST /api/v1/auth/signup
```

```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "attendee"
}
```

### Create Event

```http
POST /api/v1/events
```

```json
{
    "title": "TypeScript Masterclass",
    "description": "Learn TypeScript from basics to advanced.",
    "category": "Technology",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 100,
    "price": 1500
}
```

### Book Event Tickets

```http
POST /api/v1/bookings
```

```json
{
    "event_id": 1,
    "tickets_booked": 2
}
```

## Error Handling

EventHive uses centralized error handling to maintain consistent API responses.

### Success Response

```json
{
    "success": true,
    "message": "Tickets booked successfully",
    "data": {}
}
```

### Error Response

```json
{
    "success": false,
    "message": "Event not found"
}
```

### HTTP Status Codes

| Status | Description                       |
| ------ | --------------------------------- |
| 200    | Successful request                |
| 201    | Resource created                  |
| 400    | Validation or business rule error |
| 401    | Unauthorized                      |
| 403    | Forbidden                         |
| 404    | Resource not found                |
| 409    | Conflict                          |
| 500    | Internal server error             |

## Installation Guide

### 1. Clone the Repository

```bash
git clone https://github.com/DeveloperMonirBD/eventhive-api.git
```

### 2. Navigate to the Project

```bash
cd eventhive-api
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000

DATABASE_URL=your_neon_database_connection_string

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
JWT_EXPIRES_IN=1d
```

Replace the database connection string and JWT secrets with your own values.

**Note:** The current application uses JWT access tokens. Refresh token functionality is not part of
the implemented requirements.

### 5. Run the Development Server

```bash
npm run dev
```

The application will run at:

```text
http://localhost:5000
```

## Available Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Compile TypeScript       |
| `npm start`     | Run compiled application |

## Environment Variables

| Variable             | Description                           |
| -------------------- | ------------------------------------- |
| `PORT`               | Application port                      |
| `DATABASE_URL`       | PostgreSQL database connection string |
| `JWT_SECRET`         | JWT access token secret               |
| `JWT_REFRESH_SECRET` | Reserved environment variable         |
| `JWT_EXPIRES_IN`     | JWT access token expiration           |

## Security

- Passwords are hashed using bcrypt.
- JWT protects private endpoints.
- Role-based authorization restricts protected operations.
- SQL queries use parameterized values.
- Zod validates incoming request data.
- Database transactions help maintain booking consistency.

## Development

This project was developed as a backend learning project to practice:

- REST API development
- TypeScript with Express.js
- PostgreSQL database design
- Authentication and authorization
- Modular architecture
- SQL queries and transactions
- Error handling and validation
- API testing with Postman

## Author

**Monir**

GitHub: [@DeveloperMonirBD](https://github.com/DeveloperMonirBD)

---

⭐ If you find this project useful, feel free to explore the repository and give it a star.
