# IT Help Desk Ticket Management System

A full-stack IT Help Desk application built to manage IT support requests from creation to resolution.

## Features

- User registration and login
- Password hashing
- Dashboard with ticket statistics
- Create support tickets
- View personal tickets
- Update ticket details
- Change priority and status
- Assign tickets to technicians/admins
- Ticket history tracking
- MySQL database integration
- REST API
- Postman API testing

## Tech Stack

### Frontend
- React
- JavaScript
- HTML
- CSS
- React Router

### Backend
- Python
- Flask
- Flask-SQLAlchemy
- REST API

### Database
- MySQL

### Testing
- Postman

## Architecture

```text
React Frontend
       |
       | HTTP / JSON
       v
Flask REST API
       |
       v
SQLAlchemy
       |
       v
MySQL Database

Database

The application uses three main tables:

Users

Stores user accounts and roles.

users
├── id
├── name
├── email
├── password
└── role
Tickets

Stores support requests.

tickets
├── id
├── user_id
├── title
├── description
├── category
├── priority
├── status
├── assigned_to
├── created_at
└── updated_at
Ticket Updates

Stores ticket history.

ticket_updates
├── id
├── ticket_id
├── updated_by
├── old_status
├── new_status
├── comment
└── created_at
API Endpoints
Authentication
POST /api/auth/register
POST /api/auth/login
Tickets
GET    /api/tickets
POST   /api/tickets
GET    /api/tickets/<ticket_id>
PUT    /api/tickets/<ticket_id>
DELETE /api/tickets/<ticket_id>
Ticket History
GET /api/tickets/<ticket_id>/updates
Staff
GET /api/staff
GET /api/staff/tickets
PUT /api/staff/tickets/<ticket_id>/assign
Dashboard
GET /api/dashboard/stats
Project Structure
IT SUPPORT/
│
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── models.py
│   │   └── routes.py
│   │
│   ├── tests/
│   ├── .env.example
│   ├── config.py
│   ├── requirements.txt
│   ├── run.py
│   └── setup.py
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
Running the Backend

Open a terminal inside backend:

python -m venv venv

Windows:

venv\Scripts\activate

Install dependencies:

pip install -r requirements.txt

Create a .env file using .env.example as a reference and configure your MySQL database.

Start Flask:

python run.py

Backend:

http://127.0.0.1:5000
Running the Frontend

Open another terminal inside frontend:

npm install

Start React:

npm run dev

Frontend:

http://localhost:5173
Testing

The application was tested using Postman and MySQL.

Main flow:

Register
   ↓
Login
   ↓
Dashboard
   ↓
Create Ticket
   ↓
My Tickets
   ↓
Ticket Details
   ↓
Update Ticket
   ↓
Assign Technician
   ↓
Ticket History
   ↓
MySQL Verification
Security
Passwords are hashed before storage.
Database credentials are stored in environment variables.
.env.example is provided as a configuration template.
Future Improvements
JWT authentication
Advanced role-based access control
Email notifications
File attachments
Search and filtering
Pagination
Technician dashboard
Cloud deployment

## Deploying a public demo on Render

The repository includes a `render.yaml` Blueprint for deploying the React
frontend, Flask API, and PostgreSQL database together.

1. Push this repository and the deployment changes to GitHub.
2. Sign in to [Render](https://render.com), choose **New +** → **Blueprint**,
   and connect this repository.
3. Review the resources and their plans, then apply the Blueprint. Render will
   build and deploy the services; use the frontend service's `onrender.com`
   URL as the link to share.

This Blueprint selects Render's free plans. Free web services can take about a
minute to wake after 15 minutes idle, and free PostgreSQL databases expire 30
days after creation. Check Render's current [free-instance limitations](https://render.com/docs/free)
before deploying; upgrading or replacing the database may be needed for a
long-lived demo.

**Demo data only:** the current API does not enforce authentication or
authorization on ticket operations. Do not enter real names, passwords, or
support requests; anyone who can reach the API may be able to read or change
ticket data.