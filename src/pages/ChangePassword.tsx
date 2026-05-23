import React, { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { supabaseClient } from '@/lib/supabase';
import { toast } from 'sonner';

export default function ChangePassword() {
  const [, navigate] = useLocation();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Verificar se há token de recuperação na URL
    const hash = window.location.hash;
    if (!hash.includes('access_token')) {
      setError('Token de recuperação inválido ou expirado. Solicite um novo link.');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validações
    if (!newPassword || !confirmPassword) {
      setError('Por favor, preencha todos os campos');
      return;
    }

    if (newPassword.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    setLoading(true);
    try {
      // Atualizar senha no Supabase Auth
      const { error: updateError } = await supabaseClient.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        console.error('[Auth] Erro ao atualizar senha:', updateError);
        setError('Erro ao atualizar senha. Tente novamente.');
        setLoading(false);
        return;
      }

      // Buscar usuário atual para atualizar isNewUser
      const { data: { user } } = await supabaseClient.auth.getUser();
      
      if (user) {
        // Atualizar isNewUser para false na tabela users
        const { error: dbError } = await supabaseClient
          .from('users')
          .update({ isNewUser: false })
          .eq('id', user.id);

        if (dbError) {
          console.error('[Auth] Erro ao atualizar isNewUser:', dbError);
        }
      }

      toast.success('Senha atualizada com sucesso!');
      
      // Redirecionar para Dashboard
      setTimeout(() => {
        window.location.href = '/';
      }, 1500);
    } catch (err: any) {
      console.error('[Auth] Erro ao resetar senha:', err);
      setError('Erro ao processar recuperação de senha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-black px-4 relative overflow-hidden">
      {/* Background Neon Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl -z-10" />

      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <img src="/logo-skull.png" alt="DarkPrime" className="w-16 h-16" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-wider mb-2">
            DARK<span className="text-red-600">PRIME</span>
          </h1>
          <p className="text-neutral-500 text-sm tracking-wider">REDEFINIR SENHA</p>
        </div>

        {/* Card */}
        <div className="bg-neutral-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-6 text-center">Defina sua Nova Senha</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-600/10 border border-red-600/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nova Senha */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">
                Nova Senha
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Lock size={18} />
                </span>
                <Input
                  type={showNewPass ? 'text' : 'password'}
                  placeholder="Sua nova senha"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-10 pr-10 glass-input bg-neutral-900/40 border-neutral-800 text-white h-11 focus:border-red-600/50 focus:ring-red-600/20"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
                >
                  {showNewPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Confirmar Senha */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-neutral-400 tracking-wider uppercase">
                Confirmar Senha
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Lock size={18} />
                </span>
                <Input
                  type={showConfirmPass ? 'text' : 'password'}
                  placeholder="Confirme sua senha"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 pr-10 glass-input bg-neutral-900/40 border-neutral-800 text-white h-11 focus:border-red-600/50 focus:ring-red-600/20"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300"
                >
                  {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Botão Salvar */}
            <Button
              type="submit"
              className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg shadow-red-600/20 hover:shadow-red-600/40 border border-red-500/20 mt-6"
              disabled={loading}
            >
              {loading ? 'Salvando...' : 'Salvar Nova Senha'}
            </Button>
          </form>

          {/* Info */}
          <div className="mt-8 pt-6 border-t border-white/5">
            <p className="text-xs text-neutral-500 text-center">
              Sua senha será atualizada e você será redirecionado para o Dashboard automaticamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
