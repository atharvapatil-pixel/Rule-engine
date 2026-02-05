# Smart Rule-Based Approval Engine

A Ruby on Rails API-only backend for a company internal approval system with configurable rule engine, JWT authentication, and comprehensive approval workflow.

## 🔹 Tech Stack

- **Ruby on Rails 8.1.2** (API-only mode)
- **PostgreSQL** database
- **JWT** authentication
- **ActiveRecord** ORM
- **RSpec** for testing
- **ActiveStorage** for file uploads (local disk)
- **REST APIs** (JSON only)

## 🔹 Features

### User Roles & Hierarchy
- **Admin**: Full system access, can view reports and modify rules
- **Manager**: Approves requests from subordinates
- **Employee**: Submits requests (leave, expense, discount)

### Employee Grades & Limits (Annual)
| Grade | Expense Limit | Leave Limit | Discount Limit |
|-------|--------------|-------------|----------------|
| 1     | ₹10,000      | 30 days     | 20%            |
| 2     | ₹25,000      | 36 days     | 30%            |
| 3     | ₹50,000      | 45 days     | 40%            |

**Monthly Limits**: 25% of annual limits to prevent quota exhaustion

### Request Types
1. **Leave Request**
   - Value = number of days
   - Optional urgent flag
   - Rules: consecutive leave > 2 days → assign to approver, urgent → assign

2. **Expense Request**
   - Value = amount (₹)
   - Proof upload required (bill image/pdf)
   - Rule: no proof → assign to approver

3. **Discount Request**
   - Value = percentage
   - Discount on loan interest provided by company

### Rule Engine Behavior
The system automatically decides:
- **Auto-approved**: Within limits and meets all criteria
- **Auto-rejected**: Annual limit exceeded
- **Assigned to approver**: Monthly limit exceeded, urgent, consecutive leave > 2, or missing proof

### Approval Flow
- Requests assigned to manager for review
- If manager is unavailable (is_active = false), escalate to admin
- Manager's leave approval automatically sets is_active = false
- Each decision stores: approver, action, reason, timestamp

## 🔹 Installation

### Prerequisites
- Ruby 3.4.8+
- PostgreSQL
- Rails 8.1.2

### Setup
```bash
# Clone the repository
cd rule-engine-api

# Install dependencies
bundle install

# Configure database
# Edit config/database.yml with your PostgreSQL credentials

# Create and setup database
rails db:create
rails db:migrate
rails db:seed

# Start server
rails server
```

## 🔹 API Endpoints

### Authentication
```bash
POST /auth/login
```
**Request:**
```json
{
  "username": "liam",
  "password": "password123"
}
```
**Response:**
```json
{
  "access_token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "Liam Wilson",
    "username": "liam",
    "role": "employee",
    "grade": 1
  }
}
```

### Employee Endpoints

#### Create Request
```bash
POST /requests
Authorization: Bearer <token>
```
**Request:**
```json
{
  "request_type": "leave",
  "value": 2,
  "reason": "Family vacation",
  "urgent": false
}
```

#### Get My Requests
```bash
GET /requests/my
Authorization: Bearer <token>
```

### Manager/Admin Endpoints

#### Get Assigned Requests
```bash
GET /approvals/assigned
Authorization: Bearer <token>
```

#### Make Decision
```bash
POST /approvals/:id/decision
Authorization: Bearer <token>
```
**Request:**
```json
{
  "action": "approved",
  "reason": "Approved for family vacation"
}
```

### Admin Endpoints

#### Get Summary Report
```bash
GET /admin/reports/summary
Authorization: Bearer <token>
```
**Response:**
```json
{
  "total_requests": 150,
  "approved": 100,
  "rejected": 30,
  "assigned": 20,
  "by_type": {
    "leave": 60,
    "expense": 50,
    "discount": 40
  },
  "rule_hits": {
    "auto_approved": 80,
    "auto_rejected": 15,
    "assigned_for_approval": 55
  }
}
```

#### Get All Rules
```bash
GET /admin/rules
Authorization: Bearer <token>
```

#### Update Rule
```bash
PUT /admin/rules/:id
Authorization: Bearer <token>
```
**Request:**
```json
{
  "threshold_value": 4,
  "is_active": true
}
```

## 🔹 Default Login Credentials

| Role     | Username | Password     | Grade |
|----------|----------|--------------|-------|
| Admin    | sophia   | password123  | N/A   |
| Manager  | lee      | password123  | N/A   |
| Employee | liam     | password123  | 1     |
| Employee | emma     | password123  | 2     |
| Employee | noah     | password123  | 3     |

## 🔹 Database Schema

### Users
- id, name, username, password_digest
- role (admin/manager/employee)
- grade (1-3, only for employees)
- manager_id (self-reference)
- is_active

### Requests
- id, user_id, request_type, value, reason
- urgent, status, decision_reason
- assigned_to, timestamps

### Grade Limits
- id, grade, request_type, annual_limit

### Usages
- id, user_id, request_type, year, month, used_value

### Rules
- id, rule_name, request_type, threshold_value
- description, is_active

### Approvals
- id, request_id, approver_id, action, reason

### Audit Logs
- id, entity_type, entity_id, action
- old_value, new_value, performed_by

## 🔹 Testing

```bash
# Run all tests
bundle exec rspec

# Run with documentation format
bundle exec rspec --format documentation
```

## 🔹 Project Structure

```
app/
├── controllers/
│   ├── auth_controller.rb
│   ├── requests_controller.rb
│   ├── approvals_controller.rb
│   ├── admin/
│   │   ├── reports_controller.rb
│   │   └── rules_controller.rb
│   └── concerns/
│       └── authenticable.rb
├── models/
│   ├── user.rb
│   ├── request.rb
│   ├── grade_limit.rb
│   ├── usage.rb
│   ├── rule.rb
│   ├── approval.rb
│   └── audit_log.rb
└── services/
    ├── rule_engine_service.rb
    ├── request_processor_service.rb
    └── approval_service.rb
lib/
└── json_web_token.rb
```

## 🔹 Key Design Decisions

1. **Monthly Limit**: 25% of annual limit to provide better visibility and control
2. **Manager Unavailability**: When manager's leave is approved, `is_active` is set to false, triggering auto-escalation to admin
3. **Rule Modification**: Admin can only modify threshold values and enable/disable rules, cannot create/delete rule types
4. **Service Layer**: Business logic separated into services for clean, testable code
5. **Audit Trail**: All critical actions logged with before/after values

## 🔹 API Testing Examples

### 1. Login as Employee
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "liam", "password": "password123"}'
```

### 2. Create Leave Request
```bash
curl -X POST http://localhost:3000/requests \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "request_type": "leave",
    "value": 2,
    "reason": "Family vacation",
    "urgent": false
  }'
```

### 3. Manager Approves Request
```bash
# Login as manager
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "lee", "password": "password123"}'

# Get assigned requests
curl -X GET http://localhost:3000/approvals/assigned \
  -H "Authorization: Bearer <manager_token>"

# Approve request
curl -X POST http://localhost:3000/approvals/1/decision \
  -H "Authorization: Bearer <manager_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "action": "approved",
    "reason": "Approved for family vacation"
  }'
```

### 4. Admin Views Reports
```bash
curl -X GET http://localhost:3000/admin/reports/summary \
  -H "Authorization: Bearer <admin_token>"
```

## 🔹 License

This project is created for demonstration purposes.
