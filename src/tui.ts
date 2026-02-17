import * as p from "@clack/prompts";
import { isCancel } from "@clack/prompts";
import type { Command, Placeholder } from "./types";
import { fillPlaceholders, hasPlaceholders } from "./command-parser";

/**
 * Display commands and let user select one
 * Then prompt for placeholders if needed
 * Returns the final command ready to execute, or null if cancelled
 */
export async function selectAndFillCommand(
  commands: Command[],
): Promise<string | null> {
  if (commands.length === 0) {
    p.log.error("No commands were generated.");
    return null;
  }

  // If only one command and no placeholders, return it directly
  if (
    commands.length === 1 &&
    commands[0] &&
    !hasPlaceholders(commands[0].command)
  ) {
    return commands[0].command;
  }

  // Create options for the select prompt
  const options = commands.map((cmd, index) => ({
    value: index,
    label: cmd.command,
    hint: cmd.explanation + (cmd.dangerous ? " ⚠️  DANGEROUS" : ""),
  }));

  const selectedIndex = await p.select({
    message: "Select a command:",
    options,
  });

  if (isCancel(selectedIndex)) {
    p.cancel("Operation cancelled.");
    return null;
  }

  const selectedCommand = commands[selectedIndex as number];
  if (!selectedCommand) {
    p.log.error("Invalid selection.");
    return null;
  }

  let finalCommand = selectedCommand.command;

  // Check if command has placeholders
  if (hasPlaceholders(finalCommand)) {
    const placeholders = selectedCommand.placeholders || [];
    const values: Record<string, string> = {};

    p.note(`This command requires some inputs:`, "Fill placeholders");

    // Prompt for each placeholder
    for (const placeholder of placeholders) {
      const value = await p.text({
        message: `${placeholder.description}:`,
        placeholder: `<${placeholder.name}>`,
        validate: (input) => {
          if (!input || input.trim().length === 0) {
            return "Value cannot be empty";
          }
        },
      });

      if (isCancel(value)) {
        p.cancel("Operation cancelled.");
        return null;
      }

      values[placeholder.name] = value as string;
    }

    // Fill the placeholders
    finalCommand = fillPlaceholders(finalCommand, values);
  }

  // Show preview of final command
  p.note(finalCommand, "Final command");

  // Confirm before proceeding
  const confirmed = await p.confirm({
    message: "Copy this command to clipboard?",
    initialValue: true,
  });

  if (isCancel(confirmed) || !confirmed) {
    p.cancel("Operation cancelled.");
    return null;
  }

  return finalCommand;
}

/**
 * Show a spinner while performing an async operation
 */
export async function withSpinner<T>(
  message: string,
  operation: () => Promise<T>,
): Promise<T> {
  const spinner = p.spinner();
  spinner.start(message);

  try {
    const result = await operation();
    spinner.stop(message);
    return result;
  } catch (error) {
    spinner.stop("Failed");
    throw error;
  }
}
