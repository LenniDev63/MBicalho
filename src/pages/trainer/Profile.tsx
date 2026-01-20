import { useState } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { AvatarUpload } from '@/components/profile/AvatarUpload';
import {
  Camera,
  LogOut,
  ChevronRight,
  User,
  Bell,
  Shield,
  HelpCircle,
  FileText
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  { icon: User, label: 'Editar Perfil', path: '/trainer/profile/edit' },
  { icon: Bell, label: 'Notificações', path: '/trainer/profile/notifications' },
  { icon: Shield, label: 'Privacidade', path: '/trainer/profile/privacy' },
  { icon: HelpCircle, label: 'Ajuda & Suporte', path: '/trainer/profile/help' },
  { icon: FileText, label: 'Termos de Uso', path: '/trainer/profile/terms' },
];

export default function TrainerProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Local state to show new avatar immediately without reloading page/context
  const [localAvatar, setLocalAvatar] = useState<string | undefined>(undefined);

  const displayAvatar = localAvatar || user?.avatar;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAvatarUpdate = (newUrl: string) => {
    setLocalAvatar(newUrl);
    // Ideally we'd also update the AuthContext user object here if it exposed a setter,
    // but local state is fine for this view until reload.
  };

  return (
    <MobileLayout role="trainer">
      <PageHeader title="Perfil" />

      <div className="px-4 py-6 space-y-6">
        {/* Profile Card */}
        <div className="card-fitness flex flex-col items-center py-8">
          <div className="relative">
            <Avatar className="w-24 h-24">
              <AvatarImage src={displayAvatar} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">
                {user?.name?.charAt(0) || 'C'}
              </AvatarFallback>
            </Avatar>

            <AvatarUpload
              userId={user?.id || ''}
              currentAvatar={displayAvatar}
              onUploadSuccess={handleAvatarUpdate}
            >
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </AvatarUpload>
          </div>

          <h2 className="text-xl font-display font-bold mt-4">
            {user?.name || 'Coach Alex'}
          </h2>
          <p className="text-muted-foreground">{user?.email || 'coach@email.com'}</p>

          <div className="flex items-center gap-6 mt-6">
            <div className="text-center">
              <p className="text-2xl font-bold">52</p>
              <p className="text-xs text-muted-foreground">Alunos</p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold">3</p>
              <p className="text-xs text-muted-foreground">Anos</p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div className="text-center">
              <p className="text-2xl font-bold">4.9</p>
              <p className="text-xs text-muted-foreground">Avaliação</p>
            </div>
          </div>
        </div>

        {/* Menu */}
        <div className="card-fitness p-0 divide-y divide-border">
          {menuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-4 px-4 py-4 hover:bg-secondary/50 transition-colors"
            >
              <item.icon className="w-5 h-5 text-muted-foreground" />
              <span className="flex-1 text-left font-medium">{item.label}</span>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          ))}
        </div>

        {/* Logout */}
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full h-14 rounded-xl border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground gap-2"
        >
          <LogOut className="w-5 h-5" />
          Sair da Conta
        </Button>
      </div>
    </MobileLayout>
  );
}
