#!/usr/bin/env bun

import { Command } from "commander";
import * as p from "@clack/prompts";
import { storeApiKey, getApiKey, hasApiKey } from "./src/keychain";
import { generateCommands } from "./src/ai-client";
import { selectAndFillCommand, withSpinner } from "./src/tui";
import { outputCommand } from "./src/output";
import { config } from "./src/config";

const program = new Command();

program
  .name("ai-cli")
  .description("AI-powered CLI command suggester")
  .version("1.0.0");

// Init command - setup API key
program
  .command("init")
  .description("Initialize AI CLI with your API key")
  .action(async () => {
    p.intro("🤖 AI CLI Setup");

    const apiKey = await p.password({
      message: "Enter your OpenAI API key:",
      validate: (value) => {
        if (!value || value.length === 0) {
          return "API key is required";
        }
        if (value.length < 20) {
          return "API key seems too short";
        }
      },
    });

    if (p.isCancel(apiKey)) {
      p.cancel("Setup cancelled.");
      process.exit(0);
    }

    try {
      await storeApiKey(apiKey as string);
      p.outro("✅ API key stored securely in macOS Keychain!");
    } catch (error) {
      p.log.error(
        error instanceof Error ? error.message : "Failed to store API key",
      );
      process.exit(1);
    }
  });

// Config command - show current configuration
program
  .command("config")
  .description("Show current configuration")
  .action(async () => {
    p.intro("⚙️  AI CLI Configuration");

    const keyExists = await hasApiKey();

    p.log.info(`API URL: ${config.apiUrl}`);
    p.log.info(`Model: ${config.model}`);
    p.log.info(`Max Commands: ${config.maxCommands}`);
    p.log.info(
      `API Key: ${keyExists ? "✓ Stored in keychain" : "✗ Not configured"}`,
    );

    p.note(
      "To change API URL or model, edit src/config.ts\nTo update API key, run: ai-cli init",
      "Configuration",
    );

    p.outro("");
  });

// Default command - generate commands from prompt
program
  .argument("[prompt...]", "What you want to do")
  .option("-v, --verbose", "Display AI prompt and response for debugging")
  .option(
    "--no-reasoning",
    "Disable reasoning for models that support it (faster, cheaper)",
  )
  .action(
    async (
      promptParts: string[],
      options: { verbose?: boolean; reasoning?: boolean },
    ) => {
      // Check if API key is configured
      const keyExists = await hasApiKey();
      if (!keyExists) {
        p.log.error('API key not configured. Run "ai-cli init" first.');
        process.exit(1);
      }

      // Get prompt from arguments
      const prompt = promptParts.join(" ").trim();

      if (!prompt) {
        p.log.error(
          "Please provide a prompt. Example: ai-cli list all javascript files",
        );
        process.exit(1);
      }

      p.intro("🤖 AI CLI Command Generator");

      try {
        // Get API key
        const apiKey = await getApiKey();

        // Generate commands
        const disableReasoning =
          options.reasoning === false || config.disableReasoning;
        const commands = await withSpinner("Generating commands...", () =>
          generateCommands(prompt, apiKey, options.verbose, disableReasoning),
        );

        if (commands.length === 0) {
          p.log.warn("No commands were generated. Try rephrasing your prompt.");
          p.outro("");
          process.exit(0);
        }

        // Let user select and fill placeholders
        const finalCommand = await selectAndFillCommand(commands);

        if (!finalCommand) {
          // User cancelled
          process.exit(0);
        }

        // Output the command
        await outputCommand(finalCommand);

        p.outro("✨ Done!");
      } catch (error) {
        p.log.error(
          error instanceof Error ? error.message : "An error occurred",
        );
        process.exit(1);
      }
    },
  );

program.parse();
