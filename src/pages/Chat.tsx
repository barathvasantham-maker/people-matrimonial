import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import ChatList from '@/components/chat/ChatList';
import ChatWindow from '@/components/chat/ChatWindow';

interface Chat {
  id: string;
  user_a: string;
  user_b: string;
  last_message_at: string;
  is_active: boolean;
  last_message?: string;
  unread_count?: number;
  other_user: {
    id: string;
    email: string;
    profile?: {
      id: string;
      photos: string[];
      date_of_birth?: string;
      city?: string;
      state?: string;
      country?: string;
    };
  };
}

const Chat = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [chats, setChats] = useState<Chat[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(
    searchParams.get('chat')
  );

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth/signin');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchChats();
      subscribeToChats();
    }
  }, [user]);

  const fetchChats = async () => {
    if (!user) return;

    try {
      setLoadingChats(true);
      
      // Fetch chats where user is either user_a or user_b
      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      // Get other user details for each chat
      const chatsWithUsers = await Promise.all(
        (data || []).map(async (chat) => {
          const otherUserId = chat.user_a === user.id ? chat.user_b : chat.user_a;
          
          // Get other user's info
          const { data: userData } = await supabase
            .from('users')
            .select('id, email')
            .eq('id', otherUserId)
            .single();

          // Get other user's profile
          const { data: profileData } = await supabase
            .from('profiles')
            .select('id, photos, date_of_birth, city, state, country')
            .eq('owner_user_id', otherUserId)
            .maybeSingle();

          // Get last message for this chat
          const { data: lastMsg } = await supabase
            .from('chat_messages')
            .select('message_text, sender_id')
            .eq('chat_id', chat.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          // Get unread count
          const { count: unreadCount } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('chat_id', chat.id)
            .eq('is_read', false)
            .neq('sender_id', user.id);

          return {
            ...chat,
            last_message: lastMsg?.message_text || undefined,
            unread_count: unreadCount || 0,
            other_user: {
              id: otherUserId,
              email: userData?.email || 'Unknown',
              profile: profileData || undefined,
            },
          };
        })
      );

      setChats(chatsWithUsers);
    } catch (error) {
      console.error('Error fetching chats:', error);
      toast.error('Failed to load chats');
    } finally {
      setLoadingChats(false);
    }
  };

  const subscribeToChats = () => {
    if (!user) return;

    const channel = supabase
      .channel('chats-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats',
          filter: `user_a=eq.${user.id}`,
        },
        () => fetchChats()
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chats',
          filter: `user_b=eq.${user.id}`,
        },
        () => fetchChats()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId);
    setSearchParams({ chat: chatId });
  };

  const handleBack = () => {
    setSelectedChatId(null);
    setSearchParams({});
  };

  const selectedChat = chats.find((c) => c.id === selectedChatId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold">Messages</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-0 h-[calc(100vh-73px)]">
        <div className="flex h-full">
          {/* Chat List Sidebar */}
          <div className={`${selectedChatId ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r bg-card flex-col`}>
            <ChatList
              chats={chats}
              selectedChatId={selectedChatId}
              onChatSelect={handleChatSelect}
              loading={loadingChats}
            />
          </div>

          {/* Chat Window */}
          <div className={`${selectedChatId ? 'flex' : 'hidden md:flex'} flex-1 flex-col`}>
            {selectedChat ? (
              <ChatWindow
                chat={selectedChat}
                onBack={handleBack}
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
                  <p>Select a chat to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;