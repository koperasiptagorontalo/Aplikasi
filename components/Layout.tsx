
import React from 'react';
import { LogOut, User, LayoutDashboard, MessageSquare } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: string | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {user && (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center gap-2">
                <div className="bg-emerald-600 p-1.5 rounded-lg">
                  <LayoutDashboard className="text-white w-5 h-5" />
                </div>
                <span className="font-bold text-slate-800 text-lg tracking-tight">Portal Hikmah</span>
              </div>
              
              <div className="flex items-center gap-6">
                <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  <User className="w-4 h-4 text-emerald-600" />
                  {user}
                </div>
                <button 
                  onClick={onLogout}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all"
                  title="Keluar"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}
      <main>{children}</main>
      <footer className="py-8 text-center text-slate-400 text-xs">
        &copy; 2024 KSP Al Hikmah Digital System. All Rights Reserved.
      </footer>
    </div>
  );
};

export default Layout;
