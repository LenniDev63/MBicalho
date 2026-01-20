import { useState, useMemo } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import {
  Play,
  Clock,
  CheckCircle,
  Timer,
  Loader2
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useStudentWorkouts, useWorkoutLogs, useToggleWorkoutLog, Workout, WorkoutItem } from '@/hooks/useData';
import { toast } from 'sonner';

export default function StudentWorkouts() {
  const { user } = useAuth();
  // Fetch real data
  const { data: workouts = [], isLoading } = useStudentWorkouts(user?.id || '');
  const { data: completedItemIds = [] } = useWorkoutLogs(user?.id);
  const toggleLogMutation = useToggleWorkoutLog();

  const [selectedDayKey, setSelectedDayKey] = useState<string>(''); // 'segunda', 'terca'...
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [completionMessage, setCompletionMessage] = useState('');

  // Normalize days to always show the 7 days strip, even if empty
  const days = [
    { key: 'segunda', label: 'Segunda', fullLabel: 'Segunda-feira' },
    { key: 'terca', label: 'Terça', fullLabel: 'Terça-feira' },
    { key: 'quarta', label: 'Quarta', fullLabel: 'Quarta-feira' },
    { key: 'quinta', label: 'Quinta', fullLabel: 'Quinta-feira' },
    { key: 'sexta', label: 'Sexta', fullLabel: 'Sexta-feira' },
    { key: 'sabado', label: 'Sábado', fullLabel: 'Sábado' },
    { key: 'domingo', label: 'Domingo', fullLabel: 'Domingo' },
  ];

  // Set initial selected day to today (or Monday if fail)
  useMemo(() => {
    if (!selectedDayKey) {
      const todayMap = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
      const todayKey = todayMap[new Date().getDay()];
      setSelectedDayKey(todayKey);
    }
  }, [selectedDayKey]);

  // Find workout for selected day
  const currentWorkout = workouts.find((w: Workout) => w.day_of_week === selectedDayKey);

  // Flatten items for current day
  const currentItems = currentWorkout?.workout_items?.sort((a, b) => a.position - b.position) || [];

  const muscleGroups = useMemo(() => {
    if (!currentItems.length) return ['Descanso'];
    const groups = new Set(currentItems.map(item => item.exercise?.muscle_group || 'Geral'));
    return Array.from(groups);
  }, [currentItems]);

  const toggleExercise = async (item: WorkoutItem) => {
    if (!item.id) return;

    const isCompleted = completedItemIds.includes(item.id);

    try {
      await toggleLogMutation.mutateAsync({
        itemId: item.id,
        completed: !isCompleted
      });

      if (!isCompleted) {
        // Start timer if checking
        const restTime = item.rest_seconds || 60;
        setRestTimer(restTime);

        // Simple countdown effect
        const interval = setInterval(() => {
          setRestTimer(prev => {
            if (prev === null || prev <= 1) {
              clearInterval(interval);
              return null;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const completedCount = currentItems.filter(item => item.id && completedItemIds.includes(item.id)).length;
  const allCompleted = currentItems.length > 0 && completedCount === currentItems.length;

  const handleCompleteWorkout = () => {
    setIsCompleteDialogOpen(true);
  };

  const submitCompletion = () => {
    setIsCompleteDialogOpen(false);
    setCompletionMessage('');
    toast.success('Treino registrado com sucesso!');
  };

  if (isLoading) {
    return (
      <MobileLayout role="student">
        <PageHeader title="Meus Treinos" />
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MobileLayout>
    )
  }

  return (
    <MobileLayout role="student">
      <PageHeader title="Meus Treinos" />

      <div className="px-4 py-4 space-y-6 pb-24">
        {/* Day Selector */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {days.map((day) => {
            const isSelected = selectedDayKey === day.key;
            // Check if there is a workout for this day
            const hasWorkout = workouts.some((w: Workout) => w.day_of_week === day.key && w.workout_items.length > 0);

            return (
              <button
                key={day.key}
                onClick={() => setSelectedDayKey(day.key)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl font-medium transition-all ${isSelected
                    ? 'bg-primary text-primary-foreground shadow-md transform scale-105'
                    : hasWorkout
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-secondary text-muted-foreground opacity-60'
                  }`}
              >
                {day.label}
              </button>
            );
          })}
        </div>

        {/* Workout Header */}
        <div className="card-fitness">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {days.find(d => d.key === selectedDayKey)?.fullLabel}
              </p>
              <h2 className="text-xl font-display font-bold">
                {muscleGroups.join(' + ')}
              </h2>
            </div>
            {currentItems.length > 0 && (
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{completedCount}/{currentItems.length}</p>
                <p className="text-xs text-muted-foreground">exercícios</p>
              </div>
            )}
          </div>

          {currentItems.length > 0 && (
            <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
                style={{ width: `${(completedCount / currentItems.length) * 100}%` }}
              />
            </div>
          )}
        </div>

        {/* Rest Timer */}
        {restTimer !== null && (
          <div className="card-fitness bg-primary text-primary-foreground text-center animate-scale-in">
            <Timer className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm opacity-80">Tempo de Descanso</p>
            <p className="text-4xl font-display font-bold">
              {Math.floor(restTimer / 60)}:{(restTimer % 60).toString().padStart(2, '0')}
            </p>
          </div>
        )}

        {/* Exercise List */}
        {!currentItems.length ? (
          <div className="card-fitness text-center py-12">
            <span className="text-6xl mb-4 block">😴</span>
            <h3 className="text-xl font-display font-bold">Dia de Descanso</h3>
            <p className="text-muted-foreground mt-2">
              Descanse bem para voltar mais forte amanhã!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {currentItems.map((item) => {
              const isCompleted = item.id ? completedItemIds.includes(item.id) : false;

              return (
                <div
                  key={item.id}
                  className={`card-fitness transition-all ${isCompleted ? 'bg-accent/50 opacity-80' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <button
                      onClick={() => toggleExercise(item)}
                      disabled={toggleLogMutation.isPending}
                      className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isCompleted
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-muted-foreground hover:border-primary'
                        }`}
                    >
                      {isCompleted && <CheckCircle className="w-4 h-4" />}
                    </button>

                    {/* Info */}
                    <div className="flex-1">
                      <h3 className={`font-semibold ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                        {item.exercise?.name || 'Exercício'}
                      </h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span>{item.sets} séries</span>
                        <span>{item.reps} reps</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {item.rest_seconds}s
                        </span>
                      </div>
                      {item.notes && (
                        <p className="text-sm text-primary mt-2 italic">
                          💡 {item.notes}
                        </p>
                      )}
                    </div>

                    {/* Video - Optional: Open modal */}
                    {item.exercise?.video_url && (
                      <button className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center hover:bg-secondary/80">
                        <Play className="w-5 h-5 text-foreground" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Complete Workout Button */}
        {allCompleted && currentItems.length > 0 && (
          <Button
            onClick={handleCompleteWorkout}
            className="w-full btn-fitness h-14 text-base gap-2 animate-scale-in"
          >
            <CheckCircle className="w-5 h-5" />
            Treino Concluído!
          </Button>
        )}
      </div>

      {/* Completion Dialog */}
      <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
        <DialogContent className="max-w-sm mx-4 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-center">
              <span className="text-4xl block mb-2">🎉</span>
              Treino Concluído!
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <p className="text-center text-muted-foreground">
              Parabéns! Você completou todos os exercícios de hoje.
            </p>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Mensagem para o coach (opcional)
              </label>
              <Textarea
                placeholder="Ex: Consegui aumentar a carga no supino!"
                value={completionMessage}
                onChange={(e) => setCompletionMessage(e.target.value.slice(0, 150))}
                className="input-fitness resize-none"
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {completionMessage.length}/150
              </p>
            </div>

            <Button
              onClick={submitCompletion}
              className="w-full btn-fitness h-12"
            >
              Enviar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}
