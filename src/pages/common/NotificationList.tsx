import { useState, useEffect } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Bell, Check, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';

interface Notification {
    id: string;
    title: string;
    message: string;
    type: string;
    read: boolean;
    created_at: string;
}

export default function NotificationList({ role }: { role: 'trainer' | 'student' }) {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
        const subscription = subscribeToNotifications();
        return () => {
            subscription.unsubscribe();
        };
    }, [user]);

    const fetchNotifications = async () => {
        try {
            if (!user) return;
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setNotifications(data || []);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const subscribeToNotifications = () => {
        return supabase
            .channel('public:notifications')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'notifications',
                    filter: `user_id=eq.${user?.id}`
                },
                (payload) => {
                    setNotifications(prev => [payload.new as Notification, ...prev]);
                }
            )
            .subscribe();
    };

    const markAsRead = async (id: string) => {
        try {
            const { error } = await supabase
                .from('notifications')
                .update({ read: true })
                .eq('id', id);

            if (error) throw error;

            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, read: true } : n)
            );
        } catch (error) {
            toast.error('Erro ao marcar como lida');
        }
    };

    const markAllAsRead = async () => {
        try {
            const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
            if (unreadIds.length === 0) return;

            const { error } = await supabase
                .from('notifications')
                .update({ read: true })
                .in('id', unreadIds);

            if (error) throw error;

            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            toast.success('Todas marcadas como lidas');
        } catch (error) {
            toast.error('Erro ao atualizar notificações');
        }
    }

    return (
        <MobileLayout role={role}>
            <PageHeader
                title="Notificações"
                backPath={`/${role}`}
                rightAction={
                    <button onClick={markAllAsRead} className="text-xs font-medium text-primary uppercase">
                        Ler tudo
                    </button>
                }
            />

            <div className="px-4 py-4 space-y-3 pb-20">
                {loading ? (
                    <p className="text-center text-muted-foreground py-8">Carregando...</p>
                ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Bell className="w-12 h-12 mb-4 opacity-20" />
                        <p>Nenhuma notificação</p>
                    </div>
                ) : (
                    notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`card-fitness p-4 relative ${!notification.read ? 'bg-primary/5 border-primary/20' : ''}`}
                            onClick={() => !notification.read && markAsRead(notification.id)}
                        >
                            {!notification.read && (
                                <span className="absolute top-4 right-4 w-2 h-2 bg-primary rounded-full" />
                            )}
                            <div className="flex gap-3">
                                <div className={`mt-1 p-2 rounded-full ${!notification.read ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                                    <Bell className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <h3 className={`text-sm font-semibold ${!notification.read ? 'text-primary' : 'text-foreground'}`}>
                                        {notification.title}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {notification.message}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: ptBR })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </MobileLayout>
    );
}
