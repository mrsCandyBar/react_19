// Usage: node .vscode/ai-blocker.mjs enable|disable|status
// Toggles autocomplete / AI suggestions for THIS workspace only (.vscode/settings.json).
// Your previous values are saved on enable and restored exactly on disable.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const settingsPath = path.join(dir, "settings.json");
const backupPath = path.join(dir, ".ai-blocker-backup.json");

const BLOCK = {
  "editor.inlineSuggest.enabled": false,
  "editor.quickSuggestions": { other: "off", comments: "off", strings: "off" },
  "editor.suggestOnTriggerCharacters": false,
  "editor.acceptSuggestionOnEnter": "off",
  "editor.acceptSuggestionOnCommitCharacter": false,
  "editor.tabCompletion": "off",
  "editor.wordBasedSuggestions": "off",
  "editor.snippetSuggestions": "none",
  "editor.parameterHints.enabled": false,
  "editor.suggest.preview": false,
  "editor.hover.enabled": false,
  "github.copilot.enable": { "*": false },
  "github.copilot.editor.enableAutoCompletions": false,
  "github.copilot.nextEditSuggestions.enabled": false,
  "typescript.suggest.enabled": false,
  "javascript.suggest.enabled": false,
  "typescript.suggest.autoImports": false,
  "javascript.suggest.autoImports": false,
  "emmet.showExpandedAbbreviation": "never",
  "html.suggest.html5": false,
  "css.completion.triggerPropertyValueCompletion": false,
  "claudeCode.enableInlineCompletions": false,
};

const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8") || "{}") : null);
const write = (p, o) => fs.writeFileSync(p, JSON.stringify(o, null, 2) + "\n");

const cmd = process.argv[2];
let settings;
try { settings = readJson(settingsPath); }
catch { console.error("settings.json has comments/invalid JSON; refusing to touch it."); process.exit(1); }

if (cmd === "enable") {
  if (fs.existsSync(backupPath)) { console.log("AI blocker is already ENABLED."); process.exit(0); }
  const existed = settings !== null;
  settings ??= {};
  const prior = {};
  for (const k of Object.keys(BLOCK)) if (k in settings) prior[k] = settings[k];
  write(backupPath, { settingsFileExisted: existed, prior });
  Object.assign(settings, BLOCK);
  write(settingsPath, settings);
  console.log("AI blocker ENABLED. Autocomplete/AI suggestions are off in this workspace.");
} else if (cmd === "disable") {
  if (!fs.existsSync(backupPath)) { console.log("AI blocker is already DISABLED."); process.exit(0); }
  const { settingsFileExisted, prior } = readJson(backupPath);
  settings ??= {};
  for (const k of Object.keys(BLOCK)) delete settings[k];
  Object.assign(settings, prior);
  if (!settingsFileExisted && Object.keys(settings).length === 0) fs.rmSync(settingsPath, { force: true });
  else write(settingsPath, settings);
  fs.rmSync(backupPath);
  console.log("AI blocker DISABLED. Settings restored to how they were.");
} else if (cmd === "status") {
  console.log(fs.existsSync(backupPath) ? "AI blocker is ENABLED." : "AI blocker is DISABLED.");
} else {
  console.error("Usage: node .vscode/ai-blocker.mjs enable|disable|status"); process.exit(1);
}
