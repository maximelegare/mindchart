import { type VariantProps, cva } from "class-variance-authority";
import { cssInterop } from "nativewind";
import * as React from "react";
import { Pressable, View, type TouchableOpacityProps } from "react-native";
import { PressableScale } from "pressto";
import { TextClassContext } from "@/components/ui/typography";
import { cn } from "@/lib/cn";

cssInterop(PressableScale, {
  className: {
    target: "style",
  },
});

const buttonVariants = cva(
  "group flex items-center justify-center overflow-hidden rounded-md web:ring-offset-background web:transition-colors web:focus-visible:outline-none web:focus-visible:ring-2 web:focus-visible:ring-ring web:focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-primary/80 border border-primary/80 web:hover:opacity-90 active:opacity-90",
        destructive:
          "bg-destructive border border-destructive-foreground/30 web:hover:opacity-90 active:opacity-90",
        outline:
          "border bg-input/20 border-[1px] border-input web:hover:bg-muted active:bg-muted",
        secondary: "bg-secondary web:hover:opacity-80 active:opacity-80",
        ghost: "web:hover:opacity-80 active:opacity-70",
        link: "web:underline-offset-4 web:hover:underline web:focus:underline ",
      },
      size: {
        xs: "p1",
        default: "h-10 px-4 py-2 native:h-12 native:px-5 native:py-3",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8 native:h-14",
        icon: "h-10 w-10",
      },
      cornerRadius: {
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        full: "rounded-[10000px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      cornerRadius: "full",
    },
  }
);

const buttonTextVariants = cva(
  "web:whitespace-nowrap text-sm native:text-base font-medium web:transition-colors",
  {
    variants: {
      variant: {
        default: "text-primary-foreground",
        destructive: "text-destructive-foreground",
        outline: "text-foreground",
        secondary:
          "text-secondary-foreground group-active:text-secondary-foreground",
        ghost: "text-foreground group-active:text-foreground",
        link: "text-primary group-active:underline",
      },
      size: {
        default: "",
        sm: "",
        lg: "native:text-lg",
        icon: "",
        xs: "",
      },
      cornerRadius: {
        sm: "",
        md: "",
        lg: "",
        full: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      cornerRadius: "full",
    },
  }
);

const CORNER_RADIUS_PX = {
  sm: 2,
  md: 6,
  lg: 8,
  full: 9999,
} as const;

type ButtonProps = TouchableOpacityProps &
  VariantProps<typeof buttonVariants> & {
    /** Use RN Pressable so taps work inside a native Modal without a nested GH root. */
    nativePress?: boolean;
  };

const ScalePressable = PressableScale as React.ComponentType<
  ButtonProps & {
    ref?: React.Ref<View>;
    shouldCancelWhenOutside?: boolean;
  }
>;

const Button = React.forwardRef<View, ButtonProps>(
  (
    {
      className,
      cornerRadius,
      variant,
      size,
      disabled,
      nativePress,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const radius = CORNER_RADIUS_PX[cornerRadius ?? "full"];
    const pressableClassName = cn(
      buttonVariants({ variant, size, cornerRadius, className }),
      disabled && "opacity-50 web:pointer-events-none",
      disabled && variant === "outline" && "bg-muted/50"
    );
    const pressableStyle = [
      style,
      {
        overflow: "hidden" as const,
        borderRadius: radius,
      },
    ];

    return (
      <TextClassContext.Provider
        value={cn(
          disabled && "web:pointer-events-none",
          buttonTextVariants({ variant, size, cornerRadius })
        )}
      >
        {nativePress ? (
          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            className={pressableClassName}
            {...props}
            ref={ref}
            style={pressableStyle}
          >
            {children}
          </Pressable>
        ) : (
          <ScalePressable
            accessibilityRole="button"
            disabled={disabled}
            shouldCancelWhenOutside={false}
            className={pressableClassName}
            {...props}
            ref={ref}
            style={pressableStyle}
          >
            {children}
          </ScalePressable>
        )}
      </TextClassContext.Provider>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
