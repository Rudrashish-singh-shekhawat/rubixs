import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>This is a modal</Text>
      <View style={styles.linkWrapper}>
        <Link href="/" dismissTo>
          <Text style={styles.linkText}>Go to home screen</Text>
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#05080f',
  },
  title: {
    color: '#f2f6ff',
    fontSize: 24,
    fontWeight: '700',
  },
  linkWrapper: {
    marginTop: 16,
    paddingVertical: 8,
  },
  linkText: {
    color: '#7bc0ff',
    fontSize: 16,
    fontWeight: '600',
  },
});
