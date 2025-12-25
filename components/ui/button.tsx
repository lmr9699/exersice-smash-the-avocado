import { forwardRef } from "react";
import {
    Pressable,
    PressableProps,
    StyleSheet,
    Text,
    TextStyle,
    ViewStyle,
} from "react-native";

type ButtonVariant = "default" | "destructive" | "outline" | "secondary" | "ghost";
type ButtonSize = "default" | "sm" | "lg" | "icon";

interface ButtonProps extends PressableProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  textStyle?: TextStyle;
}

const variantStyles: Record<ButtonVariant, ViewStyle> = {
  default: {
    backgroundColor: "#4CAF50",
  },
  destructive: {
    backgroundColor: "#EF4444",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  secondary: {
    backgroundColor: "#6B7280",
  },
  ghost: {
    backgroundColor: "transparent",
  },
};

const variantTextStyles: Record<ButtonVariant, TextStyle> = {
  default: {
    color: "#FFFFFF",
  },
  destructive: {
    color: "#FFFFFF",
  },
  outline: {
    color: "#1F2937",
  },
  secondary: {
    color: "#FFFFFF",
  },
  ghost: {
    color: "#1F2937",
  },
};

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  default: {
    height: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  sm: {
    height: 32,
    paddingHorizontal: 12,
  },
  lg: {
    height: 44,
    paddingHorizontal: 24,
  },
  icon: {
    height: 40,
    width: 40,
  },
};

const sizeTextStyles: Record<ButtonSize, TextStyle> = {
  default: {
    fontSize: 14,
  },
  sm: {
    fontSize: 12,
  },
  lg: {
    fontSize: 16,
  },
  icon: {
    fontSize: 14,
  },
};

export const Button = forwardRef<React.ComponentRef<typeof Pressable>, ButtonProps>(
  ({ variant = "default", size = "default", children, style, textStyle, disabled, ...props }, ref) => {
    return (
      <Pressable
        ref={ref}
        style={({ pressed }) => [
          styles.base,
          variantStyles[variant],
          sizeStyles[size],
          pressed && styles.pressed,
          disabled && styles.disabled,
          style as ViewStyle,
        ]}
        disabled={disabled}
        {...props}
      >
        {typeof children === "string" ? (
          <Text
            style={[
              styles.text,
              variantTextStyles[variant],
              sizeTextStyles[size],
              textStyle,
            ]}
          >
            {children}
          </Text>
        ) : (
          children
        )}
      </Pressable>
    );
  }
);

Button.displayName = "Button";

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    gap: 8,
  },
  text: {
    fontWeight: "500",
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.5,
  },
});
