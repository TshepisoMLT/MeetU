import { House } from 'lucide-react-native';
import { View } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function HomeScreen() {
  return (
    <View className="flex-1">
      <HomeHeader />
      <PlaceholderScreen
        edges={[]}
        icon={House}
        title="Home"
        description="Your MeetU feed will show up here."
      />
    </View>
  );
}
