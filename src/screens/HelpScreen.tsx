import React from 'react';
import type { ReactElement } from 'react';
import type { ViewStyle, TextStyle } from 'react-native';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { List, Button } from 'react-native-paper';
import theme from '../utils/theme';

interface HelpScreenProps {
  navigation: {
    navigate: (screen: string) => void;
  };
}

interface ListIconProps {
  color: string;
  style: {
    marginLeft: number;
    marginRight: number;
    marginVertical?: number;
  };
}

interface Styles {
  container: ViewStyle;
  content: ViewStyle;
  title: TextStyle;
  subtitle: TextStyle;
  section: ViewStyle;
  buttonContainer: ViewStyle;
  button: ViewStyle;
}

const HelpScreen = ({ navigation }: HelpScreenProps): ReactElement => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Help & Support</Text>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Quick Start Guide</Text>
          
          <List.Section>
            <List.Item
              title="1. Start a New Project"
              description="Click 'Start New Project' on the home screen"
              left={(props: ListIconProps) => <List.Icon {...props} icon="numeric-1-circle" />}
            />
            <List.Item
              title="2. Enter Room Measurements"
              description="Provide the width, length, and height of your room"
              left={(props: ListIconProps) => <List.Icon {...props} icon="numeric-2-circle" />}
            />
            <List.Item
              title="3. Configure Tiles"
              description="Enter tile dimensions and select layout pattern"
              left={(props: ListIconProps) => <List.Icon {...props} icon="numeric-3-circle" />}
            />
            <List.Item
              title="4. Review Layout"
              description="Preview the tile layout and make adjustments"
              left={(props: ListIconProps) => <List.Icon {...props} icon="numeric-4-circle" />}
            />
            <List.Item
              title="5. Get Materials List"
              description="View detailed material requirements"
              left={(props: ListIconProps) => <List.Icon {...props} icon="numeric-5-circle" />}
            />
          </List.Section>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Frequently Asked Questions</Text>
          
          <List.AccordionGroup>
            <List.Accordion
              title="How accurate are the calculations?"
              id="1"
            >
              <List.Item
                description="Our calculations include a 10% margin for waste and cuts. The actual amount needed may vary based on the complexity of your room and installation method."
              />
            </List.Accordion>

            <List.Accordion
              title="What tile patterns are supported?"
              id="2"
            >
              <List.Item
                description="We currently support grid (straight), brick (offset), and diagonal patterns. Each pattern may require different amounts of tiles due to cutting requirements."
              />
            </List.Accordion>

            <List.Accordion
              title="How is grout calculated?"
              id="3"
            >
              <List.Item
                description="Grout calculations are based on tile spacing, depth, and total length of grout lines. We assume a standard depth of 3mm for calculations."
              />
            </List.Accordion>

            <List.Accordion
              title="Can I save my projects?"
              id="4"
            >
              <List.Item
                description="Yes, all projects are automatically saved and can be accessed from the 'View Projects' section on the home screen."
              />
            </List.Accordion>
          </List.AccordionGroup>
        </View>

        <View style={styles.section}>
          <Text style={styles.subtitle}>Tips & Best Practices</Text>
          
          <List.Section>
            <List.Item
              title="Measure Accurately"
              description="Double-check all measurements before starting. Small errors can significantly impact material requirements."
              left={(props: ListIconProps) => <List.Icon {...props} icon="ruler" />}
            />
            <List.Item
              title="Consider Obstacles"
              description="Account for doors, windows, and fixtures when planning your layout."
              left={(props: ListIconProps) => <List.Icon {...props} icon="wall" />}
            />
            <List.Item
              title="Pattern Selection"
              description="Different patterns can affect the amount of cutting required and overall waste."
              left={(props: ListIconProps) => <List.Icon {...props} icon="grid" />}
            />
            <List.Item
              title="Material Storage"
              description="Order all materials at once and store them in the installation area for 24 hours before starting."
              left={(props: ListIconProps) => <List.Icon {...props} icon="package" />}
            />
          </List.Section>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Home')}
            style={styles.button}
          >
            Start New Project
          </Button>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create<Styles>({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xl,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  section: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    elevation: 2,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: theme.spacing.lg,
  },
  button: {
    width: '100%',
    maxWidth: 300,
  },
});

export default HelpScreen; 