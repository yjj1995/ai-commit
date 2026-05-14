import * as vscode from 'vscode';

export interface AiCommitConfig {
  apiKey: string;
  apiEndpoint: string;
  model: string;
  language: string;
}

export function getConfig(): AiCommitConfig {
  const cfg = vscode.workspace.getConfiguration('aiCommit');
  return {
    apiKey: cfg.get<string>('apiKey', ''),
    apiEndpoint: cfg.get<string>('apiEndpoint', 'https://api.openai.com/v1'),
    model: cfg.get<string>('model', 'gpt-3.5-turbo'),
    language: cfg.get<string>('language', 'en'),
  };
}

export function validateConfig(config: AiCommitConfig): string | null {
  if (!config.apiKey) {
    return 'API Key is not set. Please configure aiCommit.apiKey in Settings.';
  }
  return null;
}
