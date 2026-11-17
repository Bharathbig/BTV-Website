import * as React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useRegisterMutation, useGetLocalitiesQuery } from '@/store/apiSlice';
import { setCredentials } from '@/store/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Mail, User, MapPin, Calendar, Phone, Image as ImageIcon, X, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { isLoading }] = useRegisterMutation();
  const { data: localities } = useGetLocalitiesQuery();
  const groupedLocalities = React.useMemo(() => groupLocalitiesByState(localities), [localities]);

  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [dob, setDob] = React.useState('');
  const [mobileNumber, setMobileNumber] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [localityId, setLocalityId] = React.useState<string>('');
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Photo file size exceeds 2 MB limit.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!fullName || !email.trim() || !password) {
      toast.error('Please fill in your name, email, and password.');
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
        fullName,
        email: email.trim(),
        password,
        localityId: localityId ? Number(localityId) : undefined,
      }).unwrap();

      dispatch(setCredentials(response));
      toast.success(`Welcome to BTV Media, ${response.fullName}!`);
      navigate('/');
    } catch (err: unknown) {
      const errorMsg =
        (err as { data?: { detail?: string } })?.data?.detail ||
        'Registration failed. Please check your details and try again.';
      toast.error(errorMsg);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Background image overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-20 mix-blend-screen bg-cover bg-center"
        style={{ backgroundImage: `url('/assets/bg-image.png')` }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl rounded-3xl bg-[#0D1635]/85 backdrop-blur-2xl border border-white/15 p-8 shadow-[0_24px_60px_-10px_rgba(0,0,0,0.7),0_0_35px_rgba(37,99,235,0.2)]">
        {/* Brand Header */}
        <div className="text-center space-y-2 mb-8">
          <Link to="/" className="inline-block group mb-1">
            <img
              src="/assets/btv-logo.png"
              alt="BTV Media"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/btvlogo.png';
              }}
              className="h-14 w-auto object-contain mx-auto drop-shadow-[0_4px_16px_rgba(227,27,35,0.5)] transition-transform group-hover:scale-105"
            />
          </Link>
          <h1 className="text-2xl font-black tracking-wider text-white">
            BTV <span className="text-red-500">MEDIA</span>
          </h1>
          <p className="text-[11px] font-bold tracking-[0.25em] text-red-400 uppercase">
            Reporter & Citizen Registration
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* First Name & Last Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">First Name *</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  type="text"
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Last Name *</label>
              <Input
                type="text"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                required
              />
            </div>
          </div>

          {/* DOB & Mobile Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Date of Birth</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white focus:border-blue-500 focus:bg-white/10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Mobile Number</label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                />
              </div>
            </div>
          </div>

          {/* Email ID */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Email Address *</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                required
              />
            </div>
          </div>

          {/* Primary Locality / Bureau */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Primary Reporting Bureau / Locality</label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-red-400 pointer-events-none" />
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full pl-10 pr-4 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white focus:border-blue-500 focus:bg-[#070D24] appearance-none cursor-pointer"
              >
                <option value="" className="bg-[#070D24] text-white">Select Regional Bureau</option>
                {Object.keys(groupedLocalities).map((state) => (
                  <optgroup key={state} label={getStateDisplayName(state)} className="bg-[#0B1230] text-red-300 font-bold">
                    {groupedLocalities[state].map((loc) => (
                      <option key={loc.id} value={loc.id} className="bg-[#070D24] text-white">
                        {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''} - {loc.district}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          {/* Profile Photo Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Profile Photo</span>
              <span className="text-[10px] text-slate-400">Max 2 MB</span>
            </label>
            <div className="flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/15">
              {photoPreview ? (
                <div className="relative h-14 w-14 rounded-xl overflow-hidden border border-white/20 shrink-0">
                  <img src={photoPreview} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px]"
                    aria-label="Remove photo"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="h-14 w-14 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center text-slate-400 shrink-0">
                  <ImageIcon className="h-6 w-6" />
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Password *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <Input
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Confirm Password *</label>
              <Input
                type="password"
                placeholder="Re-type password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-11 text-xs rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white/10"
                required
              />
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-red-900/50 hover:shadow-red-600/40 transition-all transform hover:-translate-y-0.5 mt-4"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating Account...</span>
              </span>
            ) : (
              <span>Complete Registration</span>
            )}
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 text-center">
          <p className="text-xs text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-red-400 hover:text-red-300 hover:underline ml-1">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
