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
import bgImage from '@/assets/bg_image_alt.jpg';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, login, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user && !authLoading) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.detail || "Login failed. Please try again.")
      toast.error(err.detail || "Login failed")
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden font-inter relative bg-transparent">

      {/* Left side - Visual Content Section (Architectural Minimalist) */}
      <div className="hidden lg:flex flex-1 relative z-30 items-center justify-center p-12 overflow-hidden">
        {/* Subtle Atmospheric Glow behind the card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 blur-[120px] rounded-full z-0" />

        <div className="relative z-10 backdrop-blur-2xl bg-gradient-to-br from-white/10 via-white/5 to-transparent p-10 rounded-[40px] max-w-xl shadow-[0_32px_80px_-20px_rgba(0,0,0,0.3)] border-t border-l border-white/20 border-b border-r border-black/10">
          <blockquote className="text-white">
            <p className="text-xl md:text-2xl font-extralight mb-12 leading-[1.4] tracking-wide">
              "Streamline your approval processes with intelligent automation and role-based workflows."
            </p>
            <div className="flex items-center gap-6">
              <div className="h-px w-12 bg-white/20" />
              <footer className="text-[10px] font-semibold uppercase tracking-[0.3em] text-slate-300 opacity-70">
                NexusCorp • Smart Approval Engine
              </footer>
            </div>
          </blockquote>
        </div>
      </div>

      {/* Right side - Login Form Section (Clean View) */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-10 lg:p-12 relative z-30">
        <div className="w-full max-w-lg relative">
          <div className="mb-10 transform translate-x-1">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-2 tracking-tighter" data-testid="login-title">
              NexusCorp
            </h1>
            <div className="h-2 w-20 bg-slate-900 mb-4 rounded-full shadow-lg" />
            <p className="text-slate-800 text-lg uppercase tracking-[0.2em] font-black opacity-60">Smart Approval Engine</p>
          </div>

          <Card className="border-white/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.2)] bg-white/40 backdrop-blur-3xl ring-1 ring-white/60">
            <CardHeader className="py-8 px-8">
              <CardTitle className="text-2xl font-black text-slate-900">Welcome back</CardTitle>
              <CardDescription className="text-slate-800 text-sm font-bold opacity-70">Access your enterprise dashboard securely.</CardDescription>
            </CardHeader>
            <CardContent className="pb-10 px-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <Alert variant="destructive" data-testid="login-error" className="py-3 bg-red-500/10 backdrop-blur-md border-red-200/50">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-sm font-semibold text-red-900">{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="username" className="text-xs font-black uppercase tracking-widest text-slate-600">Username</Label>
                  <Input
                    id="username"
                    data-testid="username-input"
                    type="text"
                    placeholder="nexus_member"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="h-12 bg-white/40 border-white focus:bg-white/60 focus:ring-4 focus:ring-slate-950/5 transition-all duration-300 text-base font-bold placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-600">Secure Token</Label>
                  <div className="relative group">
                    <Input
                      id="password"
                      data-testid="password-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 bg-white/40 border-white focus:bg-white/60 focus:ring-4 focus:ring-slate-950/5 transition-all duration-300 pr-10 text-base font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 transition-colors"
                      data-testid="toggle-password-visibility"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  data-testid="login-submit-btn"
                  className="w-full h-14 mt-4 bg-slate-900 hover:bg-slate-800 text-white text-lg font-black shadow-2xl shadow-slate-950/40 active:scale-[0.98] transition-all"
                  disabled={loading}
                >
                  {loading ? 'Validating...' : 'Sign in'}
                </Button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-xs font-bold text-slate-600">
                  New to Nexus?{' '}
                  <Link to="/register" className="text-slate-900 hover:underline">Create an account</Link>
                </p>
              </div>

              <div className="mt-10 p-5 bg-white/20 rounded-2xl border border-white/40 backdrop-blur-md">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Auth Access Keys:</p>
                <div className="text-[11px] grid grid-cols-1 gap-2 text-slate-900 leading-tight font-black">
                  <div className="flex justify-between border-b border-black/5 pb-1">
                    <span className="opacity-50 font-medium">EMPLOYEE</span> <span>employee1/2/3 | pass123</span>
                  </div>
                  <div className="flex justify-between border-b border-black/5 pb-1">
                    <span className="opacity-50 font-medium">MANAGER</span> <span>manager1/2/3 | pass123</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-50 font-medium">ADMIN</span> <span>admin1 | pass123</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
