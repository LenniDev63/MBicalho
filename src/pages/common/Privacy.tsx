import { useState } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

interface PrivacyProps {
    role: 'trainer' | 'student';
}

export default function Privacy({ role }: PrivacyProps) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleUpdatePassword = async () => {
        if (newPassword.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('As senhas não coincidem');
            return;
        }

        setLoading(true);
        try {
            const { error } = await supabase.auth.updateUser({
                password: newPassword
            });

            if (error) throw error;

            toast.success('Senha atualizada com sucesso!');
            setNewPassword('');
            setConfirmPassword('');
        } catch (error: any) {
            console.error('Error updating password:', error);
            toast.error('Erro ao atualizar senha');
        } finally {
            setLoading(false);
        }
    };

    return (
        <MobileLayout role={role}>
            <PageHeader title="Privacidade e Segurança" backPath={`/${role}/profile`} />

            <div className="px-4 py-6 space-y-6">
                <div className="card-fitness space-y-4">
                    <h2 className="text-lg font-semibold font-display">Alterar Senha</h2>
                    <p className="text-sm text-muted-foreground">
                        Escolha uma senha forte para manter sua conta segura.
                    </p>

                    <div className="space-y-4 pt-2">
                        <div className="space-y-2">
                            <Label>Nova Senha</Label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="******"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="input-fitness pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Confirmar Nova Senha</Label>
                            <Input
                                type="password" // Keep confirmation hidden usually, or toggle both
                                placeholder="******"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="input-fitness"
                            />
                        </div>

                        <Button
                            onClick={handleUpdatePassword}
                            disabled={loading || !newPassword}
                            className="w-full btn-fitness mt-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Atualizando...
                                </>
                            ) : (
                                'Atualizar Senha'
                            )}
                        </Button>
                    </div>
                </div>

                <div className="card-fitness">
                    <h2 className="text-lg font-semibold font-display mb-2">Excluir Conta</h2>
                    <p className="text-sm text-muted-foreground mb-4">
                        A exclusão da conta é permanente e não pode ser desfeita. Todos os seus dados serão apagados.
                    </p>
                    <Button variant="outline" className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground">
                        Excluir minha conta
                    </Button>
                </div>
            </div>
        </MobileLayout>
    );
}
