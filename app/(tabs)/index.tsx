import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>🍽️</Text>
        <Text style={styles.title}>NutriMind</Text>
        <Text style={styles.subtitle}>Your Personal AI Kitchen Assistant</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardEmoji}>🧑‍🍳</Text>
        <Text style={styles.cardTitle}>Recipe Generator</Text>
        <Text style={styles.cardText}>Get recipes based on what you have at home</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardEmoji}>📦</Text>
        <Text style={styles.cardTitle}>Pantry Tracker</Text>
        <Text style={styles.cardText}>Track your ingredients and get low stock alerts</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardEmoji}>🛒</Text>
        <Text style={styles.cardTitle}>Smart Grocery Planner</Text>
        <Text style={styles.cardText}>Plan your groceries within your budget</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardEmoji}>💪</Text>
        <Text style={styles.cardTitle}>Health Profile</Text>
        <Text style={styles.cardText}>Personalized meals based on your health goals</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardEmoji}>📊</Text>
        <Text style={styles.cardTitle}>Nutrition Dashboard</Text>
        <Text style={styles.cardText}>Track your calories, protein, carbs and fats</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0faf4',
  },
  header: {
    backgroundColor: '#2E8B57',
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: '#c8f0d8',
    marginTop: 6,
  },
  card: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  cardEmoji: {
    fontSize: 36,
    marginRight: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a5c38',
    marginBottom: 4,
  },
  cardText: {
    fontSize: 13,
    color: '#666666',
    flexShrink: 1,
  },
});


