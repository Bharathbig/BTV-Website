import * as React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useRegisterMutation, useGetLocalitiesQuery } from '@/store/apiSlice';
import { setCredentials } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Lock, Mail, User as UserIcon, MapPin, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const { data: localities } = useGetLocalitiesQuery();
  const groupedLocalities = React.useMemo(() => groupLocalitiesByState(localities), [localities]);

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [localityId, setLocalityId] = React.useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim() || !email.trim() || !password) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    try {
      const response = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        localityId: localityId ? Number(localityId) : undefined,
      }).unwrap();

      dispatch(setCredentials(response));
      toast.success(`Welcome to BTVNews, ${response.fullName}! Your account has been created.`);
      navigate('/');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Registration failed. Please check your details and try again.';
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
              Create an Account
            </CardTitle>
            <CardDescription className="text-xs text-gray-500 mt-1">
              Join BTVNews to read and engage with verified local news
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="e.g. Ramesh Naidu"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="pl-9 h-10 text-sm font-sans"
                  required
                />
              </div>
            </div>

            {/* Email Address */}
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

            {/* Preferred Locality */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">
                Preferred Locality <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                <select
                  value={localityId}
                  onChange={(e) => setLocalityId(e.target.value)}
                  className="w-full h-10 pl-9 pr-3 text-sm font-sans rounded-md border border-gray-300 bg-white hover:bg-gray-50 focus:ring-1 focus:ring-red-500 focus:outline-none"
                >
                  <option value="">Select your local district or area</option>
                  {Object.entries(groupedLocalities).map(([state, locs]) => (
                    <optgroup key={state} label={getStateDisplayName(state)}>
                      {locs.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 h-10 text-sm font-sans"
                  required
                  minLength={6}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-700">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  type="password"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-9 h-10 text-sm font-sans"
                  required
                  minLength={6}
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
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </Button>
          </form>

          <div className="pt-2 text-center text-xs text-gray-600 border-t border-gray-100">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-red-600 hover:underline">
              Sign In
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
