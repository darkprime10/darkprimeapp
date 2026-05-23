import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ShieldAlert, KeyRound, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';

export const ForcePasswordChange: React.FC = () => {
  const { user, updatePassword } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // Componente habilitado - modal obrigatório de troca de senha para novos usuários

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword.length < 6) {
      toast.error('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newPassword === 'Darkprime2026') {
      toast.error('Você não pode usar a senha padrão como sua nova senha.');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    const success = await updatePassword(newPassword);
    setLoading(false);
    
    if (success) {
      toast.success('Sua nova senha foi salva! O acesso ao aplicativo está liberado.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
      <div className="w-full max-w-md glass-panel rounded-2xl p-6 border-red-500/30 glow-red relative overflow-hidden">
        {/* Decorative Top Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />

        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 bg-red-950/50 border border-red-500/40 rounded-full flex items-center justify-center mb-4 text-red-500 animate-pulse">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-2xl font-bold font-syne tracking-wide text-white">ALTERAÇÃO OBRIGATÓRIA</h2>
          <p className="text-sm text-neutral-400 mt-2">
            Detectamos que este é o seu primeiro acesso. Por motivos de segurança, você deve cadastrar uma nova senha para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 tracking-wider uppercase">Nova Senha</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                <KeyRound size={18} />
              </span>
              <Input
                type={showPass ? 'text' : 'password'}
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-neutral-300 tracking-wider uppercase">Confirmar Nova Senha</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                <KeyRound size={18} />
              </span>
              <Input
                type={showPass ? 'text' : 'password'}
                placeholder="Repita a nova senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pl-10 pr-10 glass-input bg-neutral-900/40 border-neutral-800 text-white h-11"
                required
                disabled={loading}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg shadow-red-600/20 hover:shadow-red-600/40 border border-red-500/20 mt-2"
            disabled={loading}
          >
            {loading ? 'Salvando...' : 'Salvar e Acessar App'}
          </Button>
        </form>
      </div>
    </div>
  );
};
