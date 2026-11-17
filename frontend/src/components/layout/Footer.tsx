import * as React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Globe } from 'lucide-react';
import { useGetCategoriesQuery, useGetLocalitiesQuery } from '@/store/apiSlice';

export const Footer: React.FC = () => {
  const { data: categories } = useGetCategoriesQuery();
  const { data: localities } = useGetLocalitiesQuery();

  return (
    <footer className="border-t border-gray-200 bg-gray-900 text-gray-300 text-sm mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <img src="/btvlogo.png" alt="BTVNews" className="h-14 sm:h-16 w-auto object-contain rounded-md" />
            </Link>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Delivering verified, unbiased, and comprehensive regional news coverage with high journalistic integrity across Telugu states.
            </p>
            <div className="flex items-center gap-2 text-xs text-red-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Independent & Verified Journalism</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 border-b border-gray-800 pb-2">
              News Categories
            </h4>
            <ul className="space-y-1.5 text-xs">
              {categories?.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/?category=${cat.slug}`}
                    className="hover:text-red-400 transition-colors flex items-center justify-between"
                  >
                    <span>{cat.name}</span>
                    <span className="text-gray-500 text-[11px] font-telugu">{cat.nameTe}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Local Bureaus & Regions */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 border-b border-gray-800 pb-2">
              Regions & Bureaus
            </h4>
            <div className="space-y-3 text-xs">
              <div>
                <Link
                  to="/?locality=andhra-pradesh"
                  className="text-red-400 font-semibold hover:underline flex items-center justify-between"
                >
                  <span>Andhra Pradesh (26 Districts)</span>
                  <span className="text-[11px] font-telugu text-gray-400">ఆంధ్రప్రదేశ్</span>
                </Link>
                <div className="flex flex-wrap gap-1 mt-1 text-[11px] text-gray-400">
                  <Link to="/?locality=visakhapatnam" className="hover:text-white">Visakhapatnam</Link>•
                  <Link to="/?locality=ntr-vijayawada" className="hover:text-white">Vijayawada</Link>•
                  <Link to="/?locality=guntur" className="hover:text-white">Guntur</Link>•
                  <Link to="/?locality=tirupati" className="hover:text-white">Tirupati</Link>
                </div>
              </div>

              <div>
                <Link
                  to="/?locality=telangana"
                  className="text-red-400 font-semibold hover:underline flex items-center justify-between"
                >
                  <span>Telangana (33 Districts)</span>
                  <span className="text-[11px] font-telugu text-gray-400">తెలంగాణ</span>
                </Link>
                <div className="flex flex-wrap gap-1 mt-1 text-[11px] text-gray-400">
                  <Link to="/?locality=hyderabad" className="hover:text-white">Hyderabad</Link>•
                  <Link to="/?locality=tg-warangal" className="hover:text-white">Warangal</Link>•
                  <Link to="/?locality=tg-karimnagar" className="hover:text-white">Karimnagar</Link>•
                  <Link to="/?locality=tg-khammam" className="hover:text-white">Khammam</Link>
                </div>
              </div>

              <div className="pt-1 border-t border-gray-800/60 flex flex-col gap-1.5">
                <Link
                  to="/?locality=national"
                  className="hover:text-red-400 transition-colors flex items-center justify-between"
                >
                  <span>National (Other States)</span>
                  <span className="text-gray-400 text-[11px] font-telugu">జాతీయం</span>
                </Link>
                <Link
                  to="/?locality=international"
                  className="hover:text-red-400 transition-colors flex items-center justify-between"
                >
                  <span>International (Global)</span>
                  <span className="text-gray-400 text-[11px] font-telugu">అంతర్జాతీయం</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Links & Info */}
          <div>
            <h4 className="text-white font-bold text-sm mb-3 border-b border-gray-800 pb-2">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/reporter" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <span>Reporter Studio</span>
                </Link>
              </li>
              <li>
                <Link to="/editor" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <span>Editor Desk</span>
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <span>Sign In</span>
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-red-400 transition-colors flex items-center gap-1.5">
                  <span>Create an Account</span>
                </Link>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-gray-800 text-xs text-gray-400 flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-red-500" />
              <span>Bilingual Telugu & English Platform</span>
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-12 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} BTVNews Platform. All rights reserved.</p>
          <p className="flex items-center gap-1 font-sans">
            Crafted with <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" /> for Telugu Citizens
          </p>
        </div>
      </div>
    </footer>
  );
};
