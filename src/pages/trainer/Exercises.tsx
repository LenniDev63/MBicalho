import { useState, useMemo } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VideoPlayer } from '@/components/ui/VideoPlayer';
import { useExercises, useCreateExercise, useUpdateExercise, Exercise } from '@/hooks/useData';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Play,
  X,
  List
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
import { toast } from 'sonner';

const DEFAULT_MUSCLE_GROUPS = [
  'Peito', 'Costas', 'Pernas', 'Ombros', 'Braços', 'Abdômen', 'Glúteos', 'Panturrilha'
];

export default function Exercises() {
  const { data: exercises = [], isLoading } = useExercises();
  const createExerciseMutation = useCreateExercise();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formMuscleGroup, setFormMuscleGroup] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [isCustomGroupMode, setIsCustomGroupMode] = useState(false);

  // Expand Video State
  const [expandedVideoId, setExpandedVideoId] = useState<string | null>(null);

  // Derive all unique muscle groups from data + defaults
  const muscleGroups = useMemo(() => {
    const groups = new Set(DEFAULT_MUSCLE_GROUPS);
    exercises.forEach(ex => {
      if (ex.muscle_group) groups.add(ex.muscle_group);
    });
    return Array.from(groups).sort();
  }, [exercises]);

  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGroup = filterGroup === 'all' || ex.muscle_group === filterGroup;
    return matchesSearch && matchesGroup;
  });

  const openNewExercise = () => {
    setEditingExercise(null);
    setFormName('');
    setFormVideoUrl('');
    setFormMuscleGroup('');
    setFormDescription('');
    setIsCustomGroupMode(false);
    setIsDialogOpen(true);
  };

  const openEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setFormName(exercise.name);
    setFormVideoUrl(exercise.video_url);
    setFormMuscleGroup(exercise.muscle_group);
    setFormDescription(exercise.description);
    setIsCustomGroupMode(!DEFAULT_MUSCLE_GROUPS.includes(exercise.muscle_group));
    setIsDialogOpen(true);
  };

  const updateExerciseMutation = useUpdateExercise();

  const handleSave = async () => {
    if (!formName || !formMuscleGroup) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    try {
      if (editingExercise) {
        await updateExerciseMutation.mutateAsync({
          id: editingExercise.id,
          name: formName,
          video_url: formVideoUrl,
          muscle_group: formMuscleGroup,
          description: formDescription
        });
        toast.success('Exercício atualizado!');
      } else {
        await createExerciseMutation.mutateAsync({
          name: formName,
          video_url: formVideoUrl,
          muscle_group: formMuscleGroup,
          type: 'Composto',
          description: formDescription
        });
        toast.success('Exercício criado com sucesso!');
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast.error('Erro ao salvar exercício');
      console.error(error);
    }
  };

  const toggleCustomGroup = (value: string) => {
    if (value === 'new_custom_group') {
      setIsCustomGroupMode(true);
      setFormMuscleGroup('');
    } else {
      setFormMuscleGroup(value);
    }
  };

  return (
    <MobileLayout role="trainer">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border/50">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-xl font-display font-bold">Biblioteca</h1>
          <Button
            onClick={openNewExercise}
            className="btn-fitness h-10 px-4 text-sm gap-2"
          >
            <Plus className="w-4 h-4" />
            Novo Exercício
          </Button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Buscar exercício..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-fitness pl-12"
          />
        </div>

        {/* Filter */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Filtrar por Grupo Muscular
          </p>
          <Select value={filterGroup} onValueChange={setFilterGroup}>
            <SelectTrigger className="input-fitness">
              <SelectValue placeholder="Todos os Músculos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Músculos</SelectItem>
              {muscleGroups.map(group => (
                <SelectItem key={group} value={group}>{group}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Exercise List */}
        <div className="space-y-3">
          {isLoading ? (
            <p className="text-center text-muted-foreground">Carregando exercícios...</p>
          ) : filteredExercises.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum exercício encontrado</p>
          ) : (
            filteredExercises.map((exercise) => (
              <div key={exercise.id} className="card-fitness flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  {/* Video Play Button */}
                  <button
                    onClick={() => setExpandedVideoId(expandedVideoId === exercise.id ? null : exercise.id)}
                    className="relative w-24 h-16 bg-secondary rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden hover:opacity-90 transition-opacity"
                  >
                    {expandedVideoId === exercise.id ? (
                      <div className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-md">Fechar</div>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-foreground/80 to-foreground/60" />
                        <Play className="w-8 h-8 text-card relative z-10" />
                      </>
                    )}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{exercise.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="badge-muscle">{exercise.muscle_group}</span>
                      <span className="text-xs text-muted-foreground">• {exercise.type}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditExercise(exercise)}
                      className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    {/* Add delete if needed */}
                  </div>
                </div>

                {/* Expanded Player */}
                {expandedVideoId === exercise.id && exercise.video_url && (
                  <div className="mt-2 animate-in fade-in slide-in-from-top-2">
                    <VideoPlayer url={exercise.video_url} />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* New/Edit Exercise Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg mx-4 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingExercise ? 'Editar Exercício' : 'Novo Exercício'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Nome do Exercício <span className="text-destructive">*</span></Label>
              <Input
                placeholder="Ex: Supino Reto"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="input-fitness"
              />
            </div>

            <div className="space-y-2">
              <Label>URL do Vídeo (YouTube) <span className="text-destructive">*</span></Label>
              <Input
                placeholder="https://www.youtube.com/..."
                value={formVideoUrl}
                onChange={(e) => setFormVideoUrl(e.target.value)}
                className="input-fitness"
              />
            </div>

            <div className="space-y-2">
              <Label>Grupamento Muscular <span className="text-destructive">*</span></Label>

              {isCustomGroupMode ? (
                <div className="flex gap-2">
                  <Input
                    placeholder="Digite o novo grupo..."
                    value={formMuscleGroup}
                    onChange={(e) => setFormMuscleGroup(e.target.value)}
                    className="input-fitness flex-1"
                    autoFocus
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsCustomGroupMode(false);
                      setFormMuscleGroup('');
                    }}
                    className="aspect-square p-0 h-10 w-10"
                    title="Voltar para lista"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Select value={formMuscleGroup} onValueChange={toggleCustomGroup}>
                  <SelectTrigger className="input-fitness">
                    <SelectValue placeholder="Selecione o grupamento" />
                  </SelectTrigger>
                  <SelectContent>
                    {muscleGroups.map(group => (
                      <SelectItem key={group} value={group}>{group}</SelectItem>
                    ))}
                    <div className="px-2 py-2 border-t border-border mt-1">
                      <Button
                        variant="ghost"
                        className="w-full justify-start text-xs h-8 text-primary"
                        onClick={(e) => {
                          e.preventDefault();
                          setIsCustomGroupMode(true);
                          setFormMuscleGroup('');
                        }}
                      >
                        <Plus className="w-3 h-3 mr-2" />
                        Criar novo grupo...
                      </Button>
                    </div>
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label>Descrição / Observações</Label>
              <Textarea
                placeholder="Instruções, dicas..."
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="input-fitness min-h-[100px] resize-none"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                className="flex-1 h-12 rounded-xl"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                className="flex-1 btn-fitness h-12"
                disabled={createExerciseMutation.isPending}
              >
                {createExerciseMutation.isPending ? 'Salvando...' : 'Salvar'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}
