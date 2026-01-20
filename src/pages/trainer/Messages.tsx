import { useState, useEffect } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Send, Plus, Smile, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useChat } from '@/hooks/useChat';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ConversationSummary {
  id: string;
  student: {
    id: string;
    name: string;
    avatar_url: string | null;
  };
  last_message?: string;
  last_message_at?: string;
  unread_count?: number;
}

export default function TrainerMessages() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Chat Hook (only active if conversation selected)
  const { messages, sendMessage, loading: chatLoading, scrollRef } = useChat(selectedConversationId || undefined);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      // Fetch conversations where I am the trainer
      // We need to join with profiles to get student details
      // Note: Supabase JS joins require relationships to be detected or specified.
      // If `student_id` references `auth.users` it might be tricky to join `profiles` directly if not FK'ed explicitly.
      // But typically we can join if FK exists. My schema references auth.users. 
      // Profiles usually shares ID with auth.users.
      // Let's try select with nested student:student_id(...) assuming setup allows or fetch manually.
      // Manual fetch is safer if relation isn't perfect for auto-join on profiles table via auth.users FK.
      // Actually, my conversations schema references auth.users. Profiles also refs auth.users.
      // Easiest: Fetch conversations, then fetch profiles for those student_ids.

      const { data: convs, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('trainer_id', user?.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      if (!convs) return;

      const studentIds = convs.map(c => c.student_id);

      if (studentIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, name, avatar_url')
          .in('id', studentIds);

        const profilesMap = new Map(profiles?.map(p => [p.id, p]));

        // Also fetch last message for each? Or we just display "Start chatting"
        // We can fetch last message content if we want locally or via a stored procedure/view.
        // For MVP, let's keep it simple or try to fetch one message per conv.

        const formatted = convs.map(c => {
          const profile = profilesMap.get(c.student_id);
          return {
            id: c.id,
            student: {
              id: c.student_id,
              name: profile?.name || 'Aluno',
              avatar_url: profile?.avatar_url || null
            },
            unread_count: 0 // TODO: implement unread count logic
          };
        });
        setConversations(formatted);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    await sendMessage(newMessage);
    setNewMessage('');
    // Optionally refetch conversations to update "last message" if we displayed it
  };

  const selectedConversation = conversations.find(c => c.id === selectedConversationId);

  if (selectedConversationId && selectedConversation) {
    return (
      <MobileLayout role="trainer" hideNav>
        {/* Chat Header */}
        <div className="sticky top-0 z-40 bg-background border-b border-border/50">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              onClick={() => setSelectedConversationId(null)}
              className="p-2 -ml-2 rounded-full hover:bg-secondary"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <Avatar className="w-10 h-10">
              <AvatarImage src={selectedConversation.student.avatar_url || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {selectedConversation.student.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-semibold">{selectedConversation.student.name}</h2>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto pb-24 min-h-[calc(100vh-140px)] bg-background">
          {chatLoading ? (
            <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%]`}>
                  <div className={`${msg.sender_id === user?.id ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-secondary text-secondary-foreground rounded-bl-none'} rounded-2xl px-4 py-3`}>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                  <p className={`text-[10px] text-muted-foreground mt-1 ${msg.sender_id === user?.id ? 'text-right' : 'text-left'}`}>
                    {format(new Date(msg.created_at), 'HH:mm', { locale: ptBR })}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={scrollRef} />
        </div>

        {/* Input */}
        <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 safe-bottom">
          <div className="flex items-center gap-3">
            <button className="p-2 text-muted-foreground hover:bg-secondary rounded-full">
              <Plus className="w-6 h-6" />
            </button>
            <div className="flex-1 relative">
              <Input
                placeholder="Digite uma mensagem..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="input-fitness pr-12"
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout role="trainer">
      <PageHeader title="Mensagens" />

      <div className="px-4 py-4 space-y-3">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>
        ) : conversations.length === 0 ? (
          <p className="text-center text-muted-foreground mt-8">Nenhuma conversa iniciada.</p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setSelectedConversationId(conv.id)}
              className="card-fitness flex items-center gap-4 cursor-pointer hover:bg-secondary/50 transition-colors"
            >
              <Avatar className="w-14 h-14">
                <AvatarImage src={conv.student.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                  {conv.student.name.charAt(0)}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold truncate">{conv.student.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground truncate mt-0.5">
                  Toque para ver a conversa
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </MobileLayout>
  );
}
