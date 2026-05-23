import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { supabaseClient, supabase, User } from '@/lib/supabase';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => Promise<void>;
  forceLogout: () => void;
  updatePassword: (newPass: string) => Promise<boolean>;
  updateProfile: (name: string, photoUrl: string) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_TIMEOUT = 5000; // 5 segundos de timeout

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const refreshUser = async () => {
    console.log('[Auth] Iniciando refreshUser');
    
    const timeoutPromise = new Promise<null>((resolve) => {
      timeoutRef.current = setTimeout(() => {
        console.warn('[Auth] Timeout ao buscar sessão (5s)');
        resolve(null);
      }, SESSION_TIMEOUT);
    });

    try {
      const sessionPromise = supabaseClient.auth.getSession();
      const result = await Promise.race([sessionPromise, timeoutPromise]);

      if (result === null) {
        console.log('[Auth] Sessão timeout');
        setUser(null);
        setLoading(false);
        return;
      }

      const { data: { session }, error } = result;

      if (error) {
        console.error('[Auth] Erro ao buscar sessão:', error);
        setUser(null);
        setLoading(false);
        return;
      }

      if (!session) {
        console.log('[Auth] Sem sessão ativa');
        setUser(null);
        setLoading(false);
        return;
      }

      // Buscar dados do usuário
      try {
        console.log('[Auth] Buscando dados do usuário:', session.user.id);
        const userData = await supabase.db.users.getById(session.user.id);
        
        if (userData) {
          console.log('[Auth] Usuário encontrado:', userData.email);
          setUser(userData);
        } else {
          console.log('[Auth] Usuário não encontrado no DB');
          setUser(null);
        }
      } catch (dbErr) {
        console.warn('[Auth] Erro ao buscar usuário:', dbErr);
        setUser(null);
      }
    } catch (err) {
      console.error('[Auth] Erro ao restaurar sessão:', err);
      setUser(null);
    } finally {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();

    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[Auth] Estado mudou:', event);
        
        if (event === 'SIGNED_IN' && session) {
          try {
            const userData = await supabase.db.users.getById(session.user.id);
            if (userData) {
              console.log('[Auth] Usuário logado:', userData.email);
              setUser(userData);
            } else {
              console.warn('[Auth] Usuário não encontrado após login');
              setUser(null);
            }
          } catch (err) {
            console.error('[Auth] Erro ao buscar usuário:', err);
            setUser(null);
          }
        } else if (event === 'SIGNED_OUT') {
          console.log('[Auth] Usuário deslogado');
          setUser(null);
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const login = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    try {
      console.log('[Auth] Login para:', email);
      
      // Tentar login
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email,
        password: pass
      });

      if (error) {
        console.log('[Auth] Erro de login:', error.message);
        toast.error(error.message || 'Falha ao autenticar');
        return false;
      }

      // Login bem-sucedido
      if (data.user) {
        console.log('[Auth] Login bem-sucedido');
        try {
          const userData = await supabase.db.users.getById(data.user.id);
          
          if (userData) {
            console.log('[Auth] Dados do usuario apos login:', {
              id: userData.id,
              email: userData.email,
              name: userData.name,
              isMaster: userData.isMaster,
              isNewUser: userData.isNewUser
            });
            setUser(userData);
            
            // Se for novo usuário, não mostrar toast de boas-vindas ainda
            if (!userData.isNewUser) {
              toast.success(`Bem-vindo de volta, ${userData.name}!`);
            }
            return true;
          } else {
            console.warn('[Auth] Usuário não encontrado após login bem-sucedido');
            toast.error('Erro ao carregar dados do usuário');
            return false;
          }
        } catch (err) {
          console.error('[Auth] Erro ao buscar usuário:', err);
          toast.error('Erro ao carregar dados');
          return false;
        }
      }

      return false;
    } catch (err: any) {
      console.error('[Auth] Erro no login:', err);
      toast.error(err.message || 'Erro no servidor');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      console.log('[Auth] Logout');
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;
      setUser(null);
      toast.success('Sessão encerrada');
    } catch (err: any) {
      console.error('[Auth] Erro ao fazer logout:', err);
      toast.error('Erro ao fazer logout');
    } finally {
      setLoading(false);
    }
  };

  const forceLogout = () => {
    console.log('[Auth] Logout forçado');
    localStorage.clear();
    sessionStorage.clear();
    setUser(null);
    setLoading(false);
    supabaseClient.auth.signOut().catch(err => {
      console.warn('[Auth] Erro ao fazer logout no Supabase:', err);
    });
    toast.success('Sessão limpa');
  };

  const updatePassword = async (newPass: string): Promise<boolean> => {
    if (!user) return false;
    try {
      console.log('[Auth] Atualizando senha');
      const { error } = await supabaseClient.auth.updateUser({
        password: newPass
      });

      if (error) {
        console.error('[Auth] Erro ao atualizar senha:', error);
        toast.error('Erro ao atualizar senha');
        return false;
      }

      // Atualizar isNewUser para false na tabela public.users
      console.log('[Auth] Marcando usuário como não novo');
      const updated = await supabase.db.users.update(user.id, { isNewUser: false });
      
      if (updated) {
        setUser(updated);
        toast.success('Senha atualizada! Bem-vindo ao DarkPrime!');
        return true;
      }
      
      toast.success('Senha atualizada!');
      return true;
    } catch (err: any) {
      console.error('[Auth] Erro ao atualizar senha:', err);
      toast.error('Erro ao salvar senha');
      return false;
    }
  };

  const updateProfile = async (name: string, _photoUrl: string): Promise<boolean> => {
    if (!user) return false;
    try {
      console.log('[Auth] Atualizando perfil');
      const updated = await supabase.db.users.update(user.id, { name });
      if (updated) {
        setUser(updated);
        toast.success('Perfil atualizado!');
        return true;
      }
      return false;
    } catch (err: any) {
      console.error('[Auth] Erro ao atualizar perfil:', err);
      toast.error('Erro ao atualizar perfil');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, forceLogout, updatePassword, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  return context;
};
