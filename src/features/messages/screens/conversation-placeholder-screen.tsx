import { MessageSquareText } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function ConversationPlaceholderScreen() {
  return (
    <PlaceholderScreen
      title="Conversation"
      description="Your messages with this person will show up here."
      icon={MessageSquareText}
    />
  );
}
