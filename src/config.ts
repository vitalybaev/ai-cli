import type { Config } from "./types";

export const config: Config = {
  // OpenAI-compatible API endpoint
  apiUrl: "https://openrouter.ai/api/v1/chat/completions",

  // Model to use for command generation
  model: "openai/gpt-5-nano",

  // Maximum number of commands to generate
  maxCommands: 5,

  // Disable reasoning for models that support it (e.g., o1 models)
  // Set to true to use 'low' reasoning_effort, false for default behavior
  disableReasoning: true,
};

export const KEYCHAIN_SERVICE = "ai-cli-openai-key";
export const KEYCHAIN_ACCOUNT = "ai-cli";
