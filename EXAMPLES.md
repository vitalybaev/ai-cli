# AI CLI Usage Examples

## Getting Started

### 1. Initialize with your API key

```bash
ai-cli init
# or: ./ai-cli init (if using compiled binary)
```

### 2. Check configuration

```bash
ai-cli config
```

### 3. Debug with verbose mode (optional)

```bash
# See exactly what's being sent to the AI and what it responds
ai-cli --verbose list all files
ai-cli -v search for text

# Useful for:
# - Understanding how prompts are interpreted
# - Debugging API issues
# - Optimizing prompt phrasing
# - Checking token usage
```

## Example Commands

### File Operations

```bash
ai-cli list all typescript files
ai-cli find large files over 100mb
ai-cli compress this directory
ai-cli count lines in all javascript files
```

### System & Process Management

```bash
ai-cli show disk usage
ai-cli list running processes sorted by memory
ai-cli check which ports are in use
ai-cli monitor network connections
```

### Git Operations

```bash
ai-cli show recent git commits
ai-cli find largest files in git repo
ai-cli list branches by date
ai-cli show files changed today
```

### Search & Text Processing

```bash
ai-cli search for TODO in code files
ai-cli find and replace text in files
ai-cli grep for error in log files
```

## Interactive Flow

When you run a command, here's what happens:

1. **AI generates suggestions** - Multiple command options appear
2. **You select one** - Use arrow keys to choose
3. **Fill placeholders** (if needed) - Enter required values like file names
4. **Preview & confirm** - See the final command
5. **Copy to clipboard** - Paste and execute when ready

## Example Session

```bash
$ ai-cli find and delete old log files

🤖 AI CLI Command Generator
⠋ Generating commands...

? Select a command:
  ❯ find . -name "*.log" -mtime +<days> -delete
    Finds and deletes log files older than specified days ⚠️  DANGEROUS

  find . -name "*.log" -mtime +<days> -exec rm {} \;
    Alternative method to delete old log files ⚠️  DANGEROUS

? Value for <days>: 30

┌─────────────────────────────────────────┐
│ Final command                            │
├─────────────────────────────────────────┤
│ find . -name "*.log" -mtime +30 -delete │
└─────────────────────────────────────────┘

? Copy this command to clipboard? › Yes

✓ Command copied to clipboard! Paste and press Enter to execute.

✨ Done!
```

## Tips

1. **Be specific**: "list files" vs "list all typescript files recursively"
2. **Use natural language**: Describe what you want, not how to do it
3. **Review before executing**: Especially for dangerous operations marked with ⚠️
4. **Configure for your needs**: Edit `src/config.ts` to change API endpoint or model
5. **Debug with verbose**: Use `--verbose` or `-v` flag to see the full AI request and response for debugging

## Customizing API Configuration

Edit [src/config.ts](src/config.ts):

```typescript
export const config: Config = {
  // Use OpenAI
  apiUrl: "https://api.openai.com/v1/chat/completions",
  model: "gpt-4o-mini",

  // Or use Azure OpenAI
  // apiUrl: 'https://your-resource.openai.azure.com/openai/deployments/your-deployment/chat/completions?api-version=2024-02-15-preview',
  // model: 'gpt-4',

  // Or use local Ollama with OpenAI compatibility
  // apiUrl: 'http://localhost:11434/v1/chat/completions',
  // model: 'llama3',

  maxCommands: 5,
};
```

## Advanced Usage

### Link globally for easy access

```bash
# From the project directory
bun link

# Now use from anywhere
cd ~/Documents
ai-cli compress this folder
```

### Install the binary system-wide

```bash
bun run build
sudo mv ai-cli /usr/local/bin/
```

### Development mode with hot reload

```bash
bun --hot index.ts list files
```
