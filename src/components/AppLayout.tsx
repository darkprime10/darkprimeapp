import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ForcePasswordChange } from './ForcePasswordChange';
import { 
  LayoutDashboard, 
  Zap,
  CalendarDays,
  DollarSign, 
  User as UserIcon,
  ShieldAlert
} from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const isAdmin = user.email === 'darkprimesupport@gmail.com';

  // Navbar reduzida para 5 abas principais
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'routine', label: 'Rotina', icon: CalendarDays },
    { id: 'performance', label: 'Performance', icon: Zap },
    { id: 'finance', label: 'Finanças', icon: DollarSign },
    { id: 'profile', label: 'Perfil', icon: UserIcon },
  ];

  const handleAdminClick = () => {
    setActiveTab('admin');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col pb-24 md:pb-0 md:pl-64">
      {/* Sidebar para desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-neutral-950 border-r border-white/5 fixed top-0 bottom-0 left-0 z-30 p-6">
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12">
            <img 
              src="/manus-storage/skull-logo_48a12c8e.png" 
              alt="DarkPrime Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-syne font-bold tracking-wider text-lg">
              DARK<span className="text-red-600">PRIME</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-neutral-500">Alta Performance</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 h-12 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-red-600 text-white font-bold shadow-lg shadow-red-600/10 border border-red-500/20' 
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-white' : 'text-neutral-400'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-white/5 space-y-2">
          {isAdmin && (
            <button 
              onClick={handleAdminClick}
              className="w-full flex items-center gap-3 px-4 h-11 rounded-xl text-sm font-medium text-yellow-500 hover:bg-yellow-500/10 transition-all duration-200"
            >
              <ShieldAlert size={16} /> Admin
            </button>
          )}
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 h-11 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all duration-200"
          >
            Encerrar Sessão
          </button>
        </div>
      </aside>

      {/* Header Mobile */}
      <header className="md:hidden h-16 bg-neutral-950/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10">
            <img 
              src="/manus-storage/skull-logo_48a12c8e.png" 
              alt="DarkPrime Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="font-syne font-black tracking-widest text-base">
            DARK<span className="text-red-600">PRIME</span>
          </h1>
        </div>
        <div className="text-xs font-bold uppercase tracking-wider text-red-500 bg-red-950/30 border border-red-500/20 px-2.5 py-1 rounded-full">
          {navItems.find(n => n.id === activeTab)?.label}
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
        {children}
      </main>

      {/* Bottom Nav para mobile - 5 abas + Admin (se autorizado) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-neutral-950/90 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-2 z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-200"
            >
              <span className={`p-1.5 rounded-lg transition-all duration-200 ${
                isActive ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'text-neutral-500'
              }`}>
                <Icon size={18} />
              </span>
              <span className={`text-[9px] mt-0.5 tracking-wider ${
                isActive ? 'text-red-500 font-bold' : 'text-neutral-500'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
        {isAdmin && (
          <button
            onClick={handleAdminClick}
            className="flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-200"
          >
            <span className="p-1.5 rounded-lg transition-all duration-200 text-yellow-500 hover:bg-yellow-500/10">
              <ShieldAlert size={18} />
            </span>
            <span className="text-[9px] mt-0.5 tracking-wider text-yellow-500">Admin</span>
          </button>
        )}
      </nav>

      {/* Modal de Alteração de Senha Obrigatória no Primeiro Acesso */}
      {user.isNewUser && <ForcePasswordChange />}
    </div>
  );
};
