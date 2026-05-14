"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateCommitMessage = generateCommitMessage;
const openai_1 = __importDefault(require("openai"));
const SYSTEM_PROMPT = `Generate a git commit message for the given diff.
Use conventional commits format: type(scope): description
Reply in the language specified by the user.
Your response MUST start with "COMMIT:" followed by the commit message on the same line.`;
async function generateCommitMessage(config, diff, files) {
    const client = new openai_1.default({
        apiKey: config.apiKey,
        baseURL: config.apiEndpoint,
    });
    const lang = config.language === 'zh' ? '中文' : 'English';
    const userPrompt = `Language: ${lang}\nStaged files:\n${files.join('\n')}\n\nDiff:\n${diff}`;
    const response = await client.chat.completions.create({
        model: config.model,
        messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: 'Language: 中文\nStaged files:\nsrc/auth.ts\n\nDiff:\n+function checkTimeout() { ... }' },
            { role: 'assistant', content: 'COMMIT: fix(auth): 修复登录超时问题' },
            { role: 'user', content: userPrompt },
        ],
        temperature: 0,
        max_tokens: 300,
    });
    let message = response.choices[0]?.message?.content?.trim();
    if (!message) {
        throw new Error('AI returned an empty response');
    }
    // Strip <think ...>...</think > blocks (DeepSeek etc.)
    message = message.replace(/<think[^>]*>[\s\S]*?<\/think>/gi, '');
    message = message.replace(/<\/?think[^>]*>/gi, '');
    // Try to extract line starting with COMMIT:
    const commitMatch = message.match(/COMMIT:\s*(.+)/i);
    if (commitMatch) {
        return commitMatch[1].trim();
    }
    // Fallback: find a conventional commit line
    const lines = message.split('\n').map((l) => l.trim()).filter(Boolean);
    const commitLine = [...lines].reverse().find((l) => /^(feat|fix|docs|style|refactor|perf|test|chore|build|ci|revert)\(/i.test(l));
    if (commitLine) {
        return commitLine;
    }
    // Last resort: last non-empty line
    return lines[lines.length - 1] || message.trim();
}
//# sourceMappingURL=ai.js.map