import { useState } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Search,
  Plus,
  MessageSquare,
  Dumbbell,
  MoreVertical,
  AlertCircle,
  Clock,
  Loader2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useStudents, useInviteStudent, useDeleteStudent, Student } from '@/hooks/useData';

export default function Students() {
  const { data: students = [], isLoading: loading } = useStudents();
  const inviteStudentMutation = useInviteStudent();
  const deleteStudentMutation = useDeleteStudent();

  const [searchQuery, setSearchQuery] = useState('');

  // Create Student State
  const [isNewStudentOpen, setIsNewStudentOpen] = useState(false);

  // Delete State
  const [deleteConfirm, setDeleteConfirm] = useState<Student | null>(null);
  const [deleteInput, setDeleteInput] = useState('');

  const navigate = useNavigate();

  // Form state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formObjective, setFormObjective] = useState('');
  const [formNotes, setFormNotes] = useState('');

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIndicator = (status: Student['status']) => {
    switch (status) {
      case 'active':
        return <span className="w-3 h-3 bg-primary rounded-full" />;
      case 'expiring':
        return <span className="w-3 h-3 bg-warning rounded-full animate-pulse-soft" />;
      case 'inactive':
        return <span className="w-3 h-3 bg-muted-foreground rounded-full" />;
    }
  };

  const handleCreateStudent = async () => {
    if (!formName || !formEmail) {
      toast.error('Nome e Email são obrigatórios');
      return;
    }

    try {
      await inviteStudentMutation.mutateAsync({
        name: formName,
        email: formEmail,
        objective: formObjective,
        notes: formNotes
      });

      toast.success('Convite enviado com sucesso!');
      setIsNewStudentOpen(false);
      resetForm();

    } catch (error) {
      console.error('Error creating student:', error);
      toast.error(error instanceof Error ? error.message : 'Erro ao criar aluno');
    }
  };

  const handleDeleteStudent = async () => {
    if (deleteConfirm && deleteInput === deleteConfirm.name) {
      try {
        await deleteStudentMutation.mutateAsync(deleteConfirm.id);
        toast.success('Aluno removido da sua lista');
        setDeleteConfirm(null);
        setDeleteInput('');
      } catch (error) {
        console.error('Error deleting student:', error);
        toast.error('Erro ao remover aluno');
      }
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormObjective('');
    setFormNotes('');
  };

  return (
    <MobileLayout role="trainer">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border/50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="bg-secondary">
                <span className="text-lg">👤</span>
              </AvatarFallback>
            </Avatar>
            <h1 className="text-xl font-display font-bold">Meus Alunos</h1>
          </div>
          <Button
            onClick={() => setIsNewStudentOpen(true)}
            size="icon"
            className="w-10 h-10 rounded-full bg-primary"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Buscar alunos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-fitness pl-12"
          />
        </div>

        {/* Student Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Alunos Ativos ({filteredStudents.length})
          </p>
        </div>

        {/* Student List */}
        <div className="space-y-3 pb-24">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
          ) : filteredStudents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Nenhum aluno encontrado.</p>
          ) : (
            filteredStudents.map((student) => (
              <div key={student.id} className="card-fitness">
                <div className="flex items-center gap-4">
                  {/* Avatar with status */}
                  <div className="relative">
                    <Avatar className="w-14 h-14">
                      <AvatarImage src={student.avatar} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                        {student.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-0.5 -right-0.5">
                      {getStatusIndicator(student.status)}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold">{student.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      Objetivo: {student.objective}
                    </p>
                    {student.nextSession && (
                      <p className="text-xs text-primary flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        Próxima sessão: {student.nextSession}
                      </p>
                    )}
                    {student.status === 'inactive' && (
                      <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                        <AlertCircle className="w-3 h-3" />
                        {student.lastWorkout}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => navigate('/trainer/messages')}
                      className="p-2 bg-primary text-primary-foreground rounded-lg"
                    >
                      <MessageSquare className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => navigate(`/trainer/students/${student.id}/workouts`)}
                      className="p-2 bg-primary text-primary-foreground rounded-lg"
                    >
                      <Dumbbell className="w-5 h-5" />
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="p-2 text-muted-foreground hover:bg-secondary rounded-lg">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => navigate(`/trainer/students/${student.id}/edit`)}>
                          Editar dados
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setDeleteConfirm(student)}
                          className="text-destructive"
                        >
                          Remover aluno
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* New Student Dialog */}
      <Dialog open={isNewStudentOpen} onOpenChange={setIsNewStudentOpen}>
        <DialogContent className="max-w-lg mx-4 rounded-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">Novo Aluno</DialogTitle>
            <DialogDescription>
              Cadastre um novo aluno e envie o convite por email.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Nome Completo <span className="text-destructive">*</span></Label>
              <Input
                placeholder="Nome do aluno"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="input-fitness"
              />
            </div>

            <div className="space-y-2">
              <Label>Email <span className="text-destructive">*</span></Label>
              <Input
                type="email"
                placeholder="email@exemplo.com"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className="input-fitness"
              />
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                ✉️ O aluno receberá um link para criar a senha.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Objetivo</Label>
              <Input
                placeholder="Ex: Hipertrofia, Emagrecimento..."
                value={formObjective}
                onChange={(e) => setFormObjective(e.target.value)}
                className="input-fitness"
              />
            </div>

            <div className="space-y-2">
              <Label>Observações Iniciais</Label>
              <Textarea
                placeholder="Outras informações relevantes"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="input-fitness min-h-[80px] resize-none"
              />
            </div>

            <Button
              onClick={handleCreateStudent}
              disabled={inviteStudentMutation.isPending}
              className="w-full btn-fitness h-14 text-base gap-2"
            >
              {inviteStudentMutation.isPending ? <Loader2 className="animate-spin" /> : <>Cadastrar e Convidar <Plus className="w-5 h-5" /></>}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => { setDeleteConfirm(null); setDeleteInput(''); }}>
        <DialogContent className="max-w-sm mx-4 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive">Remover Aluno</DialogTitle>
            <DialogDescription>
              Esta ação é irreversível. Para confirmar, digite o nome do aluno:
              <span className="font-semibold text-foreground block mt-2">
                {deleteConfirm?.name}
              </span>
            </DialogDescription>
          </DialogHeader>

          <Input
            placeholder="Digite o nome do aluno"
            value={deleteInput}
            onChange={(e) => setDeleteInput(e.target.value)}
            className="input-fitness"
          />

          <DialogFooter className="gap-3">
            <Button
              variant="outline"
              onClick={() => { setDeleteConfirm(null); setDeleteInput(''); }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteStudent}
              disabled={deleteInput !== deleteConfirm?.name}
              className="flex-1"
            >
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MobileLayout>
  );
}
