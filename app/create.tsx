import { CirclePlus } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function CreateScreen() {
  return (
    <PlaceholderScreen
      title="Create"
      description="Start a new post or story from here."
      icon={CirclePlus}
    />
  );
}
