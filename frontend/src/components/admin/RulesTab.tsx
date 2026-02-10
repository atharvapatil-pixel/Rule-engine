import React, { useState, useEffect } from 'react';
import { useRules } from '@/context/RuleContext';
import { adminService } from '@/services/adminService';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RefreshCw, Settings, Award, PenSquare, IndianRupee, Calendar, Percent } from 'lucide-react';
import { toast } from 'sonner';

export const RulesTab = () => {
    const { refreshRules } = useRules();
    const [rules, setRules] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editingGrade, setEditingGrade] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<any>({ maxExpense: '', maxLeave: '', maxDiscount: '' });

    useEffect(() => {
        fetchRules();
    }, []);

    const fetchRules = async () => {
        setLoading(true);
        try {
            const data = await adminService.getRules();
            setRules(data);
        } catch (error) {
            toast.error('Failed to fetch rules');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (grade: number) => {
        setEditingGrade(grade);
        setEditForm({
            maxExpense: String(rules[`grade${grade}`].maxExpense),
            maxLeave: String(rules[`grade${grade}`].maxLeave),
            maxDiscount: String(rules[`grade${grade}`].maxDiscount || 0)
        });
    };

    const handleSaveEdit = async () => {
        setSaving(true);
        try {
            const updatedRules = {
                ...rules,
                [`grade${editingGrade}`]: {
                    maxExpense: Number(editForm.maxExpense),
                    maxLeave: Number(editForm.maxLeave),
                    maxDiscount: Number(editForm.maxDiscount)
                }
            };
            await adminService.updateRules(updatedRules);
            await refreshRules();
            setRules(updatedRules);
            setEditingGrade(null);
            toast.success('Protocol parameters updated successfully');
        } catch (error: any) {
            toast.error(error.error || 'Failed to update rules');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    if (!rules) return null;

    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((grade) => {
                    const gradeColors: { [key: number]: string } = {
                        1: 'bg-blue-500 shadow-blue-500/30',
                        2: 'bg-purple-500 shadow-purple-500/30',
                        3: 'bg-emerald-500 shadow-emerald-500/30'
                    };

                    return (
                        <Card key={grade} className="border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 group">
                            <div className="p-6 space-y-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex gap-4">
                                        <div className={`h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${gradeColors[grade as keyof typeof gradeColors]}`}>
                                            <Award className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-slate-900">Grade {grade}</h3>
                                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Employee Level {grade}</p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEditClick(grade)}
                                        className="opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100 rounded-xl"
                                    >
                                        <PenSquare className="h-4 w-4 text-slate-400" />
                                    </Button>
                                </div>

                                <div className="space-y-4 pt-2">
                                    <div>
                                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                            <IndianRupee className="h-3 w-3" />
                                            Maximum Expense
                                        </div>
                                        <div className="text-3xl font-black text-slate-900 tracking-tight">
                                            ₹{rules[`grade${grade}`]?.maxExpense.toLocaleString()}
                                        </div>
                                        <p className="text-[10px] font-medium text-slate-400 mt-1">Auto-approval limit</p>
                                    </div>

                                    <div className="w-full h-px bg-slate-100" />

                                    <div>
                                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                            <Calendar className="h-3 w-3" />
                                            Maximum Leave Days
                                        </div>
                                        <div className="text-3xl font-black text-slate-900 tracking-tight">
                                            {rules[`grade${grade}`]?.maxLeave} days
                                        </div>
                                        <p className="text-[10px] font-medium text-slate-400 mt-1">Annual leave limit</p>
                                    </div>

                                    <div className="w-full h-px bg-slate-100" />

                                    <div>
                                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
                                            <Percent className="h-3 w-3" />
                                            Maximum Discount
                                        </div>
                                        <div className="text-3xl font-black text-slate-900 tracking-tight">
                                            {rules[`grade${grade}`]?.maxDiscount || 0}%
                                        </div>
                                        <p className="text-[10px] font-medium text-slate-400 mt-1">Auto-approval percentage</p>
                                    </div>
                                </div>

                                <div className="pt-4 mt-auto">
                                    <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 font-medium leading-relaxed">
                                        <span className="font-bold text-slate-900">Note:</span> Requests exceeding these limits will be assigned to a manager for manual review.
                                    </div>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <Dialog open={!!editingGrade} onOpenChange={(open) => !open && setEditingGrade(null)}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <span className="bg-slate-100 p-2 rounded-lg">
                                <Settings className="h-5 w-5 text-slate-600" />
                            </span>
                            Edit Grade {editingGrade} Protocols
                        </DialogTitle>
                        <DialogDescription>
                            Adjust the auto-approval thresholds for Grade {editingGrade} employees.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-4">
                        <div className="space-y-4">
                            <Label htmlFor="maxExpense" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Expense Limit</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                                <Input
                                    id="maxExpense"
                                    type="text"
                                    inputMode="numeric"
                                    value={editForm.maxExpense}
                                    onChange={(e) => setEditForm({ ...editForm, maxExpense: e.target.value })}
                                    className="pl-7 font-medium"
                                />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="maxLeave" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Leave Days</Label>
                            <div className="relative">
                                <Input
                                    id="maxLeave"
                                    type="text"
                                    inputMode="numeric"
                                    value={editForm.maxLeave}
                                    onChange={(e) => setEditForm({ ...editForm, maxLeave: e.target.value })}
                                    className="pr-16 font-medium"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">DAYS</span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Label htmlFor="maxDiscount" className="text-xs font-bold uppercase tracking-wider text-slate-500">Max Discount %</Label>
                            <div className="relative">
                                <Input
                                    id="maxDiscount"
                                    type="text"
                                    inputMode="numeric"
                                    value={editForm.maxDiscount}
                                    onChange={(e) => setEditForm({ ...editForm, maxDiscount: e.target.value })}
                                    className="pr-16 font-medium"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingGrade(null)}>Cancel</Button>
                        <Button onClick={handleSaveEdit} disabled={saving} className="bg-slate-900 hover:bg-slate-800">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};
