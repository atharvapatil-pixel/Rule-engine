# Clear existing data
puts "Clearing existing data..."
AuditLog.destroy_all
Approval.destroy_all
Request.destroy_all
Usage.destroy_all
Rule.destroy_all
GradeLimit.destroy_all
User.destroy_all

puts "Creating users..."

# Create Admin
admin = User.create!(
  name: "Sophia Carter",
  username: "sophia",
  password: "password123",
  role: :admin,
  is_active: true
)
puts "✓ Created admin: #{admin.name}"

# Create Manager
manager = User.create!(
  name: "Lee Johnson",
  username: "lee",
  password: "password123",
  role: :manager,
  is_active: true
)
puts "✓ Created manager: #{manager.name}"

# Create Employees
employee1 = User.create!(
  name: "Liam Wilson",
  username: "liam",
  password: "password123",
  role: :employee,
  grade: 1,
  manager: manager,
  is_active: true
)
puts "✓ Created employee: #{employee1.name} (Grade 1)"

employee2 = User.create!(
  name: "Emma Brown",
  username: "emma",
  password: "password123",
  role: :employee,
  grade: 2,
  manager: manager,
  is_active: true
)
puts "✓ Created employee: #{employee2.name} (Grade 2)"

employee3 = User.create!(
  name: "Noah Davis",
  username: "noah",
  password: "password123",
  role: :employee,
  grade: 3,
  manager: manager,
  is_active: true
)
puts "✓ Created employee: #{employee3.name} (Grade 3)"

puts "\nCreating grade limits..."

# Grade 1 limits
GradeLimit.create!([
  { grade: 1, request_type: :leave, annual_limit: 30 },
  { grade: 1, request_type: :expense, annual_limit: 10000 },
  { grade: 1, request_type: :discount, annual_limit: 20 }
])
puts "✓ Grade 1 limits: Leave 30 days, Expense ₹10,000, Discount 20%"

# Grade 2 limits
GradeLimit.create!([
  { grade: 2, request_type: :leave, annual_limit: 36 },
  { grade: 2, request_type: :expense, annual_limit: 25000 },
  { grade: 2, request_type: :discount, annual_limit: 30 }
])
puts "✓ Grade 2 limits: Leave 36 days, Expense ₹25,000, Discount 30%"

# Grade 3 limits
GradeLimit.create!([
  { grade: 3, request_type: :leave, annual_limit: 45 },
  { grade: 3, request_type: :expense, annual_limit: 50000 },
  { grade: 3, request_type: :discount, annual_limit: 40 }
])
puts "✓ Grade 3 limits: Leave 45 days, Expense ₹50,000, Discount 40%"

puts "\nCreating rules..."

Rule.create!([
  {
    rule_name: 'urgent_leave',
    request_type: :leave,
    threshold_value: nil,
    description: 'Urgent leave requests require manager approval',
    is_active: true
  },
  {
    rule_name: 'consecutive_leave',
    request_type: :leave,
    threshold_value: 2,
    description: 'Leave requests exceeding 2 consecutive days require approval',
    is_active: true
  },
  {
    rule_name: 'expense_without_proof',
    request_type: :expense,
    threshold_value: nil,
    description: 'Expense requests without proof require approval',
    is_active: true
  }
])
puts "✓ Created 3 active rules"

puts "\nCreating sample requests..."

# Auto-approved leave (1 day, within limits)
request1 = employee1.requests.create!(
  request_type: :leave,
  value: 1,
  reason: "Doctor appointment",
  urgent: false,
  status: :approved,
  decision_reason: "Auto-approved: Within limits and meets all criteria"
)
Usage.track(employee1, :leave, 1)
puts "✓ Auto-approved leave request for #{employee1.name}"

# Assigned urgent leave
request2 = employee2.requests.create!(
  request_type: :leave,
  value: 2,
  reason: "Family emergency",
  urgent: true,
  status: :assigned,
  assigned_to: manager.id,
  decision_reason: "Assigned to manager for approval"
)
puts "✓ Assigned urgent leave request for #{employee2.name}"

# Assigned expense (no proof attached)
request3 = employee3.requests.create!(
  request_type: :expense,
  value: 5000,
  reason: "Office supplies",
  urgent: false,
  status: :assigned,
  assigned_to: manager.id,
  decision_reason: "Assigned to manager for approval (no proof attached)"
)
puts "✓ Assigned expense request for #{employee3.name} (no proof)"

# Assigned consecutive leave (> 2 days)
request4 = employee1.requests.create!(
  request_type: :leave,
  value: 5,
  reason: "Vacation",
  urgent: false,
  status: :assigned,
  assigned_to: manager.id,
  decision_reason: "Assigned to manager for approval"
)
puts "✓ Assigned consecutive leave request for #{employee1.name}"

puts "\n" + "="*50
puts "Seed data created successfully!"
puts "="*50
puts "\nLogin credentials:"
puts "Admin    - username: sophia, password: password123"
puts "Manager  - username: lee, password: password123"
puts "Employee - username: liam, password: password123 (Grade 1)"
puts "Employee - username: emma, password: password123 (Grade 2)"
puts "Employee - username: noah, password: password123 (Grade 3)"
puts "\nMonthly limits are set to 25% of annual limits"
puts "="*50
