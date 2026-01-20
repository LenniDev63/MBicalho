import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  MessageSquare, 
  User,
  Dumbbell,
  Home,
  TrendingUp
} from 'lucide-react';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
}

const trainerNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Início', path: '/trainer' },
  { icon: Dumbbell, label: 'Biblioteca', path: '/trainer/exercises' },
  { icon: Users, label: 'Alunos', path: '/trainer/students' },
  { icon: MessageSquare, label: 'Mensagens', path: '/trainer/messages' },
  { icon: User, label: 'Perfil', path: '/trainer/profile' },
];

const studentNavItems: NavItem[] = [
  { icon: Home, label: 'Início', path: '/student' },
  { icon: Dumbbell, label: 'Treinos', path: '/student/workouts' },
  { icon: TrendingUp, label: 'Progresso', path: '/student/progress' },
  { icon: MessageSquare, label: 'Chat', path: '/student/chat' },
  { icon: User, label: 'Perfil', path: '/student/profile' },
];

interface BottomNavProps {
  role: 'trainer' | 'student';
}

export function BottomNav({ role }: BottomNavProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const items = role === 'trainer' ? trainerNavItems : studentNavItems;

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around py-2">
        {items.map((item) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/trainer' && item.path !== '/student' && location.pathname.startsWith(item.path));
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "bottom-nav-item flex-1",
                isActive && "active"
              )}
            >
              <Icon className={cn("w-6 h-6 mb-1", isActive && "text-primary")} />
              <span className={cn(
                "text-xs font-medium",
                isActive ? "text-primary" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
