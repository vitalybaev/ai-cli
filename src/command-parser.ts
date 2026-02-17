import type { Placeholder } from "./types";

/**
 * Extract placeholders from a command string
 * Finds all patterns like <placeholder-name>
 */
export function extractPlaceholders(command: string): Placeholder[] {
  const placeholderRegex = /<([a-z0-9-]+)>/g;
  const placeholders: Placeholder[] = [];
  const seen = new Set<string>();

  let match;
  while ((match = placeholderRegex.exec(command)) !== null) {
    const name = match[1];
    if (name && !seen.has(name)) {
      seen.add(name);
      placeholders.push({
        name,
        description: `Value for ${name}`,
      });
    }
  }

  return placeholders;
}

/**
 * Fill placeholders in a command with provided values
 */
export function fillPlaceholders(
  command: string,
  values: Record<string, string>,
): string {
  let result = command;

  for (const [name, value] of Object.entries(values)) {
    const placeholder = `<${name}>`;
    result = result.split(placeholder).join(value);
  }

  return result;
}

/**
 * Check if a command contains any placeholders
 */
export function hasPlaceholders(command: string): boolean {
  return /<[a-z0-9-]+>/g.test(command);
}

/**
 * Get a list of unfilled placeholder names from a command
 */
export function getUnfilledPlaceholders(command: string): string[] {
  const placeholderRegex = /<([a-z0-9-]+)>/g;
  const placeholders: string[] = [];
  const seen = new Set<string>();

  let match;
  while ((match = placeholderRegex.exec(command)) !== null) {
    const name = match[1];
    if (name && !seen.has(name)) {
      seen.add(name);
      placeholders.push(name);
    }
  }

  return placeholders;
}
