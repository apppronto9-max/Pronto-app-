import { Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const iconMap = {
  'search': 'S',
  'list': 'L',
  'person': 'P',
  'briefcase': 'B',
  'settings': 'G',
  'construct': 'C',
  'sparkles': 'F',
  'flash': 'E',
  'water': 'H',
  'color-palette': 'T',
  'ellipsis-horizontal': '+',
  'arrow-back': '<',
  'checkmark-circle': 'V',
  'alert-circle': '!',
  'checkmark-done-circle': 'V',
  'close-circle': 'X',
  'time': 'T',
  'sync': 'S',
  'cart-outline': 'C',
  'briefcase-outline': 'B',
  'keypad': '#',
};

export const Icon = ({ name, size = 24, color = colors.text }) => {
  const letter = iconMap[name] || '?';
  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Text style={[styles.text, { fontSize: size * 0.6, color }]}>{letter}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '700',
  },
});
