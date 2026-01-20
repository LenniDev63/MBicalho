import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dumbbell, Users, TrendingUp } from 'lucide-react';
import logo from '@/assets/logo.png';

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Logo */}
        <img src={logo} alt="Personal Trainer App" className="h-20 w-auto mb-8" />
        
        {/* Hero */}
        <h1 className="text-3xl md:text-4xl font-display font-bold text-center mb-4">
          Seu Treino na<br />Palma da Mão
        </h1>
        <p className="text-muted-foreground text-center max-w-sm mb-12">
          A plataforma completa para Personal Trainers e seus alunos alcançarem resultados extraordinários.
        </p>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-sm mb-12">
          <div className="text-center">
            <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-2">
              <Dumbbell className="w-7 h-7 text-accent-foreground" />
            </div>
            <p className="text-xs font-medium">Treinos</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-2">
              <Users className="w-7 h-7 text-accent-foreground" />
            </div>
            <p className="text-xs font-medium">Alunos</p>
          </div>
          <div className="text-center">
            <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-7 h-7 text-accent-foreground" />
            </div>
            <p className="text-xs font-medium">Progresso</p>
          </div>
        </div>

        {/* CTA */}
        <div className="w-full max-w-sm space-y-3">
          <Button 
            onClick={() => navigate('/auth')}
            className="w-full btn-fitness h-14 text-base"
          >
            Começar Agora
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Já tem uma conta?{' '}
            <button onClick={() => navigate('/auth')} className="text-primary font-semibold">
              Entrar
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
