export const DECISION_MODELS = {
  JULIA_1_BF16: {
    name: "Julia-1 (BF16)",
    repo: "ggml-org/Julia-1-GGUF",
    filename: "Julia-1-BF16.gguf",
    mmproj: undefined,
    decision: true,
    size: "303MB",
    expectedBytes: 303_319_040,
  },
  LAYA_Q8_0: {
    name: "Laya (Q8_0)",
    repo: "ggml-org/Laya-GGUF",
    filename: "Laya-Q8_0.gguf",
    mmproj: undefined,
    decision: true,
    size: "449MB",
    expectedBytes: 449_397_728,
    recommended: true,
  },
} as const;
