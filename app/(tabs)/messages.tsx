import { MessageCircle } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function MessagesScreen() {
  return (
    <PlaceholderScreen
      icon={MessageCircle}
      title="Messages"
      description="Your conversations will appear here."
    />
  );
}
