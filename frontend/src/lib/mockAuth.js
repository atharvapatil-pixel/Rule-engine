// Mock users database
const MOCK_USERS = [
  {
    username: 'employee1',
    password: 'pass123',
    role: 'employee',
    grade: 1,
    name: 'John Doe',
    email: 'john.doe@nexuscorp.com'
  },
  {
    username: 'employee2',
    password: 'pass123',
    role: 'employee',
    grade: 2,
    name: 'Jane Smith',
    email: 'jane.smith@nexuscorp.com'
  },
  {
    username: 'employee3',
    password: 'pass123',
    role: 'employee',
    grade: 3,
    name: 'Bob Wilson',
    email: 'bob.wilson@nexuscorp.com'
  },
  {
    username: 'manager1',
    password: 'pass123',
    role: 'manager',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@nexuscorp.com'
  },
  {
    username: 'admin1',
    password: 'pass123',
    role: 'admin',
    name: 'Admin User',
    email: 'admin@nexuscorp.com'
  }
];

// Mock requests storage
let mockRequests = [
  {
    id: '1',
    employee_name: 'John Doe',
    type: 'leave',
    value: 5,
    reason: 'Family vacation',
    status: 'approved',
    date: '2025-01-15',
    decision_reason: 'Auto-approved as per Grade 1 limits',
    urgent: false
  },
  {
    id: '2',
    employee_name: 'Jane Smith',
    type: 'expense',
    value: 15000,
    reason: 'Client meeting expenses',
    status: 'pending',
    date: '2025-01-20',
    proof_url: '#',
    urgent: false
  },
  {
    id: '3',
    employee_name: 'Bob Wilson',
    type: 'discount',
    value: 10,
    reason: 'Bulk purchase discount request',
    status: 'rejected',
    date: '2025-01-18',
    decision_reason: 'Discount percentage exceeds policy limits',
    urgent: false
  }
];

export const mockAuthService = {
  login: async (username, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const user = MOCK_USERS.find(
          (u) => u.username === username && u.password === password
        );

        if (user) {
          const { password: _, ...userWithoutPassword } = user;
          const token = btoa(JSON.stringify(userWithoutPassword));
          resolve({
            access_token: token,
            user: userWithoutPassword
          });
        } else {
          reject({ detail: 'Invalid username or password' });
        }
      }, 500);
    });
  },

  getUserFromToken: (token) => {
    try {
      return JSON.parse(atob(token));
    } catch {
      return null;
    }
  }
};

export const mockRequestService = {
  createRequest: async (requestData, user) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRequest = {
          id: String(mockRequests.length + 1),
          employee_name: user.name,
          ...requestData,
          date: new Date().toISOString().split('T')[0],
          status: 'pending'
        };

        // Auto-approve/reject logic based on grade
        const gradeRules = {
          1: { maxExpense: 10000, maxLeave: 30 },
          2: { maxExpense: 25000, maxLeave: 36 },
          3: { maxExpense: 50000, maxLeave: 45 }
        };

        const rule = gradeRules[user.grade];
        if (requestData.type === 'expense' && rule) {
          if (requestData.value <= rule.maxExpense) {
            newRequest.status = 'approved';
            newRequest.decision_reason = `Auto-approved as per Grade ${user.grade} limits`;
          } else {
            newRequest.decision_reason = `Assigned to manager - exceeds Grade ${user.grade} limit of ₹${rule.maxExpense}`;
          }
        } else if (requestData.type === 'leave' && rule) {
          if (requestData.value <= rule.maxLeave) {
            newRequest.status = 'approved';
            newRequest.decision_reason = `Auto-approved as per Grade ${user.grade} limits`;
          } else {
            newRequest.decision_reason = `Assigned to manager - exceeds Grade ${user.grade} limit of ${rule.maxLeave} days`;
          }
        } else if (requestData.type === 'discount') {
          newRequest.decision_reason = 'Assigned to manager for review';
        }

        mockRequests.push(newRequest);
        resolve(newRequest);
      }, 500);
    });
  },

  getMyRequests: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockRequests);
      }, 300);
    });
  },

  getAssignedRequests: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const pending = mockRequests.filter((r) => r.status === 'pending');
        resolve(pending);
      }, 300);
    });
  },

  makeDecision: async (id, action, reason) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const request = mockRequests.find((r) => r.id === id);
        if (request) {
          request.status = action;
          request.decision_reason = reason;
        }
        resolve(request);
      }, 500);
    });
  },

  getReports: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const approved = mockRequests.filter((r) => r.status === 'approved').length;
        const rejected = mockRequests.filter((r) => r.status === 'rejected').length;
        const pending = mockRequests.filter((r) => r.status === 'pending').length;

        const leaves = mockRequests.filter((r) => r.type === 'leave').length;
        const expenses = mockRequests.filter((r) => r.type === 'expense').length;
        const discounts = mockRequests.filter((r) => r.type === 'discount').length;

        resolve({
          statusData: [
            { name: 'Approved', value: approved, fill: '#10B981' },
            { name: 'Rejected', value: rejected, fill: '#EF4444' },
            { name: 'Pending', value: pending, fill: '#F59E0B' }
          ],
          typeData: [
            { name: 'Leave', count: leaves, fill: '#2563EB' },
            { name: 'Expense', count: expenses, fill: '#8B5CF6' },
            { name: 'Discount', count: discounts, fill: '#10B981' }
          ]
        });
      }, 300);
    });
  },

  getRules: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          grade1: { maxExpense: 10000, maxLeave: 30 },
          grade2: { maxExpense: 25000, maxLeave: 36 },
          grade3: { maxExpense: 50000, maxLeave: 45 }
        });
      }, 300);
    });
  }
};
