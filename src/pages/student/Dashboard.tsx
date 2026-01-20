import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAuth } from '@/contexts/AuthContext';
import { Dumbbell, MessageSquare, TrendingUp, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const mockTodayWorkout = {
  day: 'Segunda-feira',
  muscleGroups: ['Peito', 'Tríceps'],
  exercises: [
    { name: 'Supino Reto', sets: 4, reps: 12, completed: true },
    { name: 'Supino Inclinado', sets: 3, reps: 10, completed: true },
    { name: 'Crucifixo', sets: 3, reps: 12, completed: false },
    { name: 'Tríceps Corda', sets: 4, reps: 15, completed: false },
  ]
};

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const completedExercises = mockTodayWorkout.exercises.filter(e => e.completed).length;
  const progress = (completedExercises / mockTodayWorkout.exercises.length) * 100;

  return (
    <MobileLayout role="student">
      <PageHeader 
        title="Início" 
        showAvatar 
        avatarFallback={user?.name?.charAt(0) || 'A'}
        showNotification
      />

      <div className="px-4 py-6 space-y-6">
        {/* Welcome */}
        <div>
          <p className="text-muted-foreground">Olá,</p>
          <h2 className="text-2xl font-display font-bold">
            {user?.name || 'João Silva'}! 💪
          </h2>
        </div>

        {/* Today's Workout Card */}
        <div 
          className="card-fitness bg-gradient-to-br from-primary to-primary/80 text-primary-foreground cursor-pointer"
          onClick={() => navigate('/student/workouts')}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-primary-foreground/80 text-sm">Treino de Hoje</p>
              <h3 className="text-xl font-display font-bold">
                {mockTodayWorkout.muscleGroups.join(' + ')}
              </h3>
            </div>
            <Dumbbell className="w-10 h-10 opacity-80" />
          </div>

          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{completedExercises} de {mockTodayWorkout.exercises.length} exercícios</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-primary-foreground/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary-foreground rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <button className="w-full mt-4 py-3 bg-primary-foreground text-primary rounded-xl font-semibold">
            Continuar Treino
          </button>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <div 
            className="card-fitness text-center cursor-pointer hover:bg-secondary/50 transition-colors"
            onClick={() => navigate('/student/progress')}
          >
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-accent-foreground" />
            </div>
            <p className="font-semibold">Meu Progresso</p>
            <p className="text-sm text-muted-foreground">Ver evolução</p>
          </div>

          <div 
            className="card-fitness text-center cursor-pointer hover:bg-secondary/50 transition-colors"
            onClick={() => navigate('/student/chat')}
          >
            <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center mx-auto mb-3 relative">
              <MessageSquare className="w-6 h-6 text-accent-foreground" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs font-bold rounded-full flex items-center justify-center">
                2
              </span>
            </div>
            <p className="font-semibold">Chat Suporte</p>
            <p className="text-sm text-muted-foreground">Falar com coach</p>
          </div>
        </div>

        {/* Weekly Schedule Preview */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold">Esta Semana</h3>
            <button 
              onClick={() => navigate('/student/workouts')}
              className="text-sm text-primary font-medium"
            >
              Ver tudo
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((day, i) => {
              const isToday = i === 0;
              const hasWorkout = [0, 1, 3, 4].includes(i);
              const isCompleted = i < 0;

              return (
                <div 
                  key={day}
                  className={`flex-shrink-0 w-14 py-3 rounded-xl text-center ${
                    isToday 
                      ? 'bg-primary text-primary-foreground' 
                      : hasWorkout 
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  <p className="text-xs font-medium opacity-80">{day}</p>
                  <p className="text-lg font-bold">{13 + i}</p>
                  {hasWorkout && (
                    <div className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 ${
                      isToday ? 'bg-primary-foreground' : 'bg-primary'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Coach Info */}
        <div className="card-fitness flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-2xl">🏋️</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">Seu Personal</p>
            <h3 className="font-semibold">Coach Alex</h3>
            <p className="text-xs text-primary">Online agora</p>
          </div>
          <button 
            onClick={() => navigate('/student/chat')}
            className="p-3 bg-primary text-primary-foreground rounded-xl"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        </div>
      </div>
    </MobileLayout>
  );
}
