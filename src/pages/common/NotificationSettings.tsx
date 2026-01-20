import { useState, useEffect } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface NotificationSettingsProps {
    role: 'trainer' | 'student';
}

const TRAINER_SETTINGS = [
    {
        category: "Essenciais",
        items: [
            { key: 'new_student', label: 'Novo aluno cadastrado', desc: 'Receba avisos quando novos alunos entrarem.' },
            { key: 'workout_started', label: 'Aluno iniciou um treino', desc: 'Saiba quando seus alunos começam a treinar.' },
            { key: 'workout_completed', label: 'Treino concluído', desc: 'Seja notificado ao final de cada treino.' },
            { key: 'student_inactive', label: 'Aluno inativo', desc: 'Alertas sobre alunos sem treinar há 7 dias.' },
        ]
    },
    {
        category: "Importantes",
        items: [
            { key: 'workout_adjustment', label: 'Aluno alterou peso/reps', desc: 'Acompanhe ajustes de carga feitos pelos alunos.' },
            { key: 'comment', label: 'Comentário ou dúvida', desc: 'Feedback direto dos alunos nos treinos.' },
            { key: 'error', label: 'Falha de envio', desc: 'Problemas técnicos no salvamento de treinos.' },
        ]
    }
];

const STUDENT_SETTINGS = [
    {
        category: "Essenciais",
        items: [
            { key: 'new_workout', label: 'Novo treino disponível', desc: 'Saiba assim que seu treinador liberar um treino.' },
            { key: 'workout_reminder', label: 'Lembrete de treino', desc: 'Não esqueça da sua rotina diária.' },
            { key: 'workout_updated', label: 'Treino atualizado', desc: 'Mudanças feitas pelo seu treinador.' },
            { key: 'workout_feedback', label: 'Treino concluído', desc: 'Confirmação e feedback ao finalizar.' },
        ]
    },
    {
        category: "Importantes",
        items: [
            { key: 'milestone', label: 'Meta atingida', desc: 'Comemore suas conquistas mensais.' },
            { key: 'new_exercise', label: 'Novo exercício com vídeo', desc: 'Novidades na sua biblioteca de exercícios.' },
            { key: 'streak', label: 'Sequência de treinos', desc: 'Mantenha o foco com alertas de ofensiva.' },
        ]
    }
];

export default function NotificationSettings({ role }: NotificationSettingsProps) {
    const { user } = useAuth();
    const [settings, setSettings] = useState<Record<string, boolean>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const config = role === 'trainer' ? TRAINER_SETTINGS : STUDENT_SETTINGS;

    useEffect(() => {
        fetchSettings();
    }, [user]);

    const fetchSettings = async () => {
        try {
            if (!user?.id) return;

            const { data, error } = await supabase
                .from('profiles')
                .select('notification_settings')
                .eq('id', user.id)
                .single();

            if (error) throw error;

            // If null, default to all true or empty object (all enabled by default logic?)
            // Let's assume if key is missing, it's ENABLED by default for better UX
            setSettings(data.notification_settings || {});
        } catch (error) {
            console.error('Error fetching settings:', error);
            toast.error('Erro ao carregar configurações');
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = (key: string, checked: boolean) => {
        setSettings(prev => ({
            ...prev,
            [key]: checked
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({ notification_settings: settings })
                .eq('id', user?.id);

            if (error) throw error;
            toast.success('Preferências salvas com sucesso!');
        } catch (error) {
            console.error('Error saving settings:', error);
            toast.error('Erro ao salvar preferências');
        } finally {
            setSaving(false);
        }
    };

    // Helper to check if enabled (default true if undefined)
    const isEnabled = (key: string) => {
        return settings[key] !== false;
    };

    return (
        <MobileLayout role={role}>
            <PageHeader title="Notificações" backPath={`/${role}/profile`} />

            <div className="px-4 py-6 space-y-8 pb-20">
                {loading ? (
                    <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
                ) : (
                    <>
                        {config.map((section, idx) => (
                            <div key={idx} className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${section.category === 'Essenciais' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                                    <h3 className="font-bold text-lg">{section.category}</h3>
                                </div>

                                <div className="card-fitness space-y-6">
                                    {section.items.map((item) => (
                                        <div key={item.key} className="flex items-start justify-between gap-4">
                                            <div className="space-y-0.5">
                                                <Label htmlFor={item.key} className="text-base font-medium">
                                                    {item.label}
                                                </Label>
                                                <p className="text-sm text-muted-foreground">
                                                    {item.desc}
                                                </p>
                                            </div>
                                            <Switch
                                                id={item.key}
                                                checked={isEnabled(item.key)}
                                                onCheckedChange={(checked) => handleToggle(item.key, checked)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="w-full btn-fitness h-14 text-base fixed bottom-4 left-4 right-4 w-[calc(100%-32px)] shadow-xl z-50"
                        >
                            {saving ? <Loader2 className="animate-spin mr-2" /> : 'Salvar Preferências'}
                        </Button>
                        <div className="h-16" /> {/* Spacer for fixed button */}
                    </>
                )}
            </div>
        </MobileLayout>
    );
}
