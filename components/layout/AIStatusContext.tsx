"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type AIStatusContextValue = {
  isProcessing: boolean;
  setProcessing: (value: boolean) => void;
  pulseOnce: () => void;
};

const AIStatusContext = createContext<AIStatusContextValue | null>(null);

export function AIStatusProvider({ children }: { children: ReactNode }) {
  const [isProcessing, setIsProcessing] = useState(false);

  const setProcessing = useCallback((value: boolean) => {
    setIsProcessing(value);
  }, []);

  const pulseOnce = useCallback(() => {
    setIsProcessing(true);
    window.setTimeout(() => setIsProcessing(false), 1600);
  }, []);

  const value = useMemo(
    () => ({ isProcessing, setProcessing, pulseOnce }),
    [isProcessing, setProcessing, pulseOnce],
  );

  return <AIStatusContext.Provider value={value}>{children}</AIStatusContext.Provider>;
}

export function useAIStatus() {
  const ctx = useContext(AIStatusContext);
  if (!ctx) {
    throw new Error("useAIStatus must be used within AIStatusProvider");
  }
  return ctx;
}
