import { Mail } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function MessageRequestsScreen() {
  return (
    <PlaceholderScreen
      title="Message requests"
      description="Messages from people you do not follow will show up here."
      icon={Mail}
    />
  );
}
