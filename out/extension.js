"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const config_1 = require("./config");
const git_1 = require("./git");
const ai_1 = require("./ai");
let statusBarItem;
function activate(context) {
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
    const root = (0, git_1.getWorkspaceRoot)();
    if (!root) {
        vscode.window.showErrorMessage('No workspace folder found.');
        return;
    }
    if (!(await (0, git_1.isGitRepo)(root))) {
        vscode.window.showErrorMessage('Current workspace is not a git repository.');
        return;
    }
    const config = (0, config_1.getConfig)();
    const configError = (0, config_1.validateConfig)(config);
    if (configError) {
        const action = 'Open Settings';
        const choice = await vscode.window.showErrorMessage(configError, action);
        if (choice === action) {
            vscode.commands.executeCommand('workbench.action.openSettings', 'aiCommit');
        }
        return;
    }
    const files = await (0, git_1.getStagedFiles)(root);
    if (files.length === 0) {
        vscode.window.showWarningMessage('No staged files found. Stage files first (git add).');
        return;
    }
    await vscode.window.withProgress({
        location: vscode.ProgressLocation.Notification,
        title: 'Generating commit message...',
        cancellable: false,
    }, async () => {
        try {
            const diff = await (0, git_1.getStagedDiff)(root);
            const message = await (0, ai_1.generateCommitMessage)(config, diff, files);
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
        }
        catch (err) {
            vscode.window.showErrorMessage(`Failed: ${err.message || err}`);
        }
    });
}
function deactivate() {
    statusBarItem?.dispose();
}
//# sourceMappingURL=extension.js.map