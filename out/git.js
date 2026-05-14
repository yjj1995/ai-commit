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
exports.getGit = getGit;
exports.getStagedDiff = getStagedDiff;
exports.getStagedFiles = getStagedFiles;
exports.isGitRepo = isGitRepo;
exports.commit = commit;
exports.getWorkspaceRoot = getWorkspaceRoot;
const vscode = __importStar(require("vscode"));
const simple_git_1 = require("simple-git");
function getGit(cwd) {
    return (0, simple_git_1.simpleGit)(cwd);
}
async function getStagedDiff(cwd) {
    const git = getGit(cwd);
    const diff = await git.diff(['--cached']);
    return diff;
}
async function getStagedFiles(cwd) {
    const git = getGit(cwd);
    const result = await git.diff(['--cached', '--name-only']);
    return result.split('\n').filter(Boolean);
}
async function isGitRepo(cwd) {
    try {
        const git = getGit(cwd);
        await git.status();
        return true;
    }
    catch {
        return false;
    }
}
async function commit(cwd, message) {
    const git = getGit(cwd);
    await git.commit(message);
}
function getWorkspaceRoot() {
    return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
}
//# sourceMappingURL=git.js.map