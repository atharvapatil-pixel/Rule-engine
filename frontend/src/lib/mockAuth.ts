// Mock users database
const MOCK_USERS = [
  {
    username: "employee1",
    password: "pass123",
    role: "employee",
    grade: 1,
    name: "John Doe",
    email: "john.doe@nexuscorp.com",
  },
  {
    username: "employee2",
    password: "pass123",
    role: "employee",
    grade: 2,
    name: "Jane Smith",
    email: "jane.smith@nexuscorp.com",
  },
  {
    username: "employee3",
    password: "pass123",
    role: "employee",
    grade: 3,
    name: "Bob Wilson",
    email: "bob.wilson@nexuscorp.com",
  },
{
  username: "manager1",
    password: "pass123",
      role: "manager",
        name: "Sarah Johnson",
          email: "sarah.johnson@nexuscorp.com",
  },
{
  username: "manager2",
    password: "pass123",
      role: "manager",
        name: "Michael Chen",
          email: "michael.chen@nexuscorp.com",
  },
{
  username: "manager3",
    password: "pass123",
      role: "manager",
        name: "Emily Davis",
          email: "emily.davis@nexuscorp.com",
  },
{
  username: "admin1",
    password: "pass123",
      role: "admin",
        name: "Admin User",
          email: "admin@nexuscorp.com",
  },
]

// Mock requests storage
let mockRequests = [
  {
    id: "1",
    employee_name: "John Doe",
    username: "employee1",
    employee_grade: 1,
    type: "leave",
    value: 5,
    reason: "Family vacation",
    status: "approved",
    date: "2025-01-15",
    decision_reason: "Auto-approved as per Grade 1 limits",
    processed_by: "NexusAI",
    urgent: false,
    requires_admin: false,
  },
  {
    id: "2",
    employee_name: "Jane Smith",
    username: "employee2",
    employee_grade: 2,
    type: "expense",
    value: 15000,
    reason: "Client meeting expenses",
    status: "pending",
    date: "2025-01-20",
    proof_url: "#",
    urgent: false,
    requires_admin: false,
  },
  {
    id: "4",
    employee_name: "Alice Cooper",
    username: "employee1", // Assuming Alice Cooper is employee1 for test purposes or just mapping to available accounts
    employee_grade: 1,
    type: "leave",
    value: 2,
    reason: "Medical checkup",
    status: "pending",
    date: "2025-01-22",
    decision_reason: "",
    urgent: false,
    requires_admin: false,
  },
  {
    id: "5",
    employee_name: "Charlie Brown",
    username: "employee2",
    employee_grade: 2,
    type: "expense",
    value: 5000,
    reason: "Team lunch",
    status: "pending",
    date: "2025-01-21",
    decision_reason: "",
    urgent: false,
    requires_admin: false,
  },
  {
    id: "6",
    employee_name: "David Bowie",
    username: "employee3",
    employee_grade: 3,
    type: "discount",
    value: 15,
    reason: "Special client discount",
    status: "pending",
    date: "2025-01-23",
    decision_reason: "",
    urgent: true,
    requires_admin: false,
  },
  {
    id: "3",
    employee_name: "Bob Wilson",
    username: "employee3",
    employee_grade: 3,
    type: "discount",
    value: 10,
    reason: "Bulk purchase discount request",
    status: "rejected",
    date: "2025-01-18",
    decision_reason: "Discount percentage exceeds policy limits",
    processed_by: "Sarah Johnson",
    urgent: false,
    requires_admin: false,
  },
]

export const mockAuthService = {
  login: async (username: string, password: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = MOCK_USERS.find(
          (u) => u.username === username && u.password === password
        )

        if (user) {
          const { password: _, ...userWithoutPassword } = user
          const token = btoa(JSON.stringify(userWithoutPassword))
          resolve({
            access_token: token,
            user: userWithoutPassword,
          })
        } else {
          reject({ detail: "Invalid username or password" })
        }
      }, 500)
    })
  },

  register: async (userData: any): Promise<any> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const { username, password, name, grade } = userData

        // Basic validation
        if (MOCK_USERS.find((user) => user.username === username)) {
          reject({ detail: "Username already exists" })
          return
        }

        const newUser: any = {
          username,
          password,
          name,
          grade: parseInt(grade) || 1,
          role: "employee", // Hardcoded for security
          email: `${username}@nexuscorp.com`,
        }

        MOCK_USERS.push(newUser)

        const { password: _, ...userWithoutPassword } = newUser
        const token = btoa(JSON.stringify(userWithoutPassword))

        resolve({
          access_token: token,
          user: userWithoutPassword,
        })
      }, 500)
    })
  },

  getUsers: async (): Promise<any[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_USERS)
      }, 300)
    })
  },

  updateUserRole: async (username: string, newRole: string): Promise<any> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user: any = MOCK_USERS.find((u) => u.username === username)
        if (user) {
          user.role = newRole
          resolve(user)
        } else {
          reject({ detail: "User not found" })
        }
      }, 300)
    })
  },

  updateManagerGrade: async (_username: string, _grade: number): Promise<any> => {
    return new Promise((_resolve, reject) => {
      setTimeout(() => {
        reject({ detail: "Manager-grade mapping feature has been removed." })
      }, 300)
    });
  },

  getUserFromToken: (token: string): any => {
    try {
      return JSON.parse(atob(token))
    } catch {
      return null
    }
  },
}

// Mock rules state
let gradeRules: any = {
  1: { maxExpense: 10000, maxLeave: 30, maxDiscount: 10 },
  2: { maxExpense: 25000, maxLeave: 36, maxDiscount: 15 },
  3: { maxExpense: 50000, maxLeave: 45, maxDiscount: 20 },
}

export const mockRequestService = {
  createRequest: async (requestData: any, user: any): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRequest: any = {
          id: String(mockRequests.length + 1),
          employee_name: user.name,
          username: user.username,
          employee_grade: user.grade,
          ...requestData,
          date: new Date().toISOString().split("T")[0],
          status: "pending",
        }

        // Auto-approve/reject logic based on current gradeRules
        const rule = gradeRules[user.grade]

        // Calculate utilization for balance-aware auto-approval
        const utilized = mockRequests
          .filter(
            (r: any) =>
              r.username === user.username &&
              r.type === requestData.type &&
              r.status === "approved"
          )
          .reduce((sum, r: any) => sum + (parseFloat(r.value) || 0), 0)

        if (requestData.type === "expense" && rule) {
          const remaining = rule.maxExpense - utilized
          if (requestData.value <= remaining) {
            newRequest.status = "approved"
            newRequest.processed_by = "NexusAI"
            newRequest.decision_reason = `Auto-approved! Your remaining Grade ${user.grade} budget is now ₹${(remaining - requestData.value).toLocaleString()}`
          } else {
            newRequest.decision_reason = `Assigned to manager - exceeds your available Grade ${user.grade} budget of ₹${remaining.toLocaleString()}`
          }
        } else if (requestData.type === "leave" && rule) {
          const remaining = rule.maxLeave - utilized
          if (requestData.value <= remaining) {
            newRequest.status = "approved"
            newRequest.processed_by = "NexusAI"
            newRequest.decision_reason = `Auto-approved! Your remaining Grade ${user.grade} leave is now ${remaining - requestData.value} days`
          } else {
            newRequest.decision_reason = `Assigned to manager - exceeds your available Grade ${user.grade} quota of ${remaining} days`
          }
        } else if (requestData.type === "discount" && rule) {
          if (requestData.value <= rule.maxDiscount) {
            newRequest.status = "approved"
            newRequest.processed_by = "NexusAI"
            newRequest.decision_reason = `Auto-approved! Discount is within the Grade ${user.grade} limit of ${rule.maxDiscount}%`
          } else {
            newRequest.decision_reason = `Assigned to manager - exceeds Grade ${user.grade} limit of ${rule.maxDiscount}%`
          }
        }

        // Use Case Authority Logic...
        if (user.role === "manager") {
          newRequest.requires_admin = true
          newRequest.decision_reason =
            "Manager-level request: Escalated to Admin for review"
        } else if (rule && newRequest.status === "pending") {
          // Only check admin escalation for non-auto-approved standard requests
          const limit =
            requestData.type === "expense" ? rule.maxExpense : rule.maxLeave
          if (requestData.value > limit * 2) {
            newRequest.requires_admin = true
            newRequest.decision_reason = `High-value request (>2x Grade ${user.grade} limit): Escalated to Admin review`
          }
        }

        mockRequests.push(newRequest)
        resolve(newRequest)
      }, 500)
    })
  },

  getMyRequests: async (username?: string): Promise<any[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (username) {
          resolve(mockRequests.filter((r) => r.username === username))
        } else {
          resolve(mockRequests)
        }
      }, 300)
    })
  },

  getAssignedRequests: async (userRole: string, _managedGrade?: number): Promise<any[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let pending = mockRequests.filter((r) => r.status === "pending")

        if (userRole === "admin") {
          // Admin sees: Requests from Managers OR High-value exceptions
          pending = pending.filter((r) => r.requires_admin === true)
        } else if (userRole === "manager") {
          // Manager sees: All Standard requests that don't require Admin
          pending = pending.filter((r) => !r.requires_admin)
        } else {
          pending = [] // Employees see nothing here
        }

        resolve(pending)
      }, 300)
    })
  },

  getAllRequests: async (): Promise<any[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const sorted = [...mockRequests].sort(
          (a, b) => parseInt(b.id) - parseInt(a.id)
        )
        resolve(sorted)
      }, 300)
    })
  },

  makeDecision: async (
    id: string,
    action: string,
    reason: string,
    processedBy: string
  ): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const request = mockRequests.find((r) => r.id === id)
        if (request) {
          const statusMap: any = {
            approve: "approved",
            reject: "rejected",
          }
          request.status = statusMap[action] || action
          request.decision_reason = reason
          request.processed_by = processedBy
        }
        resolve(request)
      }, 500)
    })
  },

  getReports: async (): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const approved = mockRequests.filter(
          (r) => r.status === "approved"
        ).length
        const rejected = mockRequests.filter(
          (r) => r.status === "rejected"
        ).length
        const pending = mockRequests.filter(
          (r) => r.status === "pending"
        ).length

        const leaves = mockRequests.filter((r) => r.type === "leave").length
        const expenses = mockRequests.filter((r) => r.type === "expense").length
        const discounts = mockRequests.filter(
          (r) => r.type === "discount"
        ).length

        // Rule Efficiency Logic:
        // Manual = requests that required manager/admin (not auto-approved)
        // Auto = requests that were immediately approved
        const autoApproved = mockRequests.filter(
          (r) =>
            r.status === "approved" &&
            !r.requires_admin &&
            !r.decision_reason?.includes("exceeds")
        ).length
        const manualReview = mockRequests.length - autoApproved

        resolve({
          statusData: [
            { name: "Approved", value: approved, fill: "#10B981" },
            { name: "Rejected", value: rejected, fill: "#EF4444" },
            { name: "Pending", value: pending, fill: "#F59E0B" },
          ],
          typeData: [
            { name: "Leave", count: leaves, fill: "#2563EB" },
            { name: "Expense", count: expenses, fill: "#8B5CF6" },
            { name: "Discount", count: discounts, fill: "#10B981" },
          ],
          efficiencyData: [
            { name: "Auto-Approved", value: autoApproved, fill: "#10B981" },
            { name: "Manual Review", value: manualReview, fill: "#6366F1" },
          ],
        })
      }, 300)
    })
  },

  getRules: async (): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          grade1: gradeRules[1],
          grade2: gradeRules[2],
          grade3: gradeRules[3],
        })
      }, 300)
    })
  },

  updateRules: async (newRules: any): Promise<any> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Update local mock state
        if (newRules.grade1) gradeRules[1] = newRules.grade1
        if (newRules.grade2) gradeRules[2] = newRules.grade2
        if (newRules.grade3) gradeRules[3] = newRules.grade3
        resolve(newRules)
      }, 500)
    })
  },
}
