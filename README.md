# 🎫 Ticketing System

A full-stack ticketing system built with React.js (frontend) and Express.js + Node.js (backend), featuring role-based access control (RBAC) for users, support staff, and administrators.

## 📋 Features

- **Authentication & Authorization**
  - JWT-based authentication (login & register)
  - Role-based access control (User, Support, Admin)
  - Secure password hashing with bcrypt

- **User Roles & Permissions**
  - **User**: Create, read, update, and delete their own tickets
  - **Support**: View all tickets and update ticket status
  - **Admin**: Manage users, view all tickets, access KPIs and charts

- **Ticket Management**
  - Create, read, update, and delete tickets
  - Status tracking (open, in-progress, resolved, closed)
  - Ticket comments (optional feature)
  - Role-based ticket visibility

- **Admin Features**
  - User management (view, update roles, delete users)
  - Dashboard with KPIs and analytics
  - Full ticket management capabilities

## 🛠️ Tech Stack

### Backend
- **Node.js** with **Express.js**
- **PostgreSQL** with **pg** (node-postgres)
- **JWT** for authentication
- **bcryptjs** for password hashing
- **express-validator** for input validation
- **CORS** for cross-origin requests

### Frontend
- **React.js** with **Vite**
- **React Router** for navigation
- **Axios** for API calls
- **Context API** for state management

## 📦 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v12 or higher) - See [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md) for installation instructions

## 🚀 Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd ticketing-system
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `backend` directory:
```bash
# Windows PowerShell
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

4. Edit the `.env` file and update the following variables:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ticketing_system
DB_USER=postgres
DB_PASSWORD=your_postgres_password_here
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
```

**Note**: 
- Replace `your_postgres_password_here` with the password you set during PostgreSQL installation
- Change `JWT_SECRET` to a strong, random string in production
- Make sure PostgreSQL is installed and running (see [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md))

5. Create the database (if not already created):
```bash
# Option 1: Using setup script (recommended)
npm run setup-db

# Option 2: Using psql command line
psql -U postgres
CREATE DATABASE ticketing_system;
\q
```

6. Start the backend server:
```bash
# Development mode (with nodemon for auto-restart)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000` and automatically initialize the database tables on first run.

### 3. Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173` (or another port if 5173 is busy)

## 🗄️ Database Schema

### Users Table
- `id`: SERIAL PRIMARY KEY (auto-generated)
- `username`: VARCHAR(255) UNIQUE NOT NULL
- `email`: VARCHAR(255) UNIQUE NOT NULL (stored in lowercase)
- `password`: VARCHAR(255) NOT NULL (hashed with bcrypt)
- `role`: VARCHAR(20) CHECK (role IN ('user', 'support', 'admin')) DEFAULT 'user'
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP (auto-updated via trigger)

### Tickets Table
- `id`: SERIAL PRIMARY KEY (auto-generated)
- `title`: VARCHAR(255) NOT NULL
- `description`: TEXT NOT NULL
- `status`: VARCHAR(20) CHECK (status IN ('open', 'in-progress', 'resolved', 'closed')) DEFAULT 'open'
- `user_id`: INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP (auto-updated via trigger)

### Comments Table
- `id`: SERIAL PRIMARY KEY (auto-generated)
- `ticket_id`: INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE
- `user_id`: INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
- `comment`: TEXT NOT NULL
- `created_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- `updated_at`: TIMESTAMP DEFAULT CURRENT_TIMESTAMP (auto-updated via trigger)

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Tickets
- `POST /api/tickets` - Create a new ticket (User)
- `GET /api/tickets` - Get tickets (User: own tickets, Support/Admin: all tickets)
- `GET /api/tickets/:id` - Get a specific ticket
- `PUT /api/tickets/:id` - Update ticket (User: own open tickets, Support: status, Admin: all)
- `DELETE /api/tickets/:id` - Delete ticket (Admin only)

### Users (Admin Only)
- `GET /api/users` - Get all users
- `PUT /api/users/:id` - Update user role
- `DELETE /api/users/:id` - Delete user

### Comments (Optional)
- `POST /api/comments` - Add comment to a ticket
- `GET /api/comments/:ticketId` - Get all comments for a ticket
- `PUT /api/comments/:id` - Update comment
- `DELETE /api/comments/:id` - Delete comment

## 👤 Default Roles

1. **User** (`user`): Can create and manage their own tickets
2. **Support** (`support`): Can view all tickets and update status
3. **Admin** (`admin`): Full access to manage users and all tickets

## 🧪 Testing the Application

1. **Register a new user** at `/register`
2. **Login** at `/login`
3. **Create tickets** (if logged in as User)
4. **View and manage tickets** based on your role
5. **Admin users** can access the "Manage Users" tab to manage user roles

## 📁 Project Structure

```
ticketing-system/
├── backend/
│   ├── config/
│   ├── middleware/
│   │   └── auth.js          # Authentication & authorization middleware
│   ├── models/
│   │   ├── User.js          # User model
│   │   ├── Ticket.js        # Ticket model
│   │   └── Comment.js       # Comment model (optional)
│   ├── routes/
│   │   ├── auth.js          # Authentication routes
│   │   ├── tickets.js       # Ticket routes
│   │   ├── users.js         # User management routes
│   │   └── comments.js      # Comment routes (optional)
│   ├── .env                 # Environment variables
│   ├── package.json
│   └── server.js            # Express server entry point
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── AdminDashboard.jsx    # Admin dashboard with KPIs
    │   │   ├── Navbar.jsx            # Navigation bar
    │   │   ├── PrivateRoute.jsx      # Protected route component
    │   │   ├── TicketForm.jsx        # Ticket creation/edit form
    │   │   ├── TicketList.jsx        # Ticket list display
    │   │   └── UserManagement.jsx    # User management (admin)
    │   ├── context/
    │   │   └── AuthContext.jsx       # Authentication context
    │   ├── pages/
    │   │   ├── Dashboard.jsx         # Main dashboard
    │   │   ├── Login.jsx             # Login page
    │   │   └── Register.jsx          # Registration page
    │   ├── utils/
    │   │   └── api.js                # Axios API configuration
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    └── vite.config.js
```

## 🔒 Security Features

- Password hashing with bcrypt (12 rounds)
- JWT token authentication
- Role-based access control (RBAC) middleware
- Input validation with express-validator
- CORS configuration
- Environment variables for sensitive data

## 🐛 Troubleshooting

### Backend Issues
- **PostgreSQL Connection Error**: 
  - Ensure PostgreSQL is installed and running (check Services on Windows)
  - Verify `DB_HOST`, `DB_PORT`, `DB_USER`, and `DB_PASSWORD` in `.env` are correct
  - Make sure the database `ticketing_system` exists (run `npm run setup-db` or create manually)
- **Port Already in Use**: Change `PORT` in `.env` or stop the process using port 5000
- **JWT Errors**: Verify `JWT_SECRET` is set in `.env`
- **Database Authentication Failed**: Check that `DB_PASSWORD` matches your PostgreSQL password

### Frontend Issues
- **API Connection Error**: Ensure backend server is running on port 5000
- **CORS Errors**: Check that backend CORS is properly configured
- **Build Errors**: Delete `node_modules` and `package-lock.json`, then run `npm install` again

## 📝 Notes

- The application uses **PostgreSQL** as the database
- All timestamps are automatically managed by PostgreSQL triggers
- Database tables are automatically created on server startup
- JWT tokens expire after 24 hours
- Admin users cannot delete other admin users (enforced in frontend)
- See [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md) for detailed PostgreSQL setup instructions

## 🚀 Deployment

### Backend Deployment
1. Set environment variables on your hosting platform (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET)
2. Ensure PostgreSQL is accessible (managed PostgreSQL service recommended for production)
3. Run database migrations: `npm run setup-db` (or the tables will be created automatically on first run)
4. Deploy to platforms like Heroku, Render, Railway, or DigitalOcean

### Frontend Deployment
1. Build the production bundle:
```bash
cd frontend
npm run build
```
2. Deploy the `dist` folder to platforms like Vercel, Netlify, or GitHub Pages

## 📄 License

ISC

## 👥 Contributors

Your name here

---

**Happy Coding! 🎉**

