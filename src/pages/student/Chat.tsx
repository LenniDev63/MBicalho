import { useState, useEffect } from 'react';
import { MobileLayout } from '@/components/layout/MobileLayout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Send, Plus, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { useChat } from '@/hooks/useChat';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function StudentChat() {
  const { user } = useAuth();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [trainer, setTrainer] = useState<{ name: string, avatar_url: string | null } | null>(null);
  const [loading, setLoading] = useState(true);

  // Chat Hook
  const { messages, sendMessage, loading: chatLoading, scrollRef } = useChat(conversationId || undefined);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    if (user) {
      fetchConversation();
    }
  }, [user]);

  const fetchConversation = async () => {
    try {
      setLoading(true);
      // Find my conversation. Assuming student has only one "trainer" or just any active conversation.
      // Ideally we know who the trainer is.
      // For now, let's fetch any conversation where I am the student.

      const { data: convs, error } = await supabase
        .from('conversations')
        .select('*')
        .eq('student_id', user?.id)
        .limit(1);

      if (error) throw error;

      if (convs && convs.length > 0) {
        const conv = convs[0];
        setConversationId(conv.id);

        // Fetch trainer info
        const { data: profile } = await supabase
          .from('profiles')
          .select('name, avatar_url')
          .eq('id', conv.trainer_id)
          .single();

        if (profile) {
          setTrainer(profile);
        }
      } else {
        // No conversation found. Should probably wait for trainer to create one or allow creation?
        // Let's assume trainer must create it for now (business rule: student is invited).
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    await sendMessage(newMessage);
    setNewMessage('');
  };

  // If no conversation yet
  if (!loading && !conversationId) {
    return (
      <MobileLayout role="student" hideNav>
        <div className="flex flex-col items-center justify-center h-screen px-4 text-center">
          <h2 className="text-xl font-bold mb-2">Sem conversas ainda</h2>
          <p className="text-muted-foreground">Seu treinador ainda não iniciou um chat com você.</p>
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout role="student" hideNav>
      {/* Chat Header */}
      <div className="sticky top-0 z-40 bg-background border-b border-border/50">
        <div className="flex items-center gap-3 px-4 py-3">
          <Avatar className="w-10 h-10">
            <AvatarImage src={trainer?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">
              {trainer?.name?.charAt(0) || 'C'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="font-semibold">{trainer?.name || 'Seu Treinador'}</h2>
            <p className="text-xs text-primary">ONLINE AGORA</p>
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
