import { CircleUser } from 'lucide-react-native';

import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function ProfileScreen() {
  return (
    <PlaceholderScreen
      title="Profile"
      description="Your profile and posts will show up here."
      icon={CircleUser}
    />
  );
}
