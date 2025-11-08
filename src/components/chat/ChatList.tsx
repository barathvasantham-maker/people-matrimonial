import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';

interface Chat {
  id: string;
  last_message_at: string;
  other_user: {
    email: string;
    profile?: {
      photos: string[];
    };
  };
}

interface ChatListProps {
  chats: Chat[];
  selectedChatId: string | null;
  onChatSelect: (chatId: string) => void;
  loading: boolean;
}

const ChatList = ({ chats, selectedChatId, onChatSelect, loading }: ChatListProps) => {
  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 text-center text-muted-foreground">
        <p>No conversations yet. Start chatting with someone you've unlocked!</p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="p-2">
        {chats.map((chat) => {
          const photo = chat.other_user.profile?.photos?.[0];
          const name = chat.other_user.email.split('@')[0];
          const lastMessageTime = formatDistanceToNow(new Date(chat.last_message_at), {
            addSuffix: true,
          });

          return (
            <button
              key={chat.id}
              onClick={() => onChatSelect(chat.id)}
              className={`w-full p-3 rounded-lg flex items-center gap-3 hover:bg-muted transition-colors ${
                selectedChatId === chat.id ? 'bg-muted' : ''
              }`}
            >
              <Avatar className="h-12 w-12">
                <AvatarImage src={photo} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {name[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left overflow-hidden">
                <p className="font-medium truncate">{name}</p>
                <p className="text-sm text-muted-foreground">{lastMessageTime}</p>
              </div>
            </button>
          );
        })}
      </div>
    </ScrollArea>
  );
};

export default ChatList;