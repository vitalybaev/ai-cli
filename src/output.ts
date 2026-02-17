import { $ } from "bun";
import * as p from "@clack/prompts";

/**
 * Output command to clipboard (macOS)
 */
export async function outputToClipboard(command: string): Promise<boolean> {
  try {
    // Use pbcopy on macOS
    const proc = Bun.spawn(["pbcopy"], {
      stdin: "pipe",
    });

    proc.stdin.write(command);
    proc.stdin.end();

    await proc.exited;

    return proc.exitCode === 0;
  } catch (error) {
    return false;
  }
}

/**
 * Try to inject command into terminal buffer
 * This attempts to write the command to the terminal's input buffer
 * so it appears ready to execute (user just presses Enter)
 */
export async function outputToTerminal(command: string): Promise<boolean> {
  try {
    // ANSI escape sequence to inject into readline buffer
    // This works in some terminals but not all
    const injection = `\x1b[200~${command}\x1b[201~`;
    process.stdout.write(injection);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Output command using best available method
 */
export async function outputCommand(command: string): Promise<void> {
  // Try terminal injection first (Warp-style)
  const terminalSuccess = await outputToTerminal(command);

  // Always copy to clipboard as well
  const clipboardSuccess = await outputToClipboard(command);

  if (clipboardSuccess) {
    p.log.success(
      "Command copied to clipboard! Paste and press Enter to execute.",
    );
  } else if (terminalSuccess) {
    p.log.success("Command ready in terminal! Press Enter to execute.");
  } else {
    p.log.warn("Unable to copy command. Here it is:");
    p.log.message(command);
  }
}
