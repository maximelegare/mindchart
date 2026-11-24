import { Stack } from "expo-router";

export default function AskAiLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{ title: "Ask AI", headerShown: false, header: () => null }}
      />
    </Stack>
  );
}
