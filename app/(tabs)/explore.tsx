import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

export default function TabTwoScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.description}>
        The RubicX app is configured and ready. Use the Home tab to scramble, rotate, and solve the
        cube in 3D.
      </Text>
      <Image source={require('@/assets/images/react-logo.png')} style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05080f',
    paddingHorizontal: 20,
    paddingTop: 32,
    gap: 14,
  },
  title: {
    color: '#f2f6ff',
    fontSize: 28,
    fontWeight: '800',
  },
  description: {
    color: '#9fb0d8',
    fontSize: 15,
    lineHeight: 22,
  },
  image: {
    width: 96,
    height: 96,
    marginTop: 8,
  },
});
