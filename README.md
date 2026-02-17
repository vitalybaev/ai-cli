# 🤖 AI CLI - AI-Powered Command Generator

An intelligent CLI tool that understands what you want to do and suggests the right terminal commands. Built with Bun, featuring interactive placeholders (Warp-style) and secure API key storage.

## ✨ Features

- 🧠 **Natural Language Understanding** - Just describe what you want to do
- 🔐 **Secure Credential Storage** - API keys stored in macOS Keychain
- 📝 **Interactive Placeholders** - Fill in command arguments through guided prompts
- 🎨 **Beautiful TUI** - Clean, modern interface with command previews
- ⚡ **Fast** - Built with Bun for instant startup
- 🔌 **OpenAI-Compatible** - Works with OpenAI, Azure OpenAI, or any compatible API
- 📋 **Copy to Clipboard** - Commands ready to paste and execute
- ⚠️ **Safety First** - Warns about dangerous operations

## 🚀 Installation

### Option 1: Compiled Binary (Recommended)

```bash
# Build the executable
bun run build

# Move to your PATH (optional)
sudo mv ai-cli /usr/local/bin/

# Or use it directly
./ai-cli
```

The compiled binary is a single ~90MB file with no dependencies.

### Option 2: From Source (Requires Bun)

```bash
# Clone and install
git clone <repo-url>
cd ai-cli
bun install

# Link globally
bun link

# Or run directly
bun index.ts
```

## ⚙️ Setup

### 1. Get an API Key

Get an API key from:

- [OpenAI Platform](https://platform.openai.com/api-keys)
- Or use any OpenAI-compatible API endpoint

### 2. Initialize

```bash
ai-cli init
```

This will prompt for your API key and store it securely in macOS Keychain. The key is encrypted by the OS and persists across sessions.

### 3. Configure API Endpoint (Optional)

Edit [src/config.ts](src/config.ts) to customize:

```typescript
export const config: Config = {
  apiUrl: "https://api.openai.com/v1/chat/completions",
  model: "gpt-4o-mini",
  maxCommands: 5,

  // Disable reasoning for models that support it (e.g., o1/o3 models)
  // Set to true to use 'low' reasoning_effort (faster, cheaper)
  disableReasoning: false,
};
```

Supported configurations:

- **OpenAI**: `https://api.openai.com/v1/chat/completions`
- **Azure OpenAI**: `https://<resource>.openai.azure.com/openai/deployments/<deployment>/chat/completions?api-version=2024-02-15-preview`
- **Local LLMs**: `http://localhost:11434/v1/chat/completions` (Ollama with OpenAI compatibility)
- **Custom**: Any OpenAI-compatible endpoint

**Reasoning Control**: For models like `o1-preview`, `o1-mini`, or `o3-mini` that support reasoning tokens, you can:

- Set `disableReasoning: true` in config for all requests
- Use `--no-reasoning` flag for specific requests (faster and cheaper)
- Models without reasoning support will ignore this setting

## 📖 Usage

### Basic Usage

Simply describe what you want to do:

```bash
ai-cli list all javascript files
ai-cli find files modified in last 24 hours
ai-cli compress this directory
ai-cli show disk usage
ai-cli search for text in files
```

### Interactive Flow

1. **Enter your prompt** - Natural language description
2. **AI generates commands** - Multiple options if applicable
3. **Select a command** - Use arrow keys in the TUI
4. **Fill placeholders** - If command needs input (e.g., file names)
5. **Preview and confirm** - See the final command
6. **Copy to clipboard** - Paste and execute

### Example Session

```bash
$ ai-cli find large files

🤖 AI CLI Command Generator

⠋ Generating commands...

? Select a command:
  ❯ find . -type f -size +100M
    Finds all files larger than 100MB

  du -ah . | sort -rh | head -n 20
    Shows 20 largest files/directories with sizes

? Value for <min-size>: 50M

┌─────────────────────────────────┐
│ Final command                    │
├─────────────────────────────────┤
│ find . -type f -size +50M       │
└─────────────────────────────────┘

? Copy this command to clipboard? › Yes

✓ Command copied to clipboard! Paste and press Enter to execute.

✨ Done!
```

### Commands

```bash
# Initialize/update API key
ai-cli init

# Show configuration
ai-cli config

# Generate commands (default)
ai-cli <your prompt>

# Generate commands with verbose output (shows AI request/response)
ai-cli --verbose <your prompt>
ai-cli -v <your prompt>

# Disable reasoning for faster/cheaper responses (for o1/o3 models)
ai-cli --no-reasoning <your prompt>

# Combine flags
ai-cli -v --no-reasoning <your prompt>
```

## 🔒 Security

### API Key Storage

- Stored in **macOS Keychain** (not in plain text files)
- Encrypted by the operating system
- Requires user authentication to access
- Survives app uninstalls and updates
- Never logged or exposed

### Accessing Keychain Manually

```bash
# View stored key (requires authentication)
security find-generic-password -a ai-cli -s ai-cli-openai-key -w

# Delete stored key
security delete-generic-password -a ai-cli -s ai-cli-openai-key
```

### Command Safety

- Dangerous commands are marked with ⚠️ warnings
- All commands require confirmation before copying
- Commands are never auto-executed
- Preview shown before finalizing

## 🛠️ Development

```bash
# Run in development mode (with hot reload)
bun --hot index.ts <prompt>

# Or use the script
bun dev

# Build executable
bun run build

# Test the build
./ai-cli "list files"

# Debug with verbose output
./ai-cli --verbose "your prompt"
# Shows:
# - Full system prompt sent to AI
# - User prompt
# - Complete request payload
# - Raw AI response
```

## 🐛 Debugging

The `--verbose` (or `-v`) flag is invaluable for debugging and understanding how the AI interprets your prompts:

```bash
ai-cli --verbose list all files
```

This displays:

- **📤 REQUEST**: Endpoint, model, reasoning mode, system prompt, user prompt, and full JSON request
- **📥 RESPONSE**: Complete API response with:
  - ⏱️ **Response time** (milliseconds and seconds)
  - 📊 **Token usage** (prompt, completion, and total tokens)
  - Full JSON response body

Use this when:

- Commands aren't what you expected
- Troubleshooting API errors
- Understanding token usage and costs
- Measuring API performance
- Tuning the system prompt
- Testing different prompt phrasings
- Comparing providers or models

## 📁 Project Structure

```
ai-cli/
├── index.ts                 # Main CLI entry point
├── src/
│   ├── config.ts           # API configuration
│   ├── types.ts            # TypeScript interfaces
│   ├── keychain.ts         # macOS Keychain integration
│   ├── ai-client.ts        # OpenAI API client
│   ├── command-parser.ts   # Placeholder parsing & filling
│   ├── tui.ts              # Interactive terminal UI
│   └── output.ts           # Clipboard & terminal output
├── package.json
└── README.md
```

## 🐛 Troubleshooting

### "API key not found in keychain"

Run `ai-cli init` to store your API key.

### "Failed to store API key in keychain"

- Ensure you have Keychain access enabled
- Try unlocking your Keychain in Keychain Access.app
- Check System Preferences → Security & Privacy

### "API request failed (401)"

- Your API key is invalid or expired
- Run `ai-cli init` to update it
- Verify the key works by testing it directly with curl

### "Command not found: ai-cli"

- If using compiled binary: ensure it's in your PATH or run with `./ai-cli`
- If using from source: run `bun link` to install globally

### Keychain Access Denied

If macOS denies keychain access:

1. Open **Keychain Access.app**
2. Find `ai-cli-openai-key` in the login keychain
3. Double-click → Access Control
4. Add terminal app to allowed applications

## 🎯 Examples

```bash
# File operations
ai-cli find all log files older than 7 days
ai-cli compress folder to tar.gz
ai-cli calculate total size of images

# Text processing
ai-cli search for TODO comments in typescript files
ai-cli count lines in all python files
ai-cli replace text in files

# System operations
ai-cli show running processes using most memory
ai-cli monitor network connections
ai-cli check disk space

# Git operations
ai-cli show git commits from last week
ai-cli find largest files in git history
ai-cli list branches sorted by date

# Development
ai-cli count lines of code by language
ai-cli find unused npm dependencies
ai-cli list files changed today
```

## 🤝 Contributing

This is a personal utility, but feel free to fork and customize for your needs!

## 📄 License

MIT

## 🙏 Credits

Built with:

- [Bun](https://bun.sh) - Fast JavaScript runtime
- [@clack/prompts](https://github.com/natemoo-re/clack) - Beautiful CLI prompts
- [Commander.js](https://github.com/tj/commander.js) - CLI framework

---

**Note**: This tool generates commands but never executes them automatically. Always review commands before running, especially those marked as dangerous.
