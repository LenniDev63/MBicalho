import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Users, TrendingUp, MessageSquare, CheckCircle, Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const mockStudents = [
  { id: '1', name: 'Lucas Silva', daysUntilExpiry: 3, avatar: undefined },
  { id: '2', name: 'Maria Santos', daysUntilExpiry: 1, avatar: undefined },
];

const mockMessages = [
  { id: '1', name: 'Daniel Smith', message: '"O novo plano de treino está intenso!"', time: '10:45', unread: false },
  { id: '2', name: 'Sarah Connor', message: '"Podemos remarcar para sexta..."', time: 'Ontem', unread: 2 },
];

export default function TrainerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <MobileLayout role="trainer">
      <PageHeader 
        title="Dashboard" 
        showAvatar 
        avatarFallback={user?.name?.charAt(0) || 'C'}
        showNotification
      />
      
      <div className="px-4 py-6 space-y-6">
        {/* Welcome */}
        <div className="text-center">
          <h2 className="text-xl font-display font-bold">
            Bem-vindo de volta, {user?.name?.split(' ')[0] || 'Coach'}!
          </h2>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-4">
          <div className="card-fitness text-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-2">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-sm">Alunos Ativos</span>
            </div>
            <p className="text-4xl font-display font-bold">52</p>
            <p className="text-sm text-primary flex items-center justify-center gap-1 mt-1">
              <TrendingUp className="w-4 h-4" />
              +8% este mês
            </p>
          </div>

          <div className="card-fitness text-center">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              <span className="text-sm">Progresso da Meta</span>
            </div>
            <p className="text-4xl font-display font-bold">84%</p>
            <p className="text-sm text-primary flex items-center justify-center gap-1 mt-1">
              <CheckCircle className="w-4 h-4" />
              No caminho
            </p>
          </div>
        </div>

        {/* Upcoming Renewals */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold">Próximas Renovações</h3>
            <button className="text-sm text-primary font-medium">Ver todos</button>
          </div>
          
          <div className="space-y-3">
            {mockStudents.map((student) => (
              <div key={student.id} className="card-fitness flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={student.avatar} />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {student.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{student.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Vence em {student.daysUntilExpiry} {student.daysUntilExpiry === 1 ? 'dia' : 'dias'}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {student.daysUntilExpiry <= 1 ? 'Renovar' : 'Lembrar'}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Messages */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold">Mensagens Recentes</h3>
            <button 
              onClick={() => navigate('/trainer/messages')}
              className="text-sm text-primary font-medium"
            >
              Caixa de Entrada
            </button>
          </div>
          
          <div className="space-y-3">
            {mockMessages.map((msg) => (
              <div 
                key={msg.id} 
                className="card-fitness flex items-center gap-3 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => navigate('/trainer/messages')}
              >
                <div className="relative">
                  <Avatar className="w-12 h-12">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                      {msg.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  {msg.unread && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-primary rounded-full border-2 border-card" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{msg.name}</p>
                    <span className="text-xs text-muted-foreground">{msg.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {msg.message}
                  </p>
                </div>
                {typeof msg.unread === 'number' && msg.unread > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {msg.unread}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MobileLayout>
  );
}
