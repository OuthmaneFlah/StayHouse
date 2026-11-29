
# StayHaus

**StayHaus** is a full-stack property discovery, booking, and administration platform designed for browsing, saving, and reserving stays across German cities. Built as a decoupled monorepo with a **Laravel** REST API, **MySQL** relational database, and **React + Vite** frontend, it combines clean UI flows with backend data integrity, token-based authentication, and role-based access control.

---

## Core Features

- **Property Discovery & Rich Listings**
  - Browse verified stays and featured properties across major German cities from a clean, responsive catalog.
  - Inspect dedicated property detail pages complete with multi-image galleries, pricing, descriptions, and real-time availability.

- **Conflict-Free Booking Engine**
  - Reserve stays by selecting check-in and check-out dates with instant feedback.
  - Prevents duplicate and overlapping bookings through both frontend submission locking (blocking rapid double-clicks) and backend date-range overlap validation (`check_in < existing_check_out` and `check_out > existing_check_in`), ensuring already-reserved dates cannot be double-booked while keeping other free days open.
  - Manage and review personal reservations from a dedicated **My Bookings** dashboard.

- **Saved Stays & Favorites Management**
  - Bookmark preferred properties with a single click and access a personalized **Favorites** collection to compare and revisit saved apartments anytime.

- **Authentication & Role-Based Access Control (RBAC)**
  - Secure user registration and sign-in powered by **Laravel Sanctum** bearer tokens and global React state (`AuthContext`).
  - Assigns the `user` role by default upon registration while protecting the `role` attribute from mass-assignment manipulation.
  - Enforces route and API protection via custom `AdminMiddleware` so administrative actions are strictly isolated from standard user accounts.

- **Admin Dashboard & Instant Database Seeding**
  - Dedicated **Admin Dashboard** (`AdminDashboardPage` & `AdminController`) for overseeing properties, bookings, and platform operations.
  - Ships with idempotent seeders (`HouseSeeder` and `DatabaseSeeder` using `updateOrCreate`) that automatically populate sample German properties and provision the default admin account on first setup.

---

## Tech Stack & Architecture

- **Backend:** PHP 8.2+, Laravel, Laravel Sanctum, MySQL
- **Frontend:** React, Vite, React Context API, Axios / API Service Layer
- **Tooling:** Composer, npm, Git

### Project Structure

```text
StayHouse/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/Api/   # Auth, House, Booking, Favorite, Admin controllers
│   │   ├── Http/Middleware/        # AdminMiddleware for role-based protection
│   │   └── Models/                 # User, House, Booking models & relationships
│   ├── database/
│   │   ├── migrations/             # Users, houses, bookings, favorites, Sanctum tokens
│   │   └── seeders/                # DatabaseSeeder (admin user) & HouseSeeder (listings)
│   └── routes/api.php              # Public & Sanctum-protected REST API routes
└── frontend/
    └── src/
        ├── components/             # Reusable UI components (Navbar, HouseCard)
        ├── context/                # AuthContext for session, role & token management
        ├── pages/                  # Home, HouseDetail, Bookings, Favorites, Login, Register, AdminDashboard
        └── services/               # Centralized API client configuration
```

The React client communicates with the Laravel REST API over JSON endpoints, attaching Sanctum bearer tokens for protected user and admin requests while keeping local environment secrets (`.env`, `vendor`, `node_modules`) excluded from version control.

---

## Running Locally

### Prerequisites

- PHP 8.2+
- Composer
- MySQL (running)
- Node.js and npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/OuthmaneFlah/StayHouse.git
cd StayHouse
```

**2. Set up the backend**

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

**3. Configure the MySQL database**

Create an empty MySQL database (e.g. `stayhaus`), then open `backend/.env` and update your database credentials:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=stayhaus
DB_USERNAME=root
DB_PASSWORD=
```

**4. Run migrations, seed the database, and start the API server**

```bash
php artisan migrate:fresh --seed
php artisan serve
```

**5. Set up the frontend**

Open a second terminal from the project root:

```bash
cd StayHouse/frontend
npm install
npm run dev
```

---

## Admin Login

- **Email:** `outhmane@gmail.com`
- **Password:** `11111111`

---

## Notes

- Make sure MySQL is running before executing migrations.
- Keep your `.env` file and other sensitive configuration files out of version control.
- Never commit `vendor/`, `node_modules/`, or environment secrets to GitHub.
