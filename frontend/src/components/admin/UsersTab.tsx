import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '@/services/adminService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Users, Shield, Briefcase, Search, Filter, ArrowUpDown, Award } from 'lucide-react';
import { toast } from 'sonner';

interface UsersTabProps {
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    filterRole: string;
    setFilterRole: (val: string) => void;
    filterGrade: string;
    setFilterGrade: (val: string) => void;
    sortBy: string;
    setSortBy: (val: string) => void;
}

export const UsersTab: React.FC<UsersTabProps> = ({
    searchQuery, setSearchQuery,
    filterRole, setFilterRole,
    filterGrade, setFilterGrade,
    sortBy, setSortBy
}) => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await adminService.getUsers();
            setUsers(data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const filteredAndSortedUsers = useMemo(() => {
        return users
            .filter((user: any) => {
                const searchLower = searchQuery.toLowerCase();
                const matchesSearch = user.name.toLowerCase().includes(searchLower) ||
                    user.username.toLowerCase().includes(searchLower);
                const matchesRole = filterRole === 'all' || user.role === filterRole;
                const matchesGrade = filterGrade === 'all' || user.grade === parseInt(filterGrade);
                return matchesSearch && matchesRole && matchesGrade;
            })
            .sort((a, b) => {
                if (sortBy === 'name') return a.name.localeCompare(b.name);
                if (sortBy === 'role') return a.role.localeCompare(b.role);
                if (sortBy === 'grade') return a.grade - b.grade;
                return 0;
            });
    }, [users, searchQuery, filterRole, filterGrade, sortBy]);


    if (loading) {
        return (
            <div className="flex h-[40vh] items-center justify-center">
                <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-24">
            {/* Statistics Grid */}
            <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                                <Users className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Personnel</p>
                                <p className="text-3xl font-black text-slate-900">{users.length}</p>
                            </div>
                        </div>
                    </div>
                </Card>
                <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white shadow-lg shadow-slate-500/30">
                                <Briefcase className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Managers</p>
                                <p className="text-3xl font-black text-slate-900">{users.filter(u => u.role === 'manager').length}</p>
                            </div>
                        </div>
                    </div>
                </Card>
                <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all">
                    <div className="p-6">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white shadow-lg shadow-red-500/30">
                                <Shield className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">System Admins</p>
                                <p className="text-3xl font-black text-slate-900">{users.filter(u => u.role === 'admin').length}</p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Search and Filter Toolbar */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder="Search by name or username..."
                        className="pl-9 h-10 bg-white border-slate-200"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <Select value={filterRole} onValueChange={setFilterRole}>
                        <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Roles</SelectItem>
                            <SelectItem value="employee">Employee</SelectItem>
                            <SelectItem value="manager">Manager</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={filterGrade} onValueChange={setFilterGrade}>
                        <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                            <Filter className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Grade" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Grades</SelectItem>
                            <SelectItem value="1">Grade 1</SelectItem>
                            <SelectItem value="2">Grade 2</SelectItem>
                            <SelectItem value="3">Grade 3</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={sortBy} onValueChange={setSortBy}>
                        <SelectTrigger className="w-[140px] h-10 bg-white border-slate-200">
                            <ArrowUpDown className="w-4 h-4 mr-2" />
                            <SelectValue placeholder="Sort" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="name">Name</SelectItem>
                            <SelectItem value="role">Role</SelectItem>
                            <SelectItem value="grade">Grade</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/80 border-b border-slate-200 flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-lg font-black tracking-tight">Personnel Registry</CardTitle>
                        <CardDescription className="text-xs font-bold text-slate-500">Manage organizational authority and access levels.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchUsers} className="h-10 px-4 bg-white hover:bg-slate-50 font-bold text-[10px] uppercase tracking-widest border-slate-300">
                        <RefreshCw className="h-3 w-3 mr-2" />
                        Refresh Status
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-100/50">
                            <TableRow className="hover:bg-transparent border-slate-200">
                                <TableHead className="py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Identity</TableHead>
                                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Clearance</TableHead>
                                <TableHead className="text-[10px] font-black uppercase tracking-widest text-slate-600">Grade</TableHead>
                                <TableHead className="text-right py-4 px-6 text-[10px] font-black uppercase tracking-widest text-slate-600">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAndSortedUsers.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-8 text-center text-slate-500">
                                        {users.length === 0 ? "No users found." : "No matching users found."}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredAndSortedUsers.map((user) => (
                                    <TableRow key={user.username} className="hover:bg-slate-50/50 border-slate-200 transition-colors">
                                        <TableCell className="py-5 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className={`h-11 w-11 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md ${user.role === 'admin'
                                                    ? 'bg-gradient-to-br from-red-500 to-red-600'
                                                    : user.role === 'manager'
                                                        ? 'bg-gradient-to-br from-slate-700 to-slate-900'
                                                        : 'bg-gradient-to-br from-blue-500 to-blue-600'
                                                    }`}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 text-sm leading-none mb-1.5">{user.name}</p>
                                                    <p className="text-[10px] font-medium text-slate-500">{user.username}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={`font-bold uppercase text-[9px] tracking-wider px-3 py-1.5 rounded-lg border-2 ${user.role === 'admin'
                                                    ? 'border-red-200 bg-red-50 text-red-700'
                                                    : user.role === 'manager'
                                                        ? 'border-slate-300 bg-slate-50 text-slate-700'
                                                        : 'border-blue-200 bg-blue-50 text-blue-700'
                                                    }`}
                                            >
                                                {user.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {user.role === 'employee' && (
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100">
                                                    <Award className="h-3 w-3 text-slate-600" />
                                                    <span className="font-bold text-slate-900 text-xs">Grade {user.grade}</span>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right py-5 px-6">
                                            {user.role === 'manager' && (
                                                <div className="flex items-center justify-end gap-2">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase italic">Global Manager</span>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                )))
                            }
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};
