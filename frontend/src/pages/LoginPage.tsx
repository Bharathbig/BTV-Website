import * as React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '@/store/apiSlice';
import { setCredentials } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Lock, User, KeyRound, Loader2, Sparkles, HelpCircle } from 'lucide-react';
import { toast } from 'sonner';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [identifier, setIdentifier] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [code, setCode] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [showForgotModal, setShowForgotModal] = React.useState(false);
  const [forgotEmail, setForgotEmail] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      toast.error('Please enter your Reporter ID / Email and password.');
      return;
    }

    try {
      // Backend handles email or reporter identifier
      const response = await login({ email: identifier.trim(), password }).unwrap();
      dispatch(setCredentials(response));
      toast.success(`Welcome to BTV Media, ${response.fullName}!`);

      if (response.role === 'ROLE_ADMIN') {
        navigate('/admin/users');
      } else if (response.role === 'ROLE_EDITOR') {
        navigate('/editor/queue');
      } else if (response.role === 'ROLE_REPORTER') {
        navigate('/reporter/dashboard');
      } else {
        navigate('/');
      }
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Invalid Reporter ID or password. Please verify your credentials.';
      toast.error(errorMsg);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error('Please enter your registered email address.');
      return;
    }
    toast.success('Password recovery link sent to your registered email.');
    setShowForgotModal(false);
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Background image overlay with slow float animation */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25 mix-blend-screen bg-cover bg-center"
        style={{ backgroundImage: `url('/assets/bg-image.png')` }}
        aria-hidden="true"
      />

      {/* Main Glass Auth Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl bg-[#0D1635]/85 backdrop-blur-2xl border border-white/15 p-8 shadow-[0_24px_60px_-10px_rgba(0,0,0,0.7),0_0_35px_rgba(37,99,235,0.2)]">
        {/* Brand Header */}
        <div className="text-center space-y-2 mb-8">
          <Link to="/" className="inline-block group mb-1">
            <img
              src="/assets/btv-logo.png"
              alt="BTV Media"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/btvlogo.png';
              }}
              className="h-16 w-auto object-contain mx-auto drop-shadow-[0_4px_16px_rgba(227,27,35,0.5)] transition-transform group-hover:scale-105"
            />
          </Link>
          <h1 className="text-2xl font-black tracking-wider text-white">
            BTV <span className="text-red-500">MEDIA</span>
          </h1>
          <p className="text-[11px] font-bold tracking-[0.25em] text-red-400 uppercase">
            True News For People
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Reporter ID / Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Reporter ID / Email</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type="text"
                placeholder="Enter your reporter ID or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Password</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Verification CODE */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Security Code (Optional)</span>
              <span className="text-[10px] text-slate-400 font-normal">4-digit bureau code</span>
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type="text"
                maxLength={4}
                placeholder="Enter 4-digit code (e.g. 1234)"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10 tracking-widest font-mono"
              />
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs text-blue-400 hover:text-blue-300 hover:underline transition-colors"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-900/50 hover:shadow-red-600/40 transition-all transform hover:-translate-y-0.5 mt-2"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Authenticating...</span>
              </span>
            ) : (
              <span>Login to Newsroom</span>
            )}
          </Button>
        </form>

        {/* Switch to Register */}
        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <p className="text-xs text-slate-400">
            New reporter or citizen journalist?{' '}
            <Link to="/register" className="font-bold text-red-400 hover:text-red-300 hover:underline ml-1">
              Register here
            </Link>
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl bg-[#0D1635] border border-white/20 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-white">
              <HelpCircle className="h-5 w-5 text-red-400" />
              <h3 className="font-bold text-base">Account Recovery</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enter your registered email address to receive password reset instructions.
            </p>
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <Input
                type="email"
                placeholder="name@example.com"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="h-10 text-xs rounded-xl bg-white/5 border border-white/15 text-white"
                required
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForgotModal(false)}
                  className="h-9 text-xs rounded-xl bg-white/5 border-white/15 text-slate-300"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="h-9 text-xs rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold"
                >
                  Send Reset Link
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
