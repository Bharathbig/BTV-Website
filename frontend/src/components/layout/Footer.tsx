import * as React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Globe, Youtube, Facebook, Instagram, Twitter } from 'lucide-react';
import { useGetCategoriesQuery, useGetLocalitiesQuery } from '@/store/apiSlice';

export const Footer: React.FC = () => {
  const { data: categories } = useGetCategoriesQuery();
  const { data: localities } = useGetLocalitiesQuery();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#050A1D]/95 backdrop-blur-2xl text-slate-300 text-sm mt-20">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block group">
              <img
                src="/assets/btv-logo.png"
                alt="BTV Media"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/btvlogo.png';
                }}
                className="h-14 w-auto object-contain drop-shadow-[0_2px_10px_rgba(227,27,35,0.4)] transition-transform group-hover:scale-105"
              />
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              BTV Media delivers verified, unbiased, and comprehensive regional news coverage with high journalistic integrity across Telugu states.
            </p>
            <div className="flex items-center gap-2 text-xs text-red-400 font-semibold">
              <ShieldCheck className="h-4 w-4 text-red-500" />
              <span>Independent & Verified Journalism</span>
            </div>

            {/* Social Icons matching card footer */}
            <div className="pt-2 flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400">Follow Us:</span>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-black hover:bg-zinc-800 text-white border border-white/20 flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                aria-label="X / Twitter"
              >
                <Twitter className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="h-7 w-7 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center transition-transform hover:scale-110 shadow-lg"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-red-500" />
              News Categories
            </h4>
            <ul className="space-y-2 text-xs">
              {categories?.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/?category=${cat.slug}`}
                    className="hover:text-red-400 transition-colors flex items-center justify-between group"
                  >
                    <span className="group-hover:translate-x-1 transition-transform">{cat.name}</span>
                    <span className="text-slate-500 text-[11px] font-telugu">{cat.nameTe}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Local Bureaus & Regions */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-500" />
              Regional Bureaus
            </h4>
            <ul className="space-y-2 text-xs">
              {localities?.slice(0, 8).map((loc) => (
                <li key={loc.id}>
                  <Link
                    to={`/?locality=${loc.slug}`}
                    className="hover:text-blue-400 transition-colors flex items-center justify-between group"
                  >
                    <span className="group-hover:translate-x-1 transition-transform">{loc.name}</span>
                    <span className="text-slate-500 text-[11px] font-telugu">{loc.nameTe}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/editor/new" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <span>+ Create News Card</span>
                </Link>
              </li>
              <li>
                <Link to="/reporter/dashboard" className="hover:text-red-400 transition-colors">
                  Reporter Studio & My Cards
                </Link>
              </li>
              <li>
                <Link to="/editor/queue" className="hover:text-red-400 transition-colors">
                  Editor Desk
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-red-400 transition-colors">
                  Reporter Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-red-400 transition-colors">
                  Join BTV Newsroom
                </Link>
              </li>
            </ul>

            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Globe className="h-4 w-4 text-blue-400" />
                <span>Bilingual Telugu & English Platform</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} BTV Media Private Limited. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-white cursor-pointer">Editorial Guidelines</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
