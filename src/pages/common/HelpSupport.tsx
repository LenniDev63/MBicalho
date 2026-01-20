import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Search,
    Smartphone,
    Dumbbell,
    Users,
    CreditCard,
    ChevronRight,
    Youtube,
    AlertTriangle,
    MessageCircle,
    FileText,
    Info,
    ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HelpSupportProps {
    role: 'trainer' | 'student';
}

export default function HelpSupport({ role }: HelpSupportProps) {
    const navigate = useNavigate();

    const categories = [
        { icon: Smartphone, label: 'Uso do App', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { icon: Dumbbell, label: 'Treinos', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
        { icon: Users, label: 'Alunos', color: 'text-emerald-500', bg: 'bg-emerald-500/10' }, // Or User depending on role logic? Keeping generic from image
        { icon: CreditCard, label: 'Planos', color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    ];

    const faqs = [
        'Como cadastrar um aluno?',
        'Como editar um treino?',
        'Esqueci minha senha, o que fazer?',
    ];

    return (
        <MobileLayout role={role}>
            <PageHeader title="Ajuda e Suporte" backPath={`/${role}/profile`} />

            <ScrollArea className="h-[calc(100vh-80px)]">
                <div className="px-4 py-6 space-y-8 pb-20">

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <Input
                            placeholder="Buscar na Central de Ajuda"
                            className="pl-11 h-12 rounded-2xl bg-secondary/50 border-0"
                        />
                    </div>

                    {/* Categories */}
                    <div className="space-y-3">
                        <h2 className="font-bold text-lg">Categorias</h2>
                        <div className="grid grid-cols-2 gap-3">
                            {categories.map((cat, index) => (
                                <button
                                    key={index}
                                    className="card-fitness p-4 flex flex-col items-start gap-3 hover:bg-secondary/50 transition-colors"
                                >
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${cat.bg} ${cat.color}`}>
                                        <cat.icon className="w-5 h-5" />
                                    </div>
                                    <span className="font-semibold text-sm">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* FAQ */}
                    <div className="space-y-3">
                        <h2 className="font-bold text-lg">Perguntas Frequentes</h2>
                        <div className="card-fitness p-0 divide-y divide-border">
                            {faqs.map((faq, index) => (
                                <button key={index} className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 text-left">
                                    <span className="text-sm font-medium text-foreground/80">{faq}</span>
                                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                        {/* Tutoriais */}
                        <button className="w-full card-fitness p-4 flex items-center justify-between hover:bg-emerald-500/5 bg-emerald-500/5 border-emerald-500/20 group">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
                                    <Youtube className="w-4 h-4" />
                                    {/* Or Play icon, user image had generic video icon */}
                                </div>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">Tutoriais</span>
                            </div>
                            <ExternalLink className="w-4 h-4 text-emerald-500" />
                        </button>

                        {/* Relatar Problema */}
                        <button className="w-full card-fitness p-4 flex items-center justify-between hover:bg-secondary/50">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center text-orange-500">
                                    <AlertTriangle className="w-4 h-4" />
                                </div>
                                <span className="font-semibold">Relatar um Problema</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </button>

                        {/* Falar com Suporte (Green Button) */}
                        <Button className="w-full h-14 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white gap-2 text-base font-semibold shadow-emerald-500/20 shadow-lg">
                            <MessageCircle className="w-5 h-5" />
                            Falar com o Suporte
                        </Button>
                    </div>

                    {/* Footer Links */}
                    <div className="space-y-1 pt-2">
                        <button
                            onClick={() => navigate(`/${role}/profile/terms`)}
                            className="w-full flex items-center gap-3 p-3 text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <FileText className="w-5 h-5" />
                            <span className="text-sm font-medium">Termos e Privacidade</span>
                        </button>
                        <button className="w-full flex items-center gap-3 p-3 text-muted-foreground hover:text-foreground transition-colors">
                            <Info className="w-5 h-5" />
                            <span className="text-sm font-medium">Sobre o App</span>
                        </button>
                    </div>

                    {/* Version Info */}
                    <div className="flex flex-col items-center gap-4 pt-4 pb-8">
                        <p className="text-xs text-muted-foreground">Versão 2.4.0 (Build 452)</p>
                        <Button variant="outline" className="rounded-full px-6 h-9 text-xs border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-colors">
                            Avaliar app
                        </Button>
                    </div>

                </div>
            </ScrollArea>
        </MobileLayout>
    );
}
