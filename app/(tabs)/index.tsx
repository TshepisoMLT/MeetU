import { House } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { PlaceholderScreen } from '@/components/ui/placeholder-screen';

export default function HomeScreen() {
  return (
    <View style={styles.screen}>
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

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
