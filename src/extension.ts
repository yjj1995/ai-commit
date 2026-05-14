import * as vscode from 'vscode';
import { getConfig, validateConfig } from './config';
import { getStagedDiff, getStagedFiles, isGitRepo, getWorkspaceRoot } from './git';
import { generateCommitMessage } from './ai';

let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
  statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1);
  statusBarItem.text = '$(sparkle) AI Commit';
  statusBarItem.command = 'aiCommit.generate';
  statusBarItem.tooltip = 'Generate AI commit message';
  statusBarItem.show();
  context.subscriptions.push(statusBarItem);

  const disposable = vscode.commands.registerCommand('aiCommit.generate', async () => {
    await handleGenerate();
  });
  context.subscriptions.push(disposable);
}

async function handleGenerate() {
  const root = getWorkspaceRoot();
  if (!root) {
    vscode.window.showErrorMessage('No workspace folder found.');
    return;
  }

  if (!(await isGitRepo(root))) {
    vscode.window.showErrorMessage('Current workspace is not a git repository.');
    return;
  }

  const config = getConfig();
  const configError = validateConfig(config);
  if (configError) {
    const action = 'Open Settings';
    const choice = await vscode.window.showErrorMessage(configError, action);
    if (choice === action) {
      vscode.commands.executeCommand('workbench.action.openSettings', 'aiCommit');
    }
    return;
  }

  const files = await getStagedFiles(root);
  if (files.length === 0) {
    vscode.window.showWarningMessage('No staged files found. Stage files first (git add).');
    return;
  }

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'Generating commit message...',
      cancellable: false,
    },
    async () => {
      try {
        const diff = await getStagedDiff(root);
        const message = await generateCommitMessage(config, diff, files);

        const gitExt = vscode.extensions.getExtension('vscode.git');
        if (gitExt?.isActive) {
          const api = gitExt.exports.getAPI(1);
          const repo = api.repositories[0];
          if (repo) {
            repo.inputBox.value = message;
            return;
          }
        }

        await vscode.env.clipboard.writeText(message);
        vscode.window.showInformationMessage('Commit message copied to clipboard.');
      } catch (err: any) {
        vscode.window.showErrorMessage(`Failed: ${err.message || err}`);
      }
    }
  );
}

export function deactivate() {
  statusBarItem?.dispose();
}
