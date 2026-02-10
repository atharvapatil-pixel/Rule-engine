import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { validatePassword } from '@/utils/validation';
import bgImage from '@/assets/bg_image_alt.jpg';

export const RegisterPage = () => {
    const [formData, setFormData] = useState({
        username: '',
        name: '',
        grade: '1',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement> | { target: { id: string; value: string } }) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        const passwordCheck = validatePassword(formData.password);
        if (!passwordCheck.isValid) {
            setError(passwordCheck.message);
            return;
        }

        setLoading(true);

        try {
            await register(formData);
            toast.success('Account created successfully!');
            navigate('/dashboard');
        } catch (err: any) {
            const errorMessage = err.errors ? err.errors.join(', ') : (err.error || 'Registration failed. Please try again.');
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-full flex overflow-hidden font-inter relative bg-transparent">

            {/* Left side - Visual Content Section (Architectural Minimalist) */}
            <div className="hidden lg:flex flex-1 relative z-30 items-center justify-center p-12 overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 blur-[120px] rounded-full z-0" />

                <div className="relative z-10 backdrop-blur-2xl bg-gradient-to-br from-white/10 via-white/5 to-transparent p-10 rounded-[40px] max-w-xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.3)] border-t border-l border-white/20 border-b border-r border-black/10">
                    <blockquote className="text-white">
                        <p className="text-xl md:text-2xl font-extralight mb-12 leading-[1.4] tracking-wide">
                            "Every great achievement begins with a single step, empowered by smart foundations."
                        </p>
                        <div className="flex items-center gap-6">
                            <div className="h-px w-12 bg-white/20" />
                            <footer className="text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-300 opacity-70">
                                NexusCorp • Empowering Excellence
                            </footer>
                        </div>
                    </blockquote>
                </div>
            </div>

            {/* Right side - Register Form Section */}
            <div className="flex-1 flex items-center justify-center p-6 md:p-10 lg:p-12 relative z-30">
                <div className="w-full max-w-lg relative">
                    <div className="mb-10 transform translate-x-1">
                        <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-2 tracking-tighter">
                            Join Nexus
                        </h1>
                        <div className="h-2 w-20 bg-slate-900 mb-4 rounded-full shadow-lg" />
                        <p className="text-slate-800 text-lg uppercase tracking-[0.2em] font-black opacity-60">Corporate Onboarding</p>
                    </div>

                    <Card className="border-white/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] bg-white/40 backdrop-blur-3xl ring-1 ring-white/60">
                        <CardHeader className="py-6 px-8">
                            <CardTitle className="text-2xl font-black text-slate-900">Create Account</CardTitle>
                            <CardDescription className="text-slate-800 text-sm font-bold opacity-70">Register to join our smart approval ecosystem.</CardDescription>
                        </CardHeader>
                        <CardContent className="pb-8 px-8">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {error && (
                                    <Alert variant="destructive" className="py-3 bg-red-500/10 backdrop-blur-md border-red-200/50">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription className="text-sm font-semibold text-red-900">{error}</AlertDescription>
                                    </Alert>
                                )}

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-slate-600">Full Name</Label>
                                        <Input id="name" type="text" placeholder="John Doe" value={formData.name} onChange={handleInputChange} required className="h-11 bg-white/40 border-white focus:bg-white/60 text-base font-bold" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="username" className="text-xs font-black uppercase tracking-widest text-slate-600">Username</Label>
                                        <Input id="username" type="text" placeholder="j_doe" value={formData.username} onChange={handleInputChange} required className="h-11 bg-white/40 border-white focus:bg-white/60 text-base font-bold" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="grade" className="text-xs font-black uppercase tracking-widest text-slate-600">Grade</Label>

                                    <Select
                                        value={formData.grade}
                                        onValueChange={(value) => handleInputChange({ target: { id: 'grade', value } })}
                                    >
                                        <SelectTrigger className="w-full h-11 bg-white/40 border-white focus:bg-white/60 text-base font-bold rounded-md px-3 text-slate-900 border border-white focus:ring-2 focus:ring-slate-950/5 transition-all">
                                            <SelectValue placeholder="Select Grade" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1" className="font-bold cursor-pointer">Grade 1</SelectItem>
                                            <SelectItem value="2" className="font-bold cursor-pointer">Grade 2</SelectItem>
                                            <SelectItem value="3" className="font-bold cursor-pointer">Grade 3</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-600">Secure Password</Label>
                                    <div className="relative">
                                        <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={formData.password} onChange={handleInputChange} required className="h-11 bg-white/40 border-white focus:bg-white/60 pr-10 text-base font-bold" />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword" className="text-xs font-black uppercase tracking-widest text-slate-600">Confirm Password</Label>
                                    <Input id="confirmPassword" type="password" placeholder="••••••••" value={formData.confirmPassword} onChange={handleInputChange} required className="h-11 bg-white/40 border-white focus:bg-white/60 text-base font-bold" />
                                </div>

                                <Button type="submit" className="w-full h-12 mt-2 bg-slate-900 hover:bg-slate-800 text-white font-black shadow-xl" disabled={loading}>
                                    {loading ? 'Creating Account...' : 'Initialize Onboarding'}
                                </Button>
                            </form>

                            <div className="mt-6 text-center">
                                <p className="text-xs font-bold text-slate-600">
                                    Already a member?{' '}
                                    <Link to="/login" className="text-slate-900 hover:underline">Sign in instead</Link>
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
