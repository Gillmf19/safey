// I use this wrapper on every tab/screen so the background has a subtle gradient
// instead of a flat color. It sits behind the ScrollView content.

import { StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function GradientScreen({ children, style }: Props) {
  const C = useTheme();

  return (
    <LinearGradient
      colors={[C.bg, C.surface, C.bg]}
      locations={[0, 0.45, 1]}
      style={[styles.fill, style]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
