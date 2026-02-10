import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Users, FileText } from 'lucide-react';
import { RulesTab } from '@/components/admin/RulesTab';
import { UsersTab } from '@/components/admin/UsersTab';
import { RequestsTab } from '@/components/admin/RequestsTab';
import { adminService } from '@/services/adminService';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, BarChart3 } from 'lucide-react';

export const AdminDashboardPage = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    // Persist active tab selection
    const [activeTab, setActiveTab] = useState(() => localStorage.getItem('adminActiveTab') || 'rules');

    // --- State Lifting for Users Tab ---
    const [userSearch, setUserSearch] = useState('');
    const [userRoleFilter, setUserRoleFilter] = useState('all');
    const [userGradeFilter, setUserGradeFilter] = useState('all');
    const [userSortBy, setUserSortBy] = useState('name');

    // --- State Lifting for Requests Tab ---
    const [reqSearch, setReqSearch] = useState('');
    const [reqStatusFilter, setReqStatusFilter] = useState('all');
    const [reqTypeFilter, setReqTypeFilter] = useState('all');
    const [reqSortBy, setReqSortBy] = useState('date');

    const [reports, setReports] = useState<any>(null);
    const [statsLoading, setStatsLoading] = useState(true);

    const loadStats = async () => {
        try {
            const data = await adminService.getReports();
            setReports(data);
        } catch (error) {
            console.error('Failed to load stats:', error);
        } finally {
            setStatsLoading(false);
        }
    };

    React.useEffect(() => {
        loadStats();
    }, []);

    const handleTabChange = (val: string) => {
        setActiveTab(val);
        localStorage.setItem('adminActiveTab', val);
    };

    const getStatValue = (name: string) => {
        if (!reports) return 0;
        if (name === 'Total') {
            return reports.statusData.reduce((sum: number, item: any) => sum + item.value, 0);
        }
        return reports.statusData.find((d: any) => d.name === name)?.value || 0;
    };

    return (
        <div className="p-6 md:p-8 lg:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Control</h1>
                    <p className="text-slate-500 font-medium mt-1">Manage global rules, personnel, and request flow.</p>
                </div>
            </div>


            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full space-y-8">
                <TabsList className="grid w-full grid-cols-3 lg:w-[600px] h-14 p-1 bg-slate-100/80 backdrop-blur-sm rounded-2xl">
                    <TabsTrigger
                        value="rules"
                        className="rounded-xl h-12 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all"
                    >
                        <Settings className="w-4 h-4 mr-2" />
                        Protocols
                    </TabsTrigger>
                    <TabsTrigger
                        value="users"
                        className="rounded-xl h-12 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all"
                    >
                        <Users className="w-4 h-4 mr-2" />
                        Registry
                    </TabsTrigger>
                    <TabsTrigger
                        value="requests"
                        className="rounded-xl h-12 text-xs font-bold uppercase tracking-wider data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm transition-all"
                    >
                        <FileText className="w-4 h-4 mr-2" />
                        Global Records
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="rules" className="focus-visible:outline-none focus-visible:ring-0">
                    <RulesTab />
                </TabsContent>

                <TabsContent value="users" className="focus-visible:outline-none focus-visible:ring-0">
                    <UsersTab
                        searchQuery={userSearch} setSearchQuery={setUserSearch}
                        filterRole={userRoleFilter} setFilterRole={setUserRoleFilter}
                        filterGrade={userGradeFilter} setFilterGrade={setUserGradeFilter}
                        sortBy={userSortBy} setSortBy={setUserSortBy}
                    />
                </TabsContent>

                <TabsContent value="requests" className="focus-visible:outline-none focus-visible:ring-0">
                    <RequestsTab
                        searchQuery={reqSearch} setSearchQuery={setReqSearch}
                        filterStatus={reqStatusFilter} setFilterStatus={setReqStatusFilter}
                        filterType={reqTypeFilter} setFilterType={setReqTypeFilter}
                        sortBy={reqSortBy} setSortBy={setReqSortBy}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
};
