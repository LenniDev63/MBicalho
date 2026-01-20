import { ChevronLeft, Bell } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from './avatar';

interface PageHeaderProps {
  title: string;
  showBack?: boolean;
  backPath?: string;
  showNotification?: boolean;
  showAvatar?: boolean;
  avatarSrc?: string;
  avatarFallback?: string;
  rightAction?: React.ReactNode;
}

export function PageHeader({
  title,
  showBack = false,
  backPath,
  showNotification = false,
  showAvatar = false,
  avatarSrc,
  avatarFallback = 'U',
  rightAction
}: PageHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Determine role based on current path for notification navigation
  const isTrainer = location.pathname.startsWith('/trainer');
  const notificationPath = isTrainer ? '/trainer/notifications' : '/student/notifications';

  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <div className="flex items-center gap-3">
          {(showBack || backPath) && (
            <button
              onClick={() => backPath ? navigate(backPath) : navigate(-1)}
              className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}
          {showAvatar && (
            <Avatar className="w-10 h-10">
              <AvatarImage src={avatarSrc} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {avatarFallback}
              </AvatarFallback>
            </Avatar>
          )}
          <h1 className="text-lg font-display font-bold">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {rightAction}
          {showNotification && (
            <button
              onClick={() => navigate(notificationPath)}
              className="p-2 rounded-full hover:bg-secondary transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
