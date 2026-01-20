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
  Calendar,
  HelpCircle,
  FileText
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  { icon: User, label: 'Editar Perfil', path: '/student/profile/edit' },
  { icon: Bell, label: 'Notificações', path: '/student/profile/notifications' },
  { icon: HelpCircle, label: 'Ajuda & Suporte', path: '/student/profile/help' },
  { icon: FileText, label: 'Termos de Uso', path: '/student/profile/terms' },
];

export default function StudentProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [localAvatar, setLocalAvatar] = useState<string | undefined>(undefined);

  const displayAvatar = localAvatar || user?.avatar;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleAvatarUpdate = (newUrl: string) => {
    setLocalAvatar(newUrl);
  };

  return (
    <MobileLayout role="student">
      <PageHeader title="Perfil" />

      <div className="px-4 py-6 space-y-6">
        {/* Profile Card */}
        <div className="card-fitness flex flex-col items-center py-8">
          <div className="relative">
            <Avatar className="w-24 h-24">
              <AvatarImage src={displayAvatar} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-3xl">
                {user?.name?.charAt(0) || 'J'}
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
            {user?.name || 'João Silva'}
          </h2>
          <p className="text-muted-foreground">{user?.email || 'joao@email.com'}</p>
        </div>

        {/* Subscription Info */}
        <div className="card-fitness">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Consultoria desde</p>
              <p className="font-semibold">15 de Setembro, 2023</p>
            </div>
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status da assinatura</span>
              <span className="badge-muscle">Ativa</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="card-fitness text-center">
            <p className="text-2xl font-bold text-primary">24</p>
            <p className="text-xs text-muted-foreground">Treinos</p>
          </div>
          <div className="card-fitness text-center">
            <p className="text-2xl font-bold text-primary">-2.6</p>
            <p className="text-xs text-muted-foreground">kg perdidos</p>
          </div>
          <div className="card-fitness text-center">
            <p className="text-2xl font-bold text-primary">85%</p>
            <p className="text-xs text-muted-foreground">Frequência</p>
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
