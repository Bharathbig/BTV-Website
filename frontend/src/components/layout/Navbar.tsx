import * as React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/store';
import { logout } from '@/store/authSlice';
import {
  useGetCategoriesQuery,
  useGetLocalitiesQuery,
  useGetPublicArticlesQuery,
} from '@/store/apiSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { groupLocalitiesByState, getStateDisplayName } from '@/utils/localityUtils';
import {
  Flame,
  Search,
  User as UserIcon,
  LogOut,
  PenTool,
  CheckSquare,
  Shield,
  MapPin,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: localities } = useGetLocalitiesQuery();
  const { data: categories } = useGetCategoriesQuery();
  const { data: breakingData } = useGetPublicArticlesQuery({ breaking: true, size: 5 });

  const groupedLocalities = React.useMemo(() => groupLocalitiesByState(localities), [localities]);

  const [searchQuery, setSearchQuery] = React.useState(searchParams.get('q') || '');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = React.useState(false);

  const selectedLocality = searchParams.get('locality') || '';
  const selectedCategory = searchParams.get('category') || '';

  const handleLocalityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const loc = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    if (loc) {
      newParams.set('locality', loc);
    } else {
      newParams.delete('locality');
    }
    newParams.delete('page');
    setSearchParams(newParams);
    navigate(`/?${newParams.toString()}`);
  };

  const handleCategoryClick = (categorySlug: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (categorySlug && categorySlug !== selectedCategory) {
      newParams.set('category', categorySlug);
    } else {
      newParams.delete('category');
    }
    newParams.delete('page');
    setSearchParams(newParams);
    navigate(`/?${newParams.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      newParams.set('q', searchQuery.trim());
    } else {
      newParams.delete('q');
    }
    newParams.delete('page');
    setSearchParams(newParams);
    navigate(`/?${newParams.toString()}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const breakingArticles = breakingData?.content || [];

  const formatRoleLabel = (role: string) => {
    switch (role) {
      case 'ROLE_ADMIN':
        return 'Admin';
      case 'ROLE_EDITOR':
        return 'Editor';
      case 'ROLE_REPORTER':
        return 'Reporter';
      default:
        return 'Member';
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#070D24]/90 backdrop-blur-xl shadow-2xl text-slate-100">
      {/* Top Bar: Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <div className="bg-gradient-to-r from-red-950/90 via-red-900/80 to-[#070D24] text-white text-xs py-1.5 px-4 border-b border-red-500/30 overflow-hidden">
          <div className="container mx-auto flex items-center gap-3">
            <span className="flex items-center gap-1 font-black uppercase tracking-wider bg-red-600 px-2.5 py-0.5 rounded-full text-[11px] shrink-0 shadow-sm animate-pulse">
              <Flame className="h-3.5 w-3.5 text-yellow-300" />
              BREAKING
            </span>
            <div className="flex-1 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-6">
              {breakingArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/article/${art.slug}`}
                  className="hover:underline flex items-center gap-2 text-slate-200 hover:text-white transition-colors"
                >
                  <span className="text-[#F3C74A] font-bold">[{art.localityName}]</span>
                  <span className="font-telugu">{art.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <div className="container mx-auto px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          {/* Brand Logo & Title */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/btvlogo.png"
              alt="BTV News"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/assets/btv-logo.png';
              }}
              className="h-11 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105 drop-shadow-[0_2px_8px_rgba(227,27,35,0.4)]"
            />
            <div className="hidden sm:flex flex-col leading-none">
              <span className="text-base font-black tracking-wider text-white group-hover:text-red-400 transition-colors">
                BTV MEDIA
              </span>
              <span className="text-[10px] font-bold tracking-widest text-[#F3C74A]">
                NEWS SYSTEM
              </span>
            </div>
          </Link>

          {/* Search & Locality Dropdown (Desktop) */}
          <div className="hidden lg:flex items-center gap-2.5 flex-1 max-w-xl mx-2">
            {/* Locality Selector */}
            <div className="relative w-56 shrink-0">
              <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-red-500 pointer-events-none" />
              <select
                value={selectedLocality}
                onChange={handleLocalityChange}
                aria-label="Filter news by region or district"
                className="w-full h-9 pl-8 pr-7 text-xs font-medium rounded-lg border border-white/15 bg-slate-900/80 text-slate-200 hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none appearance-none"
              >
                <option value="" className="bg-[#0B132B] text-white">All Regions (అన్ని ప్రాంతాలు)</option>
                {Object.entries(groupedLocalities).map(([state, locs]) => (
                  <optgroup key={state} label={getStateDisplayName(state)} className="bg-[#0B132B] text-[#F3C74A] font-bold">
                    {locs.map((loc) => (
                      <option key={loc.id} value={loc.slug} className="bg-[#0B132B] text-white">
                        {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative flex-1">
              <Input
                type="text"
                placeholder="Search news in English or Telugu..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="h-9 pr-9 text-xs bg-slate-900/80 border-white/15 text-white placeholder-slate-400 focus:border-red-500 focus:ring-1 focus:ring-red-500 rounded-lg"
              />
              <button
                type="submit"
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-[#F3C74A] transition-colors"
                title="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* User & Direct Management Consoles */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                {/* 1. ADMIN USER MANAGEMENT CONSOLE (Prominent Button) */}
                {user.role === 'ROLE_ADMIN' && (
                  <Link to="/admin/users">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs font-bold border-purple-500/40 bg-purple-950/60 hover:bg-purple-900/80 text-purple-200 shadow-sm transition-all hover:scale-102"
                    >
                      <Shield className="h-3.5 w-3.5 text-purple-400" />
                      <span>Admin Console</span>
                    </Button>
                  </Link>
                )}

                {/* 2. ARTICLE APPROVAL CONSOLE / EDITOR DESK (Prominent Button) */}
                {(user.role === 'ROLE_EDITOR' || user.role === 'ROLE_ADMIN') && (
                  <Link to="/editor">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs font-bold border-blue-500/40 bg-blue-950/60 hover:bg-blue-900/80 text-blue-200 shadow-sm transition-all hover:scale-102"
                    >
                      <CheckSquare className="h-3.5 w-3.5 text-blue-400" />
                      <span>Editor Desk</span>
                    </Button>
                  </Link>
                )}

                {/* 3. REPORTER STUDIO & CARD STUDIO (Prominent Button) */}
                {(user.role === 'ROLE_REPORTER' || user.role === 'ROLE_ADMIN') && (
                  <Link to="/reporter">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 text-xs font-bold border-red-500/40 bg-red-950/60 hover:bg-red-900/80 text-red-200 shadow-sm transition-all hover:scale-102"
                    >
                      <PenTool className="h-3.5 w-3.5 text-red-400" />
                      <span>Reporter Studio</span>
                    </Button>
                  </Link>
                )}

                {/* User Info Badge & Logout */}
                <div className="flex items-center gap-2.5 pl-2.5 border-l border-white/15">
                  <div className="text-right">
                    <p className="text-xs font-bold text-white leading-tight">{user.fullName}</p>
                    <span className="text-[10px] text-[#F3C74A] font-medium tracking-wide">
                      {formatRoleLabel(user.role)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsLogoutModalOpen(true)}
                    title="Sign Out"
                    className="h-8 w-8 text-slate-300 hover:text-red-400 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs text-slate-200 hover:text-white hover:bg-white/10 border border-white/10"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button
                    size="sm"
                    className="gap-1.5 text-xs bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-900/50 font-bold"
                  >
                    <UserIcon className="h-3.5 w-3.5" />
                    <span>Register</span>
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="h-9 w-9 text-slate-200 hover:bg-white/10"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Expanded Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-white/10 space-y-3 pb-3 animate-in fade-in-0">
            {/* Mobile Locality */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400">Select Locality / District:</label>
              <select
                value={selectedLocality}
                onChange={handleLocalityChange}
                aria-label="Filter news by region or district (mobile)"
                className="w-full mt-1 h-9 px-3 text-xs rounded-lg border border-white/15 bg-slate-900 text-white"
              >
                <option value="">All Regions (అన్ని ప్రాంతాలు)</option>
                {Object.entries(groupedLocalities).map(([state, locs]) => (
                  <optgroup key={state} label={getStateDisplayName(state)} className="bg-[#0B132B] text-[#F3C74A] font-bold">
                    {locs.map((loc) => (
                      <option key={loc.id} value={loc.slug} className="bg-[#0B132B] text-white">
                        {loc.name} {loc.nameTe ? `(${loc.nameTe})` : ''}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {/* Mobile Search */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <Input
                type="text"
                placeholder="Search news..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="h-9 pr-9 text-xs bg-slate-900 border-white/15 text-white"
              />
              <button type="submit" className="absolute right-2.5 top-2.5 text-slate-400 hover:text-red-400">
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Mobile User Actions & Consoles */}
            <div className="pt-2 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center justify-between p-2.5 bg-white/5 border border-white/10 rounded-xl">
                    <div>
                      <p className="text-xs font-bold text-white">{user.fullName}</p>
                      <p className="text-[11px] text-[#F3C74A]">{formatRoleLabel(user.role)} • {user.email}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsLogoutModalOpen(true);
                      }}
                      className="text-red-400 hover:text-red-300 text-xs hover:bg-red-950/40"
                    >
                      Sign Out
                    </Button>
                  </div>

                  {/* Direct Consoles on Mobile */}
                  {user.role === 'ROLE_ADMIN' && (
                    <Link to="/admin/users" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full text-xs font-bold text-purple-200 bg-purple-950/80 border border-purple-500/40 gap-2">
                        <Shield className="h-4 w-4 text-purple-400" />
                        Admin Console (User Management)
                      </Button>
                    </Link>
                  )}
                  {(user.role === 'ROLE_EDITOR' || user.role === 'ROLE_ADMIN') && (
                    <Link to="/editor" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full text-xs font-bold text-blue-200 bg-blue-950/80 border border-blue-500/40 gap-2">
                        <CheckSquare className="h-4 w-4 text-blue-400" />
                        Editor Desk (Article Approvals)
                      </Button>
                    </Link>
                  )}
                  {(user.role === 'ROLE_REPORTER' || user.role === 'ROLE_ADMIN') && (
                    <Link to="/reporter" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button className="w-full text-xs font-bold text-red-200 bg-red-950/80 border border-red-500/40 gap-2">
                        <PenTool className="h-4 w-4 text-red-400" />
                        Reporter Studio (Newsroom & Cards)
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full text-xs border-white/20 text-white bg-white/5">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="w-full text-xs bg-red-600 hover:bg-red-500 text-white font-bold">
                      Create an Account
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Category Navigation Bar */}
      <div className="border-t border-white/10 bg-[#050A1C]/90 backdrop-blur-md overflow-x-auto scrollbar-none">
        <div className="container mx-auto px-4 flex items-center gap-1.5 sm:gap-2 py-1.5 whitespace-nowrap text-xs">
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            className={`px-3.5 py-1 rounded-full transition-all font-semibold ${
              !selectedCategory
                ? 'bg-red-600 text-white shadow-md shadow-red-950/60 font-bold'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            All News
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`px-3.5 py-1 rounded-full transition-all font-semibold ${
                selectedCategory === cat.slug
                  ? 'bg-red-600 text-white shadow-md shadow-red-950/60 font-bold'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.name} <span className="text-[10px] opacity-75 font-telugu">({cat.nameTe})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation Modal: Sign Out */}
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          setIsLogoutModalOpen(false);
          handleLogout();
        }}
        title="Sign Out of BTV Media"
        description={`Are you sure you want to sign out from your account (${user?.fullName || 'User'})? You will need your password to log back in.`}
        confirmText="Sign Out"
        cancelText="Stay Signed In"
        variant="danger"
        icon="logout"
      />
    </header>
  );
};
