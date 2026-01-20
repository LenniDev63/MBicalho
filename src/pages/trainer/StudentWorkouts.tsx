import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useExercises, useStudentWorkouts, useSaveWorkout, Workout, WorkoutItem } from '@/hooks/useData';
import {
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  Play,
  Clock,
  Save,
  ChevronDown,
  ChevronUp,
  Search,
  Check
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

// Configuração dos dias
const daysOfWeek = [
  { day: 'segunda', dayName: 'Segunda-feira' },
  { day: 'terca', dayName: 'Terça-feira' },
  { day: 'quarta', dayName: 'Quarta-feira' },
  { day: 'quinta', dayName: 'Quinta-feira' },
  { day: 'sexta', dayName: 'Sexta-feira' },
  { day: 'sabado', dayName: 'Sábado' },
  { day: 'domingo', dayName: 'Domingo' },
];

export default function StudentWorkouts() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  // TODO: Fetch student details name
  const studentName = "Aluno";

  // Hooks
  const { data: exercisesLib = [] } = useExercises();
  const { data: existingWorkouts = [], isLoading: isLoadingWorkouts } = useStudentWorkouts(studentId!);
  const saveWorkoutMutation = useSaveWorkout();

  // Local State representing the UI (Week View)
  // We transform the DB data into this structure on load
  const [weekWorkouts, setWeekWorkouts] = useState<any[]>(
    daysOfWeek.map(d => ({ ...d, exercises: [] }))
  );

  const [openDays, setOpenDays] = useState<string[]>(['segunda']);
  const [isExercisePickerOpen, setIsExercisePickerOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');

  // Exercise config
  const [editingExercise, setEditingExercise] = useState<any | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [configSets, setConfigSets] = useState('4');
  const [configReps, setConfigReps] = useState('12');
  const [configRest, setConfigRest] = useState('60');
  const [configNotes, setConfigNotes] = useState('');

  // Effect: Load existing workouts into state
  useEffect(() => {
    if (existingWorkouts.length > 0) {
      const newWeekState = daysOfWeek.map(dayObj => {
        const workoutForDay = existingWorkouts.find((w: Workout) => w.day_of_week === dayObj.day);
        if (workoutForDay) {
          // Map workout items
          const items = workoutForDay.workout_items
            .sort((a, b) => a.position - b.position)
            .map((item: WorkoutItem) => ({
              id: item.id || Date.now().toString(), // Use DB id or temp
              exerciseId: item.exercise_id,
              name: item.exercise?.name || 'Exercício',
              muscleGroup: item.exercise?.muscle_group || 'Geral',
              sets: item.sets,
              reps: item.reps,
              rest: item.rest_seconds,
              notes: item.notes
            }));
          return { ...dayObj, exercises: items };
        }
        return { ...dayObj, exercises: [] };
      });
      setWeekWorkouts(newWeekState);
    }
  }, [existingWorkouts]);

  const toggleDay = (day: string) => {
    setOpenDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const openExercisePicker = (day: string) => {
    setSelectedDay(day);
    setSearchQuery('');
    setFilterGroup('all');
    setIsExercisePickerOpen(true);
  };

  const addExerciseToDay = (exercise: any) => {
    if (!selectedDay) return;

    const newExercise = {
      id: Date.now().toString(), // Temp ID
      exerciseId: exercise.id,
      name: exercise.name,
      muscleGroup: exercise.muscle_group,
      sets: 4,
      reps: 12,
      rest: 60,
      notes: ''
    };

    setWeekWorkouts(prev => prev.map(day =>
      day.day === selectedDay
        ? { ...day, exercises: [...day.exercises, newExercise] }
        : day
    ));

    setIsExercisePickerOpen(false);
  };

  const removeExercise = (day: string, exerciseId: string) => {
    setWeekWorkouts(prev => prev.map(d =>
      d.day === day
        ? { ...d, exercises: d.exercises.filter((e: any) => e.id !== exerciseId) }
        : d
    ));
  };

  const openExerciseConfig = (day: string, exercise: any) => {
    setSelectedDay(day);
    setEditingExercise(exercise);
    setConfigSets(exercise.sets.toString());
    setConfigReps(exercise.reps.toString());
    setConfigRest(exercise.rest.toString());
    setConfigNotes(exercise.notes || '');
    setIsConfigOpen(true);
  };

  const saveExerciseConfig = () => {
    if (!selectedDay || !editingExercise) return;

    setWeekWorkouts(prev => prev.map(day =>
      day.day === selectedDay
        ? {
          ...day,
          exercises: day.exercises.map((e: any) =>
            e.id === editingExercise.id
              ? {
                ...e,
                sets: parseInt(configSets) || 4,
                reps: parseInt(configReps) || 12,
                rest: parseInt(configRest) || 60,
                notes: configNotes
              }
              : e
          )
        }
        : day
    ));

    setIsConfigOpen(false);
    setEditingExercise(null);
  };

  const handleSave = async () => {
    try {
      // Save each day that has changes (or simplistically, save all active days)
      // For this MVP, we iterate and save all
      const promises = weekWorkouts.map(day => {
        return saveWorkoutMutation.mutateAsync({
          studentId: studentId!,
          dayOfWeek: day.day,
          items: day.exercises
        });
      });

      await Promise.all(promises);
      toast.success('Treinos salvos com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Erro ao salvar treinos');
    }
  };

  const getMuscleGroupsForDay = (exercises: any[]) => {
    const groups = [...new Set(exercises.map(e => e.muscleGroup))];
    return groups.length > 0 ? groups : ['Descanso'];
  };

  const filteredLibrary = exercisesLib.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = filterGroup === 'all' || ex.muscle_group === filterGroup;
    return matchesSearch && matchesGroup;
  });

  const muscleGroupsList = [...new Set(exercisesLib.map(e => e.muscle_group))];

  return (
    <MobileLayout role="trainer">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border/50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/trainer/students')}
              className="p-2 -ml-2 hover:bg-secondary rounded-xl"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-display font-bold">Rotina de Treinos</h1>
              <p className="text-sm text-muted-foreground">{studentName}</p>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={saveWorkoutMutation.isPending}
            className="btn-fitness h-10 px-4 text-sm gap-2"
          >
            <Save className="w-4 h-4" />
            {saveWorkoutMutation.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-3 pb-24">
        {weekWorkouts.map((day) => {
          const muscleGroups = getMuscleGroupsForDay(day.exercises);
          const isOpen = openDays.includes(day.day);
          const isRestDay = day.exercises.length === 0;

          return (
            <Collapsible
              key={day.day}
              open={isOpen}
              onOpenChange={() => toggleDay(day.day)}
            >
              <div className="card-fitness">
                <CollapsibleTrigger className="w-full">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isRestDay ? 'bg-secondary' : 'bg-primary/10'
                        }`}>
                        <span className="text-lg">{isRestDay ? '😴' : '💪'}</span>
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold">{day.dayName}</h3>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {muscleGroups.map((group: string) => (
                            <span
                              key={group}
                              className={`text-xs px-2 py-0.5 rounded-full ${group === 'Descanso'
                                  ? 'bg-secondary text-muted-foreground'
                                  : 'bg-primary/20 text-primary'
                                }`}
                            >
                              {group}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {day.exercises.length > 0 && (
                        <span className="text-sm text-muted-foreground">
                          {day.exercises.length} exerc.
                        </span>
                      )}
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <div className="mt-4 pt-4 border-t border-border/50 space-y-3">
                    {/* Exercise List */}
                    {day.exercises.map((exercise: any) => (
                      <div
                        key={exercise.id}
                        className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl"
                      >
                        <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />

                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => openExerciseConfig(day.day, exercise)}
                        >
                          <p className="font-medium text-sm truncate">{exercise.name}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span>{exercise.sets} séries</span>
                            <span>{exercise.reps} reps</span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {exercise.rest}s
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => removeExercise(day.day, exercise.id)}
                          className="p-2 text-destructive hover:bg-destructive/10 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}

                    {/* Add Exercise Button */}
                    <Button
                      onClick={() => openExercisePicker(day.day)}
                      variant="outline"
                      className="w-full h-12 border-dashed gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Exercício
                    </Button>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}
      </div>

      {/* Exercise Picker Dialog */}
      <Dialog open={isExercisePickerOpen} onOpenChange={setIsExercisePickerOpen}>
        <DialogContent className="max-w-lg mx-4 rounded-3xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="font-display">Selecionar Exercício</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Escolha um exercício da biblioteca
            </p>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar exercício..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-fitness pl-10"
              />
            </div>

            {/* Filter */}
            <Select value={filterGroup} onValueChange={setFilterGroup}>
              <SelectTrigger className="input-fitness">
                <SelectValue placeholder="Filtrar por grupo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Grupos</SelectItem>
                {muscleGroupsList.map(group => (
                  <SelectItem key={group} value={group}>{group}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ScrollArea className="flex-1 mt-3 -mx-4 px-4">
            <div className="space-y-2 pb-4">
              {filteredLibrary.map((exercise) => (
                <button
                  key={exercise.id}
                  onClick={() => addExerciseToDay(exercise)}
                  className="w-full flex items-center gap-3 p-3 bg-secondary/50 hover:bg-secondary rounded-xl transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Play className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{exercise.name}</p>
                    <span className="text-xs text-muted-foreground">{exercise.muscle_group}</span>
                  </div>
                  <Plus className="w-5 h-5 text-primary flex-shrink-0" />
                </button>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Exercise Config Dialog */}
      <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
        <DialogContent className="max-w-sm mx-4 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">Configurar Exercício</DialogTitle>
            {editingExercise && (
              <p className="text-sm text-muted-foreground">{editingExercise.name}</p>
            )}
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label className="text-xs">Séries</Label>
                <Input
                  type="number"
                  value={configSets}
                  onChange={(e) => setConfigSets(e.target.value)}
                  className="input-fitness text-center"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Repetições</Label>
                <Input
                  type="number"
                  value={configReps}
                  onChange={(e) => setConfigReps(e.target.value)}
                  className="input-fitness text-center"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Descanso (s)</Label>
                <Input
                  type="number"
                  value={configRest}
                  onChange={(e) => setConfigRest(e.target.value)}
                  className="input-fitness text-center"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs">Observações</Label>
              <Textarea
                placeholder="Dicas, cuidados, variações..."
                value={configNotes}
                onChange={(e) => setConfigNotes(e.target.value)}
                className="input-fitness min-h-[80px] resize-none"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setIsConfigOpen(false)}
                className="flex-1 h-12 rounded-xl"
              >
                Cancelar
              </Button>
              <Button
                onClick={saveExerciseConfig}
                className="flex-1 btn-fitness h-12 gap-2"
              >
                <Check className="w-4 h-4" />
                Salvar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}
