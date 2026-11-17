import * as React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from '@/store/apiSlice';
import { setCredentials } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Lock, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    try {
      const response = await login({ email, password }).unwrap();
      dispatch(setCredentials(response));
      toast.success(`Welcome back, ${response.fullName}!`);

      if (response.role === 'ROLE_ADMIN') {
        navigate('/admin/users');
      } else if (response.role === 'ROLE_EDITOR') {
        navigate('/editor');
      } else if (response.role === 'ROLE_REPORTER') {
        navigate('/reporter');
      } else {
        navigate('/');
      }
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Invalid email or password. Please try again.';
      toast.error(errorMsg);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[calc(100vh-180px)]">
      <Card className="w-full max-w-md shadow-xl border-gray-200">
        <CardHeader className="text-center space-y-3 pb-6">
          <Link to="/" className="inline-block mx-auto hover:opacity-90 transition-opacity">
            <img src="/btvlogo.png" alt="BTVNews" className="h-16 sm:h-20 w-auto object-contain mx-auto" />
          </Link>
          <div>
            <CardTitle className="text-2xl font-black text-gray-900">
              Account Login
            </CardTitle>
            <CardDescription className="text-xs text-gray-500 mt-1">
              Sign in with your email address and password
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 h-10 text-sm font-sans"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 h-10 text-sm font-sans"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm gap-2 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          <div className="pt-2 text-center text-xs text-gray-600 border-t border-gray-100">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-red-600 hover:underline">
              Create an Account
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
