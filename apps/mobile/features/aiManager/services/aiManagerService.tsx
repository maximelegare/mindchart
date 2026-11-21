import type { ReactNode } from "react";
import { useAiLaunchInit } from "../hooks/useAiLaunchInit";

export const AiManagerService = ({ children }: { children: ReactNode }) => {
  useAiLaunchInit();
  return <>{children}</>;
};
