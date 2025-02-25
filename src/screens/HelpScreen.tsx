import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  Home: undefined;
  Help: undefined;
};

type HelpScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Help'>;
};

interface TutorialItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

const tutorials: TutorialItem[] = [
  {
    id: '1',
    title: 'Getting Started',
    description: 'Learn the basics of the Tile Cutting Guide app and how to create your first project.',
    icon: '🚀',
  },
  {
    id: '2',
    title: 'Measuring Your Room',
    description: 'How to accurately measure your room dimensions using the app.',
    icon: '📏',
  },
  {
    id: '3',
    title: 'Using the Camera',
    description: 'Tips for taking good photos and using reference objects for accurate measurements.',
    icon: '📷',
  },
  {
    id: '4',
    title: 'Irregular Room Shapes',
    description: 'How to measure and create layouts for non-rectangular rooms.',
    icon: '🔷',
  },
  {
    id: '5',
    title: 'Tile Configuration',
    description: 'Understanding tile patterns and how to configure them for your project.',
    icon: '🧩',
  },
  {
    id: '6',
    title: 'Reading Layout Results',
    description: 'How to interpret the layout preview and optimize your tile placement.',
    icon: '📊',
  },
];

const HelpScreen: React.FC<HelpScreenProps> = ({ navigation }) => {
  const renderTutorialItem = (item: TutorialItem) => {
    return (
      <TouchableOpacity 
        key={item.id}
        style={styles.tutorialItem}
        onPress={() => {
          // In a complete implementation, this would navigate to a specific tutorial screen
          // For now, we'll just show an alert
          alert(`Tutorial: ${item.title}\n\nThis feature is coming soon!`);
        }}
      >
        <View style={styles.tutorialIcon}>
          <Text style={styles.iconText}>{item.icon}</Text>
        </View>
        <View style={styles.tutorialContent}>
          <Text style={styles.tutorialTitle}>{item.title}</Text>
          <Text style={styles.tutorialDescription}>{item.description}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Help & Tutorials</Text>
        <Text style={styles.subtitle}>Learn how to use the Tile Cutting Guide app</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Start Guide</Text>
        <View style={styles.quickStartContainer}>
          <View style={styles.quickStartStep}>
            <View style={styles.stepCircle}>
              <Text style={styles.stepNumber}>1</Text>
            </View>
            <Text style={styles.stepText}>Create a new project</Text>
          </View>
          <View style={styles.quickStartStep}>
            <View style={styles.stepCircle}>
              <Text style={styles.stepNumber}>2</Text>
            </View>
            <Text style={styles.stepText}>Measure your room</Text>
          </View>
          <View style={styles.quickStartStep}>
            <View style={styles.stepCircle}>
              <Text style={styles.stepNumber}>3</Text>
            </View>
            <Text style={styles.stepText}>Configure tiles</Text>
          </View>
          <View style={styles.quickStartStep}>
            <View style={styles.stepCircle}>
              <Text style={styles.stepNumber}>4</Text>
            </View>
            <Text style={styles.stepText}>View layout preview</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Video Tutorials</Text>
        <View style={styles.videoContainer}>
          <View style={styles.videoPlaceholder}>
            <Text style={styles.videoPlaceholderText}>🎬</Text>
            <Text style={styles.videoPlaceholderSubtext}>Videos coming soon!</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tutorials</Text>
        {tutorials.map(renderTutorialItem)}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>FAQ</Text>
        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>How accurate are the measurements?</Text>
          <Text style={styles.faqAnswer}>
            When using reference objects correctly, measurements can be accurate to within 1-2%. For best results, use a known object like a standard door width.
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>Can I save multiple layouts for comparison?</Text>
          <Text style={styles.faqAnswer}>
            This feature is coming in a future update. Currently, you can create multiple projects with different configurations.
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.faqItem}>
          <Text style={styles.faqQuestion}>How do I export my layout?</Text>
          <Text style={styles.faqAnswer}>
            The export feature will be available in a future update, allowing you to save layouts as PDFs or share them.
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.supportButton}
        onPress={() => {
          // In a complete implementation, this would navigate to a support screen or open email
          alert('Support contact: support@tilecuttingguide.com');
        }}
      >
        <Text style={styles.supportButtonText}>Contact Support</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  quickStartContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickStartStep: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  stepNumber: {
    color: 'white',
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  videoContainer: {
    alignItems: 'center',
  },
  videoPlaceholder: {
    width: '100%',
    height: 180,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  videoPlaceholderText: {
    fontSize: 48,
  },
  videoPlaceholderSubtext: {
    marginTop: 8,
    fontSize: 16,
    color: '#666',
  },
  tutorialItem: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  tutorialIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 20,
  },
  tutorialContent: {
    flex: 1,
  },
  tutorialTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  tutorialDescription: {
    fontSize: 14,
    color: '#666',
  },
  faqItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  supportButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    alignItems: 'center',
  },
  supportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default HelpScreen; 