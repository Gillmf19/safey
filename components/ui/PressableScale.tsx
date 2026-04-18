// I created this small wrapper so every button in the app gets a consistent
// press-down scale + opacity effect without repeating animation boilerplate.

import { Pressable, type PressableProps, type ViewStyle, type StyleProp } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = PressableProps & {
  style?: StyleProp<ViewStyle>;
  scaleDown?: number;
};

export function PressableScale({ scaleDown = 0.97, style, children, ...rest }: Props) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: scale.value < 1 ? 0.88 : 1,
  }));

  return (
    <AnimatedPressable
      style={[animatedStyle, style]}
      onPressIn={() => { scale.value = withTiming(scaleDown, { duration: 120 }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: 180 }); }}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
}
