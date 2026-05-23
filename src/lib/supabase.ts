/**
 * Cliente Supabase Real - Integração com banco de dados em produção
 * URL: https://vlnbmlfwtfczdhuucwcz.supabase.co
 * Todas as operações (login, hábitos, tarefas, finanças) utilizam o Supabase real
 * 
 * TRATAMENTO DE ERROS:
 * - Remover .single() quando não garantir um único resultado
 * - Capturar erros de permissão e tabelas não existentes
 * - Retornar null/[] em vez de lançar exceções para operações opcionais
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vlnbmlfwtfczdhuucwcz.supabase.co';
const supabaseKey = 'sb_publishable_1jMc_nm40B2BjJyydn5xnw_m4iM7l4q';

export const supabaseClient = createClient(supabaseUrl, supabaseKey);

// Interfaces de Dados
export interface User {
  id: string;
  email: string;
  name: string;
  isMaster: boolean;
  isNewUser: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  userId: string;
  name: string;
  completedDays: string[];
  streak: number;
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  date: string;
  name: string;
  completed: boolean;
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  name: string;
  description: string;
  targetDate: string;
  currentProgress: number;
  targetProgress: number;
  createdAt: string;
}

export interface Workout {
  id: string;
  userId: string;
  title: string;
  exercises: Exercise[];
  createdAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  completed: boolean;
  sets?: string | number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  date: string;
  createdAt: string;
}

// Função auxiliar para tratamento de erros RLS
const handleSupabaseError = (error: any, operation: string) => {
  console.error(`[Supabase] Erro em ${operation}:`, {
    code: error?.code,
    message: error?.message,
    details: error?.details,
    hint: error?.hint,
    status: error?.status
  });
  
  // Se for erro de RLS (403), retornar vazio em vez de falhar
  if (error?.status === 403 || error?.code === 'PGRST301') {
    console.warn(`[Supabase] Erro de permissão RLS em ${operation}`);
    return null;
  }
  
  return error;
};

// Objeto de operações do banco
export const supabase = {
  db: {
    users: {
      async create(email: string, name: string) {
        try {
          console.log('[Supabase] Criando usuário:', { email, name });
          const { data, error } = await supabaseClient
            .from('users')
            .insert([{
              email,
              name,
              isMaster: false,
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'users.create');
            throw new Error(error.message);
          }
          
          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em users.create:', err);
          throw err;
        }
      },

      async getByEmail(email: string) {
        try {
          const { data, error } = await supabaseClient
            .from('users')
            .select('*')
            .eq('email', email);

          if (error) {
            handleSupabaseError(error, 'users.getByEmail');
            return null;
          }
          
          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em getByEmail:', err);
          return null;
        }
      },

      async getById(id: string) {
        try {
          console.log('[Supabase] Buscando usuário com ID:', id);
          const { data, error } = await supabaseClient
            .from('users')
            .select('*')
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'users.getById');
            return null;
          }
          
          const user = (data && data.length > 0) ? data[0] : null;
          console.log('[Supabase] Usuário encontrado:', {
            id: user?.id,
            email: user?.email,
            name: user?.name,
            isMaster: user?.isMaster
          });
          return user;
        } catch (err: any) {
          console.error('[Supabase] Erro em getById:', err);
          return null;
        }
      },

      async update(id: string, updates: Partial<User>) {
        try {
          const { data, error } = await supabaseClient
            .from('users')
            .update(updates)
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'users.update');
            throw new Error(error.message);
          }
          
          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em users.update:', err);
          throw err;
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('users')
            .delete()
            .eq('id', id);

          if (error) throw new Error(error.message);
        } catch (err: any) {
          console.error('[Supabase] Erro em users.delete:', err);
          throw err;
        }
      },

      async list() {
        try {
          const { data, error } = await supabaseClient
            .from('users')
            .select('*')
            .order('createdAt', { ascending: false });

          if (error) {
            handleSupabaseError(error, 'users.list');
            return [];
          }

          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em users.list:', err);
          return [];
        }
      }
    },

    habits: {
      async create(userId: string, name: string) {
        try {
          console.log('[Supabase] Criando habito:', { userId, name });
          const { data, error } = await supabaseClient
            .from('habits')
            .insert([{
              userId,
              name,
              completedDays: [],
              streak: 0,
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'habits.create');
            throw new Error(error.message);
          }
          console.log('[Supabase] Habito criado com sucesso:', data);
          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em habits.create:', err.message);
          throw err;
        }
      },

      async list(userId: string) {
        try {
          const { data, error } = await supabaseClient
            .from('habits')
            .select('*')
            .eq('userId', userId)
            .order('createdAt', { ascending: false });

          if (error) {
            handleSupabaseError(error, 'habits.list');
            return [];
          }
          
          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em habits.list:', err);
          return [];
        }
      },

      async getByUserId(userId: string) {
        return this.list(userId);
      },

      async update(id: string, name?: string, updates?: Partial<Habit>) {
        try {
          const updateData = updates || (name ? { name } : {});
          
          const { data, error } = await supabaseClient
            .from('habits')
            .update(updateData)
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'habits.update');
            throw new Error(error.message);
          }
          
          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em habits.update:', err);
          throw err;
        }
      },

      async toggleDay(id: string, day: string) {
        try {
          const { data: habit, error: fetchError } = await supabaseClient
            .from('habits')
            .select('completedDays')
            .eq('id', id);

          if (fetchError) {
            handleSupabaseError(fetchError, 'habits.toggleDay fetch');
            throw new Error(fetchError.message);
          }

          const h = habit?.[0];
          if (!h) throw new Error('Hábito não encontrado');

          const completedDays = h.completedDays || [];
          const dayIndex = completedDays.indexOf(day);
          
          const newCompletedDays = dayIndex === -1
            ? [...completedDays, day]
            : completedDays.filter((d: string) => d !== day);

          const { data, error } = await supabaseClient
            .from('habits')
            .update({
              completedDays: newCompletedDays,
              streak: newCompletedDays.length
            })
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'habits.toggleDay update');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em habits.toggleDay:', err);
          throw err;
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('habits')
            .delete()
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'habits.delete');
            throw new Error(error.message);
          }
        } catch (err: any) {
          console.error('[Supabase] Erro em habits.delete:', err);
          throw err;
        }
      }
    },

    tasks: {
      async create(userId: string, date: string, name: string) {
        try {
          const { data, error } = await supabaseClient
            .from('tasks')
            .insert([{
              userId,
              date,
              name,
              completed: false,
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'tasks.create');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em tasks.create:', err);
          throw err;
        }
      },

      async list(userId: string, date?: string) {
        try {
          let query = supabaseClient
            .from('tasks')
            .select('*')
            .eq('userId', userId);

          if (date) {
            query = query.eq('date', date);
          }

          const { data, error } = await query.order('createdAt', { ascending: true });

          if (error) {
            handleSupabaseError(error, 'tasks.list');
            return [];
          }

          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em tasks.list:', err);
          return [];
        }
      },

      async toggle(id: string, completed: boolean) {
        try {
          const { data, error } = await supabaseClient
            .from('tasks')
            .update({ completed })
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'tasks.toggle');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em tasks.toggle:', err);
          throw err;
        }
      },

      async update(id: string, name: string) {
        try {
          const { data, error } = await supabaseClient
            .from('tasks')
            .update({ name })
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'tasks.update');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em tasks.update:', err);
          throw err;
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('tasks')
            .delete()
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'tasks.delete');
            throw new Error(error.message);
          }
        } catch (err: any) {
          console.error('[Supabase] Erro em tasks.delete:', err);
          throw err;
        }
      }
    },

    goals: {
      async create(userId: string, name: string, targetDate: string, targetProgress: number) {
        try {
          const { data, error } = await supabaseClient
            .from('goals')
            .insert([{
              userId,
              name,
              description: '',
              targetDate,
              currentProgress: 0,
              targetProgress,
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'goals.create');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em goals.create:', err);
          throw err;
        }
      },

      async list(userId: string) {
        try {
          const { data, error } = await supabaseClient
            .from('goals')
            .select('*')
            .eq('userId', userId)
            .order('targetDate', { ascending: true });

          if (error) {
            handleSupabaseError(error, 'goals.list');
            return [];
          }

          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em goals.list:', err);
          return [];
        }
      },

      async update(id: string, updates: Partial<Goal>) {
        try {
          const { data, error } = await supabaseClient
            .from('goals')
            .update(updates)
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'goals.update');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em goals.update:', err);
          throw err;
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('goals')
            .delete()
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'goals.delete');
            throw new Error(error.message);
          }
        } catch (err: any) {
          console.error('[Supabase] Erro em goals.delete:', err);
          throw err;
        }
      }
    },

    workouts: {
      async create(userId: string, title: string) {
        try {
          const { data, error } = await supabaseClient
            .from('workouts')
            .insert([{
              userId,
              title,
              exercises: [],
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'workouts.create');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em workouts.create:', err);
          throw err;
        }
      },

      async list(userId: string) {
        try {
          const { data, error } = await supabaseClient
            .from('workouts')
            .select('*')
            .eq('userId', userId)
            .order('createdAt', { ascending: false });

          if (error) {
            handleSupabaseError(error, 'workouts.list');
            return [];
          }

          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em workouts.list:', err);
          return [];
        }
      },

      async update(id: string, updates: Partial<Workout>) {
        try {
          const { data, error } = await supabaseClient
            .from('workouts')
            .update(updates)
            .eq('id', id)
            .select();

          if (error) {
            handleSupabaseError(error, 'workouts.update');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em workouts.update:', err);
          throw err;
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('workouts')
            .delete()
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'workouts.delete');
            throw new Error(error.message);
          }
        } catch (err: any) {
          console.error('[Supabase] Erro em workouts.delete:', err);
          throw err;
        }
      }
    },

    transactions: {
      async create(userId: string, type: 'income' | 'expense', description: string, amount: number, date: string) {
        try {
          const { data, error } = await supabaseClient
            .from('transactions')
            .insert([{
              userId,
              type,
              description,
              amount,
              date,
              createdAt: new Date().toISOString()
            }])
            .select();

          if (error) {
            handleSupabaseError(error, 'transactions.create');
            throw new Error(error.message);
          }

          return (data && data.length > 0) ? data[0] : null;
        } catch (err: any) {
          console.error('[Supabase] Erro em transactions.create:', err);
          throw err;
        }
      },

      async list(userId: string) {
        try {
          const { data, error } = await supabaseClient
            .from('transactions')
            .select('*')
            .eq('userId', userId)
            .order('date', { ascending: false });

          if (error) {
            handleSupabaseError(error, 'transactions.list');
            return [];
          }

          return data || [];
        } catch (err: any) {
          console.error('[Supabase] Erro em transactions.list:', err);
          return [];
        }
      },

      async delete(id: string) {
        try {
          const { error } = await supabaseClient
            .from('transactions')
            .delete()
            .eq('id', id);

          if (error) {
            handleSupabaseError(error, 'transactions.delete');
            throw new Error(error.message);
          }
        } catch (err: any) {
          console.error('[Supabase] Erro em transactions.delete:', err);
          throw err;
        }
      }
    }
  }
};
