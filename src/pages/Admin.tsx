import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase, User, supabaseClient } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  ShieldCheck, 
  Calendar,
  Lock,
  Mail,
  User as UserIcon
} from 'lucide-react';
import { toast } from 'sonner';

export default function Admin() {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para Criação de Usuário
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const loadUsers = async () => {
    try {
      const list = await supabase.db.users.list();
      setUsersList(list);
    } catch (err) {
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !newName.trim()) return;

    setCreateLoading(true);
    try {
      // Passo 1: Criar usuário em auth.users
      const { data: authData, error: authError } = await supabaseClient.auth.signUp({
        email: newEmail.trim(),
        password: 'Darkprime2026'
      });

      if (authError) {
        console.error('[Admin] Erro ao criar em auth.users:', authError);
        toast.error(authError.message || 'Erro ao criar autenticação');
        setCreateLoading(false);
        return;
      }

      if (!authData.user) {
        toast.error('Erro ao criar usuário');
        setCreateLoading(false);
        return;
      }

      // Aguardar a Trigger criar o registro em public.users
      await new Promise(resolve => setTimeout(resolve, 1500));

      setNewEmail('');
      setNewName('');
      toast.success('Novo usuário cadastrado! Senha padrão: Darkprime2026');
      loadUsers();
    } catch (err: any) {
      console.error('[Admin] Erro ao cadastrar usuário:', err);
      toast.error(err.message || 'Erro ao cadastrar usuário');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Tem certeza que deseja remover este usuário? Todos os dados dele serão excluídos permanentemente.')) return;

    try {
      await supabase.db.users.delete(userId);
      toast.success('Usuário removido com sucesso!');
      loadUsers();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao remover usuário');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Painel de Controle Master</p>
        <h2 className="text-4xl font-black tracking-wider font-syne text-white">ADMINISTRAÇÃO</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Gerencie os acessos ao aplicativo, cadastre novos clientes e monitore os usuários.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Formulário de Criação de Usuário */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4 lg:col-span-2 self-start">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne border-b border-white/5 pb-3 flex items-center gap-2">
            <UserPlus size={16} className="text-red-500" /> Cadastrar Cliente
          </h3>

          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Nome do Cliente</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <UserIcon size={16} />
                </span>
                <Input
                  type="text"
                  placeholder="Ex: João Silva"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="pl-10 glass-input bg-neutral-900/40 text-white h-11 text-sm"
                  required
                  disabled={createLoading}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">E-mail de Compra</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Mail size={16} />
                </span>
                <Input
                  type="email"
                  placeholder="Ex: joao@gmail.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="pl-10 glass-input bg-neutral-900/40 text-white h-11 text-sm"
                  required
                  disabled={createLoading}
                />
              </div>
            </div>

            <div className="bg-red-950/20 border border-red-500/20 p-3 rounded-xl space-y-1 text-xs text-neutral-400">
              <div className="flex items-center gap-1.5 font-bold text-white uppercase tracking-wider text-[10px]">
                <Lock size={12} className="text-red-500" /> Credenciais Temporárias
              </div>
              <p>O cliente acessará pela primeira vez usando o e-mail cadastrado e a senha padrão <code className="text-red-500 font-bold">Darkprime2026</code>.</p>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold tracking-wider uppercase rounded-xl transition-all duration-300 shadow-lg border border-red-500/20"
              disabled={createLoading}
            >
              {createLoading ? 'Cadastrando...' : 'Cadastrar e Ativar'}
            </Button>
          </form>
        </div>

        {/* Lista de Usuários */}
        <div className="glass-panel rounded-2xl p-5 border-white/5 space-y-4 lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne border-b border-white/5 pb-3 flex items-center gap-2">
            <Users size={16} className="text-red-500" /> Clientes Ativos ({usersList.length})
          </h3>

          <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1">
            {usersList.map((u) => (
              <div 
                key={u.id} 
                className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-900/20 border border-white/5 hover:border-white/10 transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 p-0.5 bg-neutral-950 shrink-0">
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" 
                      alt="Avatar" 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white block">{u.name}</span>
                      {u.isMaster && (
                        <span className="text-[8px] bg-red-950/40 border border-red-500/30 text-red-500 font-black px-1.5 py-0.5 rounded uppercase tracking-widest">
                          Master
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-neutral-400 block">{u.email}</span>
                    <span className="text-[9px] text-neutral-500 flex items-center gap-1 mt-0.5">
                      <Calendar size={10} /> Desde {new Date(u.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Status do Usuário */}
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-500/20 text-emerald-500">
                    Ativo
                  </span>

                  {!u.isMaster && (
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="text-neutral-600 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
