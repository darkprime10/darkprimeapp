import React, { useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  User as UserIcon, 
  Camera, 
  Smartphone, 
  Apple, 
  LogOut,
  Check,
  X,
  Pencil,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { user, updateProfile, logout, forceLogout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [loading, setLoading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(() => localStorage.getItem('profilePhoto') || '/manus-storage/skull-logo_48a12c8e.png');

  if (!user) return null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione uma imagem válida.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter menos de 5MB.');
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        localStorage.setItem('profilePhoto', base64);
        setProfilePhoto(base64);
        toast.success('Foto de perfil atualizada!');
      };
      reader.readAsDataURL(file);
    } catch (err) {
      toast.error('Erro ao processar a imagem.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    const success = await updateProfile(name.trim(), '');
    setLoading(false);
    if (success) {
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-widest text-red-500 font-bold">Identidade e Dispositivo</p>
        <h2 className="text-4xl font-black tracking-wider font-syne text-white">PERFIL</h2>
        <p className="text-xs text-neutral-400 mt-0.5">Gerencie seus dados pessoais e configure o PWA em seu dispositivo.</p>
      </div>

      {/* Cartão de Informações Pessoais */}
      <div className="glass-panel rounded-2xl p-7 border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-6">
            {/* Seção de Foto */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-white/5">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-red-500/30 p-1 bg-neutral-950 glow-red shrink-0">
                <img 
                  src={profilePhoto} 
                  alt="Avatar" 
                  className="w-full h-full object-cover rounded-full"
                />
              </div>

              <div className="flex-1 w-full">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-3">
                  Foto de Perfil
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-11 flex items-center justify-center gap-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-500 font-bold rounded-xl transition-all duration-200"
                >
                  <Upload size={16} /> Escolher Imagem da Galeria
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <p className="text-[10px] text-neutral-500 mt-2">Máximo 5MB. Formatos: JPG, PNG, WebP</p>
              </div>
            </div>

            {/* Seção de Nome */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Nome Completo</label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input bg-neutral-900/40 text-white h-11"
                required
              />
            </div>

            {/* Botões de Ação */}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setName(user.name);
                }}
                className="bg-neutral-900 hover:bg-neutral-800 text-neutral-400 font-bold h-10 px-4 rounded-xl border border-white/5"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white font-bold h-10 px-5 rounded-xl border border-red-500/20"
                disabled={loading}
              >
                {loading ? 'Salvando...' : 'Salvar Perfil'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-red-500/30 p-1 bg-neutral-950 glow-red shrink-0">
                <img 
                  src={profilePhoto} 
                  alt="Avatar" 
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h3 className="text-xl font-bold text-white tracking-wide">{user.name}</h3>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-neutral-500 hover:text-white transition-colors p-1"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
                <p className="text-xs text-neutral-400">{user.email}</p>
                <div className="flex items-center gap-1.5 mt-2">
                  <span className="text-[10px] bg-red-950/40 border border-red-500/20 text-red-500 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    {user.isMaster ? 'Conta Master Admin' : 'Membro DarkPrime'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={logout}
                className="bg-neutral-900 hover:bg-red-600/10 hover:text-red-500 text-neutral-400 font-bold h-10 px-4 rounded-xl border border-white/5 flex items-center gap-2"
              >
                <LogOut size={16} /> Encerrar Sessão
              </Button>
              <Button
                onClick={forceLogout}
                className="bg-red-950/30 hover:bg-red-600/20 text-red-500 font-bold h-10 px-4 rounded-xl border border-red-500/20 flex items-center gap-2"
                title="Limpa toda a sessão local e localStorage"
              >
                <X size={16} /> Limpar Sessão
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Seção PWA (Instalação no Dispositivo) */}
      <div className="glass-panel rounded-2xl p-7 border-white/5 space-y-6">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3">
          <Smartphone size={20} className="text-red-500" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-syne">Como instalar o DarkPrime (PWA)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* iOS / Apple */}
          <div className="space-y-3 bg-neutral-900/20 border border-white/5 p-5 rounded-xl">
            <div className="flex items-center gap-2 text-white font-bold">
              <Apple size={18} className="text-red-500" />
              <span>Dispositivos iOS (iPhone/iPad)</span>
            </div>
            <ol className="list-decimal list-inside text-xs text-neutral-400 space-y-2.5 leading-relaxed">
              <li>Abra o DarkPrime no navegador <strong className="text-white">Safari</strong>.</li>
              <li>Toque no botão de <strong className="text-white">Compartilhar</strong> (ícone de quadrado com uma seta para cima).</li>
              <li>Role a lista para baixo e selecione <strong className="text-white">Adicionar à Tela de Início</strong>.</li>
              <li>Confirme tocando em <strong className="text-white">Adicionar</strong> no canto superior direito.</li>
            </ol>
          </div>

          {/* Android */}
          <div className="space-y-3 bg-neutral-900/20 border border-white/5 p-5 rounded-xl">
            <div className="flex items-center gap-2 text-white font-bold">
              <Smartphone size={18} className="text-red-500" />
              <span>Dispositivos Android</span>
            </div>
            <ol className="list-decimal list-inside text-xs text-neutral-400 space-y-2.5 leading-relaxed">
              <li>Abra o DarkPrime no navegador <strong className="text-white">Google Chrome</strong>.</li>
              <li>Toque no banner ou pop-up <strong className="text-white">"Adicionar à Tela de Início"</strong> que aparece no rodapé.</li>
              <li>Caso não apareça, toque nos <strong className="text-white">três pontos</strong> no canto superior direito.</li>
              <li>Selecione <strong className="text-white">Instalar Aplicativo</strong> ou <strong className="text-white">Adicionar à Tela de Início</strong> e confirme.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
