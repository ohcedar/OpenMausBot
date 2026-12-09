import { mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { OPENCODE_PROVIDER_ENV } from "../../config.ts";
import { decodeInjectId } from "../local-inject.ts";
import { typedOpenCodeModel } from "../../../shared/opencode-model-id.ts";
import { validModelSlug } from "./opencode-probe.ts";

/** JSON with comments and trailing commas, as OpenCode reads its config. */
export function parseJsonc(text: string): unknown {
  let plain = "";
  let inString = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]!;
    if (inString) {
      plain += character;
      if (character === "\\") plain += text[++index] ?? "";
      else if (character === '"') inString = false;
    } else if (character === '"') {
      inString = true;
      plain += character;
    } else if (character === "/" && text[index + 1] === "/") {
      while (index < text.length && text[index] !== "\n") index += 1;
      plain += "\n";
    } else if (character === "/" && text[index + 1] === "*") {
      index += 2;
      while (index < text.length && !(text[index] === "*" && text[index + 1] === "/")) index += 1;
      index += 1;
    } else plain += character;
  }
  try {
    return JSON.parse(plain.replace(/,(\s*[}\]])/gu, "$1"));
  } catch {
    return undefined;
  }
}

export function readText(path: string): string | undefined {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
}

export function opencodeConfigDir(env: Record<string, string | undefined>): string {
  const home = env.HOME || env.USERPROFILE || homedir();
  return join(env.XDG_CONFIG_HOME || join(home, ".config"), "opencode");
}

function globalOpenCodeConfigs(env: Record<string, string | undefined>): Record<string, unknown>[] {
  const global = opencodeConfigDir(env);
  const home = env.HOME || env.USERPROFILE || homedir();
  const folders = [join(home, ".opencode"), ...(env.OPENCODE_CONFIG_DIR ? [env.OPENCODE_CONFIG_DIR] : [])];
  return [
    ...["config.json", "opencode.json", "opencode.jsonc"].map(name => readText(join(global, name))),
    ...(env.OPENCODE_CONFIG ? [readText(env.OPENCODE_CONFIG)] : []),
    ...folders.flatMap(folder => ["opencode.json", "opencode.jsonc"].map(name => readText(join(folder, name)))),
    env.OPENCODE_CONFIG_CONTENT,
  ].flatMap(text => {
    if (!text) return [];
    const config = parseJsonc(text);
    return config && typeof config === "object" && !Array.isArray(config) ? [config as Record<string, unknown>] : [];
  });
}

const configRecord = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

/** OpenCode 2 ACP lists model IDs but omits configured limits, and its CLI no longer supplies verbose metadata. */
export function configuredOpenCodeModelWindows(env: Record<string, string | undefined>): Map<string, number> {
  const windows = new Map<string, number>();
  for (const config of globalOpenCodeConfigs(env)) {
    for (const [providerId, provider] of Object.entries(configRecord(config.provider))) {
      for (const [modelId, model] of Object.entries(configRecord(configRecord(provider).models))) {
        const limit = configRecord(configRecord(model).limit);
        if (!Object.hasOwn(limit, "context")) continue;
        const id = `${providerId}/${modelId}`;
        const context = limit.context;
        if (validModelSlug(id) && typeof context === "number" && Number.isSafeInteger(context) && context > 0) windows.set(id, context);
        else windows.delete(id);
      }
    }
  }
  return windows;
}

/** Local-only checkpoint configuration: never load the user's global OpenCode plugins, tools, prompts or session store. */
function isolatedOpenCodeCheckpointConfig(env: Record<string, string | undefined>, selected: string) {
  const separator = selected.indexOf("/");
  if (separator <= 0) throw new Error("OpenCode checkpoint requires an exact configured local model");
  const providerId = selected.slice(0, separator);
  const modelId = selected.slice(separator + 1);
  let provider: Record<string, unknown> = {};
  let model: Record<string, unknown> = {};
  let options: Record<string, unknown> = {};
  for (const config of globalOpenCodeConfigs(env)) {
    const entry = configRecord(configRecord(config.provider)[providerId]);
    provider = { ...provider, ...entry };
    options = { ...options, ...configRecord(entry.options) };
    model = { ...model, ...configRecord(configRecord(entry.models)[modelId]) };
  }
  if (provider.npm !== "@ai-sdk/openai-compatible" || typeof options.baseURL !== "string" || !Object.keys(model).length || options.apiKey !== undefined) {
    throw new Error("OpenCode checkpoint requires an isolated unauthenticated local compatible provider; original history retained");
  }
  const url = new URL(options.baseURL);
  if (!["http:", "https:"].includes(url.protocol) || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
    || url.username || url.password || url.search || url.hash || !/^\/v1\/?$/.test(url.pathname)) {
    throw new Error("OpenCode checkpoint requires a loopback compatible provider; original history retained");
  }
  const safeFields = (value: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.flatMap(key => Object.hasOwn(value, key) ? [[key, value[key]]] : []));
  const modelOptions = safeFields(configRecord(model.options), ["reasoningEffort"]);
  const variants = Object.fromEntries(Object.entries(configRecord(model.variants)).map(([id, config]) => [id, safeFields(configRecord(config), ["reasoningEffort", "disabled"])]));
  const modelConfig = { ...safeFields(model, ["name", "modalities", "attachment", "limit", "temperature", "reasoning"]), options: modelOptions, variants, tool_call: false };
  const config = { enabled_providers: [providerId], model: selected, provider: { [providerId]: {
    npm: "@ai-sdk/openai-compatible", name: typeof provider.name === "string" ? provider.name : providerId,
    options: { baseURL: url.toString(), ...safeFields(options, ["timeout", "headerTimeout", "chunkTimeout"]) }, models: { [modelId]: modelConfig },
  } }, plugin: [], mcp: {} };
  return config;
}

export function configureOpenCodeCheckpointEnv(env: Record<string, string | undefined>, cwd: string, selected: string): void {
  const config = isolatedOpenCodeCheckpointConfig(env, selected);
  const home = join(cwd, "home");
  mkdirSync(home, { recursive: true, mode: 0o700 });
  for (const key of Object.keys(env)) if (key.startsWith("OPENCODE_") && key !== "OPENCODE_PERMISSION") delete env[key];
  for (const key of OPENCODE_PROVIDER_ENV) delete env[key];
  for (const key of ["HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "http_proxy", "https_proxy", "all_proxy"]) delete env[key];
  env.NO_PROXY = "localhost,127.0.0.1,::1";
  env.HOME = home;
  env.USERPROFILE = home;
  env.XDG_CONFIG_HOME = join(home, "config");
  env.XDG_DATA_HOME = join(home, "data");
  env.XDG_CACHE_HOME = join(home, "cache");
  env.OPENCODE_CONFIG_CONTENT = JSON.stringify(config);
  env.OPENCODE_DISABLE_PROJECT_CONFIG = "1";
  env.OPENCODE_DISABLE_CLAUDE_CODE = "1";
  env.OPENCODE_DISABLE_DEFAULT_PLUGINS = "1";
  env.OPENCODE_DISABLE_MODELS_FETCH = "1";
}


export function openCodeCheckpointModelSupported(env: Record<string, string | undefined>, saved: string): boolean {
  const injected = decodeInjectId(saved);
  const model = typedOpenCodeModel(saved) ?? (injected ? `${injected.host}/${injected.model}` : saved);
  try { isolatedOpenCodeCheckpointConfig(env, model); return true; } catch { return false; }
}
