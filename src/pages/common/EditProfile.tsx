import { useState, useEffect } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea'; // Assuming we might want a bio/objective
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface EditProfileProps {
    role: 'trainer' | 'student';
}

export default function EditProfile({ role }: EditProfileProps) {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState(''); // Read-only usually
    const [objective, setObjective] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
            // Fetch more details if needed, e.g. objective from profiles table if not in context
            fetchProfileData();
        }
    }, [user]);

    const fetchProfileData = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('objective')
                .eq('id', user?.id)
                .single();

            if (data) {
                setObjective(data.objective || '');
            }
        } catch (error) {
            console.error("Error fetching profile extra details", error);
        } finally {
            setInitialLoading(false);
        }
    };

    const handleSave = async () => {
        if (!name.trim()) {
            toast.error('O nome é obrigatório');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    name,
                    objective
                })
                .eq('id', user?.id);

            if (error) throw error;

            toast.success('Perfil atualizado com sucesso!');
            // Ideally, specific context update logic or revalidation would happen here
            // But page reload or subsequent navigation usually refreshes context if it fetches on mount
        } catch (error: any) {
            console.error('Error updating profile:', error);
            toast.error('Erro ao atualizar perfil');
        } finally {
            setLoading(false);
        }
    };

    return (
        <MobileLayout role={role}>
            <PageHeader title="Editar Perfil" backPath={`/${role}/profile`} />

            <div className="px-4 py-6 space-y-6">
                <div className="card-fitness space-y-4">
                    <div className="space-y-2">
                        <Label>Nome Completo</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Seu nome"
                            className="input-fitness"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Email</Label>
                        <Input
                            value={email}
                            disabled
                            className="input-fitness bg-secondary/50 text-muted-foreground"
                        />
                        <p className="text-xs text-muted-foreground">O email não pode ser alterado.</p>
                    </div>

                    <div className="space-y-2">
                        <Label>Objetivo / Bio</Label>
                        <Textarea
                            value={objective}
                            onChange={(e) => setObjective(e.target.value)}
                            placeholder="Qual seu objetivo principal? (Ex: Hipertrofia, Emagrecimento...)"
                            className="input-fitness min-h-[100px]"
                        />
                    </div>

                    <Button
                        onClick={handleSave}
                        disabled={loading || initialLoading}
                        className="w-full btn-fitness mt-4"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Salvando...
                            </>
                        ) : (
                            'Salvar Alterações'
                        )}
                    </Button>
                </div>
            </div>
        </MobileLayout>
    );
}
