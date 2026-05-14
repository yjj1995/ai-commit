import * as vscode from 'vscode';
import { simpleGit, SimpleGit } from 'simple-git';

export function getGit(cwd: string): SimpleGit {
  return simpleGit(cwd);
}

export async function getStagedDiff(cwd: string): Promise<string> {
  const git = getGit(cwd);
  const diff = await git.diff(['--cached']);
  return diff;
}

export async function getStagedFiles(cwd: string): Promise<string[]> {
  const git = getGit(cwd);
  const result = await git.diff(['--cached', '--name-only']);
  return result.split('\n').filter(Boolean);
}

export async function isGitRepo(cwd: string): Promise<boolean> {
  try {
    const git = getGit(cwd);
    await git.status();
    return true;
  } catch {
    return false;
  }
}

export async function commit(cwd: string, message: string): Promise<void> {
  const git = getGit(cwd);
  await git.commit(message);
}

export function getWorkspaceRoot(): string | undefined {
  return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
}
