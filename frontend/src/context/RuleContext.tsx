import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminService } from '@/services/adminService';
import { useAuth } from '@/context/AuthContext';
import { GradeRules } from '@/types';

interface RuleContextType {
    rules: GradeRules | null;
    loading: boolean;
    refreshRules: () => Promise<void>;
    getLimit: (role: string, grade: number, type: string) => number | null;
    isWithinLimit: (role: string, grade: number, type: string, value: string | number) => boolean;
}

const RuleContext = createContext<RuleContextType | null>(null);

export const RuleProvider = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated } = useAuth();
    const [rules, setRules] = useState<GradeRules | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchRules = async () => {
        if (!isAuthenticated) {
            setRules(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const data = await adminService.getRules();
            setRules(data);
        } catch (error) {
            console.error('Failed to fetch rules:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRules();
    }, [isAuthenticated]);

    const refreshRules = async () => {
        await fetchRules();
    };

    const getLimit = (role: string, grade: number, type: string) => {
        if (role !== 'employee' || !grade || !rules) return null;
        const gradeKey = `grade${grade}`;
        const gradeRules = rules[gradeKey];
        if (!gradeRules) {
            console.warn(`Rules for ${gradeKey} not found`, rules);
            return null;
        }

        if (type === 'expense') return gradeRules.maxExpense;
        if (type === 'leave') return gradeRules.maxLeave;
        if (type === 'discount') return gradeRules.maxDiscount;
        return null;
    };

    const isWithinLimit = (role: string, grade: number, type: string, value: string | number) => {
        const limit = getLimit(role, grade, type);
        if (limit === null) return false;
        return parseFloat(String(value)) <= limit;
    };

    return (
        <RuleContext.Provider value={{ rules, loading, refreshRules, getLimit, isWithinLimit }}>
            {children}
        </RuleContext.Provider>
    );
};

export const useRules = () => {
    const context = useContext(RuleContext);
    if (!context) {
        throw new Error('useRules must be used within a RuleProvider');
    }
    return context;
};
