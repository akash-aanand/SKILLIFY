import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { GraduationCap, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input, Button } from '../../components/ui/FormInputs';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Employee ID or Email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: false }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await login(data.identifier, data.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    const demos = {
      ADMIN: { id: '159838', pass: 'admin123' },
      MANAGER: { id: '159834', pass: 'manager123' },
      EMPLOYEE: { id: '160122', pass: 'user123' }
    };
    setValue('identifier', demos[role].id);
    setValue('password', demos[role].pass);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-sidebar-bg flex-col justify-between p-12 text-white">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-primary-500 p-2 rounded-xl">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SKILLIFY</h1>
              <p className="text-xs text-primary-200 font-semibold tracking-widest uppercase">Learn • Track • Grow</p>
            </div>
          </div>

          <div className="space-y-6 max-w-md">
            <h2 className="text-4xl font-bold leading-tight">Master your professional growth journey.</h2>
            <p className="text-gray-400 text-lg">
              Track certifications, identify skill gaps, and unlock personalized learning paths tailored for your career.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -top-24 -left-12 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl"></div>
          <div className="bg-gray-800/50 backdrop-blur-md p-6 rounded-2xl border border-gray-700">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary-500 rounded-full flex items-center justify-center font-bold">JD</div>
              <div>
                <p className="font-semibold">Jane Doe</p>
                <p className="text-xs text-gray-400">Senior Software Engineer</p>
              </div>
            </div>
            <p className="text-sm text-gray-300 italic">
              "Skillify helped me transition to a Cloud Architect role by highlighting exactly which certifications I needed."
            </p>
          </div>
          <p className="mt-12 text-sm text-gray-500">© 2026 Skillify Inc. All rights reserved.</p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-page">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <div className="lg:hidden flex items-center justify-center gap-2 mb-6">
              <GraduationCap className="w-8 h-8 text-primary-600" />
              <span className="text-2xl font-bold text-ink">SKILLIFY</span>
            </div>
            <h3 className="text-2xl font-bold text-ink">Welcome back</h3>
            <p className="text-muted mt-2">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Employee ID or Email"
              placeholder="e.g. 159838 or name@skillify.com"
              {...register('identifier')}
              error={errors.identifier?.message}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                {...register('password')}
                error={errors.password?.message}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-muted hover:text-ink rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('rememberMe')} className="w-4 h-4 rounded border-border text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-muted">Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => toast('Demo mode: click one of the role buttons below to populate credentials.')}
                className="text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" className="w-full" loading={loading}>
              Sign In
            </Button>
          </form>

          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-page px-2 text-muted font-medium">Demo accounts</span></div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {['ADMIN', 'MANAGER', 'EMPLOYEE'].map(role => (
                <button
                  key={role}
                  onClick={() => handleDemoLogin(role)}
                  className="px-4 py-2 bg-white border border-border rounded-lg text-xs font-semibold hover:bg-primary-50 hover:border-primary-200 transition-all"
                >
                  {role.charAt(0) + role.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-muted">
            Demo environment — select any role chip above or ask HR/Admin to onboard your account.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
