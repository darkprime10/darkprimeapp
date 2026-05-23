import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function Login() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(email, password);
  };



  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-black px-4 relative overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-red-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/3 w-60 h-60 bg-red-900/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Logo / Branding */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-24 h-24 mb-6">
            <img 
              src="/manus-storage/skull-logo_48a12c8e.png" 
              alt="DarkPrime Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-4xl font-black tracking-widest font-syne text-white">
            DARK<span className="text-red-600">PRIME</span>
          </h1>
          <p className="text-xs uppercase tracking-widest text-neutral-500 font-medium mt-3">
            Sua Mente. Seus Hábitos. Seu Império.
          </p>
        </div>

        {/* Card de Login */}
        <div className="glass-panel rounded-2xl p-6 border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-600 to-transparent" />
          
          <h2 className="text-xl font-bold text-white mb-8 tracking-wide text-center">Acesse sua Conta</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">E-mail</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Mail size={18} />
                </span>
                <Input
                  type="email"
                  placeholder="exemplo@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 glass-input bg-neutral-900/40 border-neutral-800 text-white h-11"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">Senha</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Lock size={18} />
                </span>
                <Input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Sua senha secreta"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 glass-input bg-neutral-900/40 border-neutral-800 text-white h-11"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <a
                href="https://wa.me/5562992520456?text=Preciso%20de%20suporte%20com%20meu%20acesso%20no%20DarkPrime."
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-red-500 hover:text-red-400 transition-colors font-medium"
              >
                Esqueceu a senha?
              </a>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg shadow-red-600/20 hover:shadow-red-600/40 border border-red-500/20 mt-6"
              disabled={loading}
            >
              {loading ? 'Carregando...' : 'Entrar no Império'}
            </Button>
          </form>

          {/* Dicas de Credenciais para o usuário */}
          <div className="mt-8 pt-8 border-t border-white/5 space-y-3 text-[11px] text-neutral-500">
            <div className="flex items-start gap-1.5">
              <ShieldCheck size={14} className="text-red-600 shrink-0 mt-0.5" />
              <span>
                <strong>Primeiro Acesso:</strong> Use seu e-mail de compra e a senha padrão <code className="text-red-500">Darkprime2026</code>.
              </span>
            </div>
            <div className="flex items-start gap-1.5">
              <ShieldCheck size={14} className="text-red-600 shrink-0 mt-0.5" />
              <span>
                <strong>Painel Admin:</strong> Acesse com <code className="text-red-500">darkprimesupport@gmail.com</code>.
              </span>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
