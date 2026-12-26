import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  ReactElement,
  useRef,
  useCallback,
  useEffect,
} from "react";
import { View, StyleSheet, Animated, Dimensions, Keyboard } from "react-native";
import { Portal as GorhomPortal } from "@gorhom/portal";
import { useBottomSheetModalInternal } from "@gorhom/bottom-sheet";
import { Modal, Portal, useTheme } from "react-native-paper";
import { Typography } from "../typography";
import { Button } from "../button";
import {
  MODALS_CONTENT,
  type ModalButtonConfig,
  type ModalContent,
} from "./data/modals";
import {
  getTranslatedModalPreset,
  modalDefaultCancelLabel,
  modalDefaultConfirmLabel,
} from "./data/modalsLabels";
import { cn } from "@/lib/cn";

const SCREEN_HEIGHT = Dimensions.get("window").height;

type ModalOptions = {
  modalName?: ModalContent;
  title?: React.ReactNode;
  description?: React.ReactNode;
  onCancel?: () => void;
  cancelButton?: Partial<ModalButtonConfig>;
  confirmButton?: Partial<ModalButtonConfig>;
  onConfirm?: () => void | Promise<void>;
  dismissOnBackgroundPress?: boolean;
  customContent?: (() => ReactNode | ReactElement) | null;
  /**
   * When true, render above open bottom sheets via a native modal layer.
   * When false/omitted, use the paper Portal (can sit under bottom sheets).
   */
  aboveBottomSheet?: boolean;
};

type ModalContextType = {
  openModal: (options: ModalOptions) => void;
  closeModal: () => void;
  setModalContent: (options: Partial<ModalOptions>) => void;
};

const ModalContext = createContext<ModalContextType | null>(null);
const modalFunctionsRef = React.createRef<ModalContextType>();

const SLIDE_OFFSCREEN = SCREEN_HEIGHT / 2 + 200;

type ModalVisibility = "hidden" | "shown" | "closing";

export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const paperTheme = useTheme();
  const sheetModalInternal = useBottomSheetModalInternal(true);
  const portalHostName = sheetModalInternal?.hostName;
  const [visibility, setVisibility] = useState<ModalVisibility>("hidden");
  const [modalOptions, setModalOptions] = useState<ModalOptions>({});
  const [contentKey, setContentKey] = useState(0);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const isVisible = visibility !== "hidden";
  const isClosing = visibility === "closing";
  const paperModalTheme = {
    ...paperTheme,
    colors: {
      ...paperTheme.colors,
      backdrop: "transparent",
    },
  };

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const visibleRef = useRef(false);
  const closingRef = useRef(false);

  const openModal = useCallback(
    (options: ModalOptions) => {
      closingRef.current = false;
      slideAnim.stopAnimation();
      backdropOpacity.stopAnimation();
      slideAnim.setValue(SLIDE_OFFSCREEN);
      backdropOpacity.setValue(0);
      setContentKey((k) => k + 1);
      setModalOptions(options);
      visibleRef.current = true;
      setVisibility("shown");
    },
    [slideAnim, backdropOpacity]
  );

  const closeModal = useCallback(() => {
    if (!visibleRef.current || closingRef.current) return;
    closingRef.current = true;
    setVisibility("closing");
    slideAnim.stopAnimation();
    backdropOpacity.stopAnimation();
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: SLIDE_OFFSCREEN,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished || !closingRef.current) return;
      visibleRef.current = false;
      closingRef.current = false;
      setVisibility("hidden");
    });
  }, [slideAnim, backdropOpacity]);

  const setModalContent = useCallback((newOptions: Partial<ModalOptions>) => {
    setContentKey((k) => k + 1);
    setModalOptions((prev) => {
      const next = { ...prev, ...newOptions };
      if ("customContent" in newOptions && newOptions.customContent === null) {
        delete next.customContent;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (visibility !== "shown") return;
    slideAnim.setValue(SLIDE_OFFSCREEN);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        velocity: 15,
        bounciness: 8,
        speed: 10,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visibility, contentKey, slideAnim, backdropOpacity]);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) =>
      setKeyboardHeight(e.endCoordinates.height)
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardHeight(0)
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    modalFunctionsRef.current = { openModal, closeModal, setModalContent };
    return () => {
      modalFunctionsRef.current = null;
    };
  }, [openModal, closeModal, setModalContent]);

  const {
    title,
    modalName,
    description,
    customContent,
    onCancel,
    onConfirm,
    confirmButton: confirmButtonOption,
    cancelButton: cancelButtonOption,
    dismissOnBackgroundPress = true,
    aboveBottomSheet = false,
  } = modalOptions;

  const modalPreset = modalName
    ? (getTranslatedModalPreset(modalName) ?? MODALS_CONTENT[modalName])
    : undefined;
  const confirmButton: ModalButtonConfig = {
    text:
      confirmButtonOption?.text ??
      modalPreset?.confirmButton.text ??
      modalDefaultConfirmLabel(),
    variant:
      confirmButtonOption?.variant ??
      modalPreset?.confirmButton.variant ??
      "default",
  };
  const cancelButton: ModalButtonConfig = {
    text:
      cancelButtonOption?.text ??
      modalPreset?.cancelButton.text ??
      modalDefaultCancelLabel(),
    variant:
      cancelButtonOption?.variant ??
      modalPreset?.cancelButton.variant ??
      "destructive",
  };

  const hasTitle = title || modalPreset?.title;

  const handleBackgroundDismiss = () => {
    if (!dismissOnBackgroundPress) return;
    onCancel?.();
    closeModal();
  };

  const card = (
    <Animated.View
      style={{
        transform: [{ translateY: slideAnim }],
        maxHeight: SCREEN_HEIGHT - 80,
      }}
    >
      <View
        className={cn(
          "flex-col gap-4 bg-background p-3 rounded-3xl overflow-hidden",
          customContent && "min-h-0"
        )}
      >
        {hasTitle && (
          <View className="-mx-3 -mt-3 bg-border px-3 pt-3 pb-2.5">
            <Typography variant="h3" className="shrink">
              {title || modalPreset?.title}
            </Typography>
          </View>
        )}

        {customContent ? (
          <View key={contentKey}>{customContent()}</View>
        ) : (
          <View>
            <Typography variant="p">
              {description || modalPreset?.description}
            </Typography>
          </View>
        )}

        {!customContent && (
          <View className="mt-4 flex-row justify-end gap-2">
            <Button
              variant={cancelButton.variant}
              cornerRadius="full"
              nativePress
              onPress={() => {
                onCancel?.();
                closeModal();
              }}
            >
              <Typography>{cancelButton.text}</Typography>
            </Button>
            {onConfirm && (
              <Button
                variant={confirmButton.variant}
                cornerRadius="full"
                nativePress
                onPress={() => {
                  void onConfirm();
                }}
              >
                <Typography>{confirmButton.text}</Typography>
              </Button>
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );

  const backdrop = (
    <Animated.View
      pointerEvents={isVisible && !isClosing ? "auto" : "none"}
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: "rgba(0,0,0,0.6)", opacity: backdropOpacity },
      ]}
      onStartShouldSetResponder={() => dismissOnBackgroundPress}
      onResponderRelease={handleBackgroundDismiss}
    />
  );

  return (
    <ModalContext.Provider value={{ openModal, closeModal, setModalContent }}>
      {children}
      {isVisible && aboveBottomSheet && portalHostName ? (
        <GorhomPortal hostName={portalHostName}>
          <View
            pointerEvents="box-none"
            style={[
              StyleSheet.absoluteFill,
              {
                zIndex: 100000,
                elevation: 100000,
                backgroundColor: "transparent",
              },
            ]}
          >
            {backdrop}
            <View
              pointerEvents="box-none"
              style={[
                StyleSheet.absoluteFill,
                {
                  justifyContent: "center",
                  paddingHorizontal: 16,
                  paddingBottom: keyboardHeight,
                  backgroundColor: "transparent",
                },
              ]}
            >
              {card}
            </View>
          </View>
        </GorhomPortal>
      ) : null}
      {isVisible && !aboveBottomSheet ? (
        <Portal>
          {backdrop}
          <Modal
            visible
            theme={paperModalTheme}
            onDismiss={
              dismissOnBackgroundPress ? onCancel || closeModal : undefined
            }
            style={{ backgroundColor: "transparent" }}
            contentContainerStyle={{
              justifyContent: "center",
              paddingHorizontal: 16,
              paddingBottom: keyboardHeight,
            }}
          >
            {card}
          </Modal>
        </Portal>
      ) : null}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (context) return context;
  if (modalFunctionsRef.current) return modalFunctionsRef.current;
  throw new Error("useModal must be used inside ModalProvider");
};
