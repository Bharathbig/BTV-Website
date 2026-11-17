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
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md shadow-xs">
      {/* Top Bar: Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <div className="bg-red-700 text-white text-xs py-1.5 px-4 overflow-hidden">
          <div className="container mx-auto flex items-center gap-3">
            <span className="flex items-center gap-1 font-bold uppercase tracking-wider bg-red-900 px-2 py-0.5 rounded text-[11px] shrink-0 animate-pulse">
              <Flame className="h-3.5 w-3.5 text-yellow-300" />
              BREAKING NEWS
            </span>
            <div className="flex-1 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-6">
              {breakingArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/article/${art.slug}`}
                  className="hover:underline flex items-center gap-2 text-white/90 hover:text-white"
                >
                  <span className="text-yellow-300 font-medium">[{art.localityName}]</span>
                  <span>{art.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Header */}
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo alone */}
          <Link to="/" className="flex items-center shrink-0 group">
            <img
              src="/btvlogo.png"
              alt="BTVNews"
              className="h-12 sm:h-14 md:h-16 w-auto object-contain transition-transform group-hover:scale-105"
            />
          </Link>

          {/* Search & Locality Dropdown (Desktop) */}
          <div className="hidden lg:flex items-center gap-3 flex-1 max-w-xl mx-4">
            {/* Locality Selector */}
            <div className="relative w-56 shrink-0">
              <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-red-600 pointer-events-none" />
              <select
                value={selectedLocality}
                onChange={handleLocalityChange}
                className="w-full h-9 pl-8 pr-7 text-xs font-medium rounded-md border border-gray-300 bg-gray-50/50 hover:bg-gray-100 transition-colors focus:ring-1 focus:ring-red-500 focus:outline-none appearance-none"
              >
                <option value="">All Regions (అన్ని ప్రాంతాలు)</option>
                {Object.entries(groupedLocalities).map(([state, locs]) => (
                  <optgroup key={state} label={getStateDisplayName(state)}>
                    {locs.map((loc) => (
                      <option key={loc.id} value={loc.slug}>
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
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pr-9 text-xs bg-gray-50/50 focus:bg-white"
              />
              <button
                type="submit"
                className="absolute right-2 top-2 text-gray-400 hover:text-red-600 transition-colors"
                title="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* User & Portal Actions */}
          <div className="hidden md:flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                {/* Admin Console Link */}
                {user.role === 'ROLE_ADMIN' && (
                  <Link to="/admin/users">
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs border-purple-200 text-purple-700 hover:bg-purple-50">
                      <Shield className="h-3.5 w-3.5 text-purple-600" />
                      <span>Admin Console</span>
                    </Button>
                  </Link>
                )}

                {/* Editor Desk Link */}
                {(user.role === 'ROLE_EDITOR' || user.role === 'ROLE_ADMIN') && (
                  <Link to="/editor">
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs border-blue-200 text-blue-700 hover:bg-blue-50">
                      <CheckSquare className="h-3.5 w-3.5 text-blue-600" />
                      <span>Editor Desk</span>
                    </Button>
                  </Link>
                )}

                {/* Reporter Studio Link */}
                {(user.role === 'ROLE_REPORTER' || user.role === 'ROLE_ADMIN') && (
                  <Link to="/reporter">
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs border-red-200 text-red-700 hover:bg-red-50">
                      <PenTool className="h-3.5 w-3.5 text-red-600" />
                      <span>Reporter Studio</span>
                    </Button>
                  </Link>
                )}

                {/* User Info & Logout */}
                <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-gray-800 leading-tight">{user.fullName}</p>
                    <span className="text-[10px] text-gray-500 font-medium">
                      {formatRoleLabel(user.role)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    title="Sign Out"
                    className="h-8 w-8 text-gray-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="text-xs text-gray-700 hover:text-red-600">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="gap-1.5 text-xs bg-red-600 hover:bg-red-700 text-white">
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
              className="h-9 w-9 text-gray-700"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Expanded Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-200 space-y-3 pb-2 animate-in fade-in-0">
            {/* Mobile Locality */}
            <div>
              <label className="text-[11px] font-semibold text-gray-500">Select Locality:</label>
              <select
                value={selectedLocality}
                onChange={handleLocalityChange}
                className="w-full mt-1 h-9 px-3 text-xs rounded-md border border-gray-300 bg-white"
              >
                <option value="">All Regions (అన్ని ప్రాంతాలు)</option>
                {Object.entries(groupedLocalities).map(([state, locs]) => (
                  <optgroup key={state} label={getStateDisplayName(state)}>
                    {locs.map((loc) => (
                      <option key={loc.id} value={loc.slug}>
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
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pr-9 text-xs"
              />
              <button type="submit" className="absolute right-2 top-2 text-gray-400 hover:text-red-600">
                <Search className="h-4 w-4" />
              </button>
            </form>

            {/* Mobile User Actions */}
            <div className="pt-2 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <>
                  <div className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-xs font-bold text-gray-800">{user.fullName}</p>
                      <p className="text-[11px] text-gray-500">{user.email} • {formatRoleLabel(user.role)}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 text-xs">
                      Sign Out
                    </Button>
                  </div>
                  {user.role === 'ROLE_ADMIN' && (
                    <Link to="/admin/users" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full text-xs text-purple-700 border-purple-200">
                        Admin Console
                      </Button>
                    </Link>
                  )}
                  {(user.role === 'ROLE_EDITOR' || user.role === 'ROLE_ADMIN') && (
                    <Link to="/editor" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full text-xs text-blue-700 border-blue-200">
                        Editor Desk
                      </Button>
                    </Link>
                  )}
                  {(user.role === 'ROLE_REPORTER' || user.role === 'ROLE_ADMIN') && (
                    <Link to="/reporter" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full text-xs text-red-700 border-red-200">
                        Reporter Studio
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full text-xs">Sign In</Button>
                  </Link>
                  <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button className="w-full text-xs bg-red-600 text-white">Create an Account</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Category Navigation Bar */}
      <div className="border-t border-gray-100 bg-gray-50/90 overflow-x-auto scrollbar-none">
        <div className="container mx-auto px-4 flex items-center gap-1 sm:gap-2 py-1.5 whitespace-nowrap text-xs">
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            className={`px-3 py-1 rounded-full transition-all font-medium ${
              !selectedCategory
                ? 'bg-red-600 text-white shadow-xs font-bold'
                : 'text-gray-700 hover:bg-gray-200'
            }`}
          >
            All News
          </button>
          {categories?.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryClick(cat.slug)}
              className={`px-3 py-1 rounded-full transition-all font-medium ${
                selectedCategory === cat.slug
                  ? 'bg-red-600 text-white shadow-xs font-bold'
                  : 'text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat.name} <span className="text-[10px] opacity-75 font-telugu">({cat.nameTe})</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
