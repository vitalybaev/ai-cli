import type { AIResponse, Command } from "./types";
import { config } from "./config";

const SYSTEM_PROMPT = `You are a CLI command generator for macOS systems.
The user will describe what they want to do, and you will generate appropriate shell commands.

IMPORTANT RULES:
1. Generate commands for macOS/Unix systems
2. Use safe, commonly available commands
3. For dangerous operations (delete, overwrite, format), mark as dangerous
4. Use placeholders in format <placeholder-name> when user input is needed
5. Provide clear explanations for each command
6. Consider the current directory context
7. Prioritize commonly used tools (find, grep, awk, sed, etc.)

PLACEHOLDER FORMAT:
- Use <file-path> for file or directory paths
- Use <search-term> for search queries
- Use <name> for generic names
- Always use lowercase with hyphens

EXAMPLES:
User: "list all javascript files"
Command: find . -name "*.js" -type f
Placeholders: none

User: "search for text in files"
Command: grep -r "<search-term>" .
Placeholders: [{"name": "search-term", "description": "The text to search for"}]

User: "compress folder"
Command: tar -czf <folder-name>.tar.gz <folder-name>
Placeholders: [{"name": "folder-name", "description": "Name of the folder to compress"}]

Platform: ${process.platform}
Architecture: ${process.arch}
Current Directory: ${process.cwd()}
Shell: ${process.env.SHELL || "zsh"}`;

interface OpenAIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface OpenAIRequest {
  model: string;
  messages: OpenAIMessage[];
  response_format?: {
    type: "json_schema";
    json_schema: {
      name: string;
      strict: boolean;
      schema: object;
    };
  };
  temperature?: number;
}

const responseSchema = {
  type: "object",
  properties: {
    commands: {
      type: "array",
      items: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The shell command to execute",
          },
          explanation: {
            type: "string",
            description: "Brief explanation of what the command does",
          },
          dangerous: {
            type: "boolean",
            description: "Whether this command could modify or delete data",
          },
          placeholders: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: {
                  type: "string",
                  description: 'Placeholder name (e.g., "file-path")',
                },
                description: {
                  type: "string",
                  description: "Description of what value is needed",
                },
              },
              required: ["name", "description"],
              additionalProperties: false,
            },
            description: "Array of placeholders that need user input",
          },
        },
        required: ["command", "explanation", "dangerous"],
        additionalProperties: false,
      },
    },
  },
  required: ["commands"],
  additionalProperties: false,
};

/**
 * Generate CLI commands from a natural language prompt
 */
export async function generateCommands(
  prompt: string,
  apiKey: string,
  verbose: boolean = false,
  disableReasoning: boolean = false,
): Promise<Command[]> {
  const requestBody: OpenAIRequest = {
    model: config.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "command_generation",
        strict: false,
        schema: responseSchema,
      },
    },
    temperature: 0.7,
    ...(disableReasoning && { reasoning_effort: "low" }),
  } as any;

  if (verbose) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📤 REQUEST TO AI API");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n🔗 Endpoint:", config.apiUrl);
    console.log("🤖 Model:", config.model);
    console.log(
      "⚡ Reasoning:",
      disableReasoning ? "Disabled (low effort)" : "Default",
    );
    console.log("\n💬 System Prompt:");
    console.log(SYSTEM_PROMPT);
    console.log("\n💬 User Prompt:");
    console.log(prompt);
    console.log("\n📋 Full Request Body:");
    console.log(JSON.stringify(requestBody, null, 2));
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  }

  const startTime = performance.now();

  try {
    const response = await fetch(config.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    const endTime = performance.now();
    const elapsedMs = endTime - startTime;

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed (${response.status}): ${errorText}`);
    }

    const data = (await response.json()) as any;

    if (verbose) {
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📥 RESPONSE FROM AI API");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log(
        `\n⏱️  Response Time: ${elapsedMs.toFixed(0)}ms (${(elapsedMs / 1000).toFixed(2)}s)`,
      );

      // Display token usage if available
      if (data.usage) {
        console.log("\n📊 Token Usage:");
        if (data.usage.prompt_tokens) {
          console.log(`   Prompt: ${data.usage.prompt_tokens} tokens`);
        }
        if (data.usage.completion_tokens) {
          console.log(`   Completion: ${data.usage.completion_tokens} tokens`);
        }
        if (data.usage.total_tokens) {
          console.log(`   Total: ${data.usage.total_tokens} tokens`);
        }
      }

      console.log("\n📊 Full Response:");
      console.log(JSON.stringify(data, null, 2));
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    }

    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error("Unexpected API response format");
    }

    const content = data.choices[0].message.content;
    const result: AIResponse = JSON.parse(content);

    if (!result.commands || !Array.isArray(result.commands)) {
      throw new Error("Invalid response: commands array not found");
    }

    // Limit to configured max commands
    return result.commands.slice(0, config.maxCommands);
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to generate commands: ${error.message}`);
    }
    throw new Error("Failed to generate commands: Unknown error");
  }
}
