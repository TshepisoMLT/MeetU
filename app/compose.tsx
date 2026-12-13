import { SquarePen } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function ComposeScreen() {
  return (
    <PlaceholderScreen
      title="Compose"
      description="Write and send a new message or post."
      icon={SquarePen}
    />
  );
}
