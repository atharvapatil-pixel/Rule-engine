export interface User {
    id: number;
    username: string;
    name: string;
    role: 'employee' | 'manager' | 'admin';
    grade?: number;
}

export interface Rule {
    maxExpense: number;
    maxLeave: number;
    maxDiscount: number;
}

export interface GradeRules {
    [key: string]: Rule;
}

export interface Request {
    id: number;
    type: 'leave' | 'expense' | 'discount';
    value: number | string;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    decision_reason?: string;
    proof_url?: string;
    urgent?: boolean;
    date: string;
    employee_name?: string;
    processed_by?: string;
    employee_grade?: number;
}
