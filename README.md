# NexusAI Protocol: Smart Rule-Based Advisor

NexusAI Protocol is a sophisticated enterprise governance and resource allocation system designed to streamline organizational requests through automated rules and intelligent manual oversight. It manages leaves, expenses, and discounts using a tiered "Grade" system.

## 🚀 Key Features

- **Personalized Employee Dashboard**: Real-time tracking of expense budgets, leave balances, and request statuses.
- **Smart Rule Engine**: Tiered auto-approval limits based on employee grades (Grade 1, 2, and 3).
- **Executive Command Center**: Centralized administration for adjusting protocol parameters and managing personnel.
- **Intelligent Flow**: Automated routing of out-of-bounds requests to appropriate management authority.
- **Comprehensive Audit Log**: Full visibility into global request records and decision history.

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS for premium, responsive design
- **Components**: Radix UI primitives for accessibility and performance
- **Routing**: React Router 7
- **Notifications**: Sonner for smooth toast feedback
- **Icons**: Lucide React

### Backend (Target)
- **Framework**: Ruby on Rails (API Mode)
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)

---

## 💻 Frontend Setup Guide

Follow these steps to get the frontend environment running locally:

### 1. Prerequisites
- **Node.js**: v18 or higher recommended
- **NPM** or **Yarn**

### 2. Installation
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

### 3. Configuration
Create or update the `.env` file in the `frontend` directory:
```env
REACT_APP_API_BASE_URL=http://localhost:3000/api/v1  # Point to your Rails API
REACT_APP_API_MODE=live                                # Must be 'live' to hit the backend
```

### 4. Running the App
Start the development server:
```bash
npm start
```
The application will be available at `http://localhost:3000`.

---

## 🔌 Backend Integration Guide (Rails & Postgres)

This guide outlines the API contract required by the frontend. The backend should expose the following endpoints under a versioned namespace (e.g., `/api/v1`).

### Authentication
**Standard**: Bearer Token (JWT)
**Header**: `Authorization: Bearer <token>`

| Method | Endpoint | Description | Payload | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate user | `{ username, password }` | `{ access_token, user: { ... } }` |
| `POST` | `/auth/register` | Register new user | `{ username, password, name, role, grade }` | `{ access_token, user: { ... } }` |

### Smart Rules (Admin)
Admin endpoints for managing the rule engine configuration.

| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/rules` | Fetch current rules | - |
| `PUT` | `/admin/rules` | Update rule parameters | `{ grade1: { ... }, grade2: { ... }, ... }` |

**Rule Object Structure**:
```json
{
  "maxExpense": 10000,
  "maxLeave": 30,
  "maxDiscount": 10
}
```

### User Management (Admin)

| Method | Endpoint | Description | Payload |
| :--- |er |

**Form Data Fields**:
- `type`: "leave" | "expense" | "discount"
- `value`: number
- `reason`: string
- `urgent`: boolean
- `proof`: File (optional)

### Approvals (Manager)

| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| `GET` | `/requests/assigned` | Get pending tasks | Query: `?role=manager` |
| `POST` | `/approvals/{id}/decision` | Approve/Reject | `{ action, reason, processedBy }` |

### Data Models (Reference)

**User**:
- `id`: ID
- `username`: String (Unique)
- `role`: "employee" | "manager" | "admin"
- `grade`: Integrity (1-3, optional)

**Request**:
- `id`: ID
- `type`: "leave" | "expense" | "discount"
- `status`: "pending" | "approved" | "rejected"
- `value`: integer
- `employee_id`: FK to User
- `proof_url`: String (optional)

---

## 🧪 Testing Coverage

The system is validated across several critical dimensions:
- **Authentication**: Login, registration, and role-based access control.
- **Dashboards**: Personalized data rendering for different user roles.
- **Request Workflows**: Leave and expense submission with rule-based validation.
- **Admin Controls**: Rule management and personnel registry functionality.

---

## 📄 License
Internal Organizational Use Only.
 :--- | :--- | :--- |
| `GET` | `/admin/users` | List all users | - |
| `POST` | `/admin/update-role` | Change user role | `{ username, role }` |
| `POST` | `/admin/update-manager-grade` | Assign manager grade | `{ username, grade }` |

### Requests (Employee)

| Method | Endpoint | Description | Payload | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/requests` | Submit new request | `FormData` | Supports file upload (`proof`) |
| `GET` | `/requests/my` | Get user's history | - | Filter by logged-in us