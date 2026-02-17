export interface Placeholder {
  name: string;
  description: string;
}

export interface Command {
  command: string;
  explanation: string;
  dangerous: boolean;
  placeholders?: Placeholder[];
}

export interface AIResponse {
  commands: Command[];
}

export interface Config {
  apiUrl: string;
  model: string;
  maxCommands: number;
  disableReasoning?: boolean;
}
