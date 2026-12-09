import type { InstanceEndpointInfo } from "../../shared/claude-endpoint";
import type { EffortLevel } from "../../shared/wire";
import type { ModelVariantOption } from "../../shared/runtime-events";

import type { OpenAiCompatCustomHeadersSummary } from "./config-status";
import type { EngineInstall } from "./engine-install";
export type { EngineInstall } from "./engine-install";

export interface InstanceInfo extends InstanceEndpointInfo {
  instanceId: string;
  driverKind: string;
  displayName: string;
  /** Public origin/path for an added compatible endpoint; upstream exposes it without credentials. */
  url?: string;
  icon?: import("../../shared/provider-icon").ProviderIcon;
  serverKind?: "ollama";
  readOnly?: boolean;
  ownSignIn?: boolean;
  trialCredit?: "active" | "used_up" | "ended";
  managed?: { organizationId: string; organizationName: string };
  policy?: { organizationName: string; reason: string; team?: boolean };
  snapshot: {
    state: "available" | "unavailable";
    reason?: string; reasonCode?: import("../../shared/engine-cli-reason").EngineCliReason;
    authenticated?: boolean;
    busy?: true;
    unverified?: true;
    notEngineCli?: true;
    nativeCli?: true;
    ownCli?: true;
    installing?: true;
    missing?: true;
    oldCli?: { path: string; version: string };
    chatgptPlan?: boolean;
    /** Available only through OpenCode's free no-login models: a backup rather than a tested primary AI. */
    freeFallback?: boolean;
    authenticationUnavailableReason?: string; paidPlanRequired?: "login" | "api-key";
    account?: { email?: string; organization?: string; method?: "login" | "api-key" | "token"; plan?: string; signInEndsAt?: string };
    version?: string | null;
    update?: {
      title: string;
      message: string;
      command?: string;
      serverInstall?: false;
    };
    billing?: "metered" | "subscription";
    ollama?: import("../../shared/local-model").OllamaProblem;
    warning?: {
      title: string;
      message: string;
    };
  };
  /** Result of a small connection check for this AI, when one has been run. */
  models: { default: string; options: Array<{ id: string; label: string; custom?: boolean; loaded?: boolean; provider?: string; contextWindow?: number; variants?: ModelVariantOption[]; effortLevels?: readonly EffortLevel[]; orgBlocked?: true; needsCliUpdate?: string; local?: import("../../shared/local-model").LocalModelFacts }> };
  aiTest?: import("../../shared/ai-ranking").AiTestState;
  aiTestError?: string;
  aiTestReason?: import("../../shared/ai-ranking").AiTestReason;
  capabilities?: {
    computerMcp?: boolean;
    agentsMcp?: boolean;
    composioMcp?: boolean;
    /** the engine can mount the native Email tools (a connected app without Composio) */
    emailMcp?: boolean; deviceMcp?: boolean; dataMcp?: boolean;
    browserMcp?: boolean;
    images?: boolean; nativeImageInput?: boolean;
    effortLevels?: readonly EffortLevel[];
    approvalReviewEffortLevels?: readonly EffortLevel[];
    modelVariants?: boolean;
    queueing?: boolean; steerImages?: boolean;
    localComputerMcp?: boolean | "full-access";
    approvalReview?: boolean;
    backgroundText?: boolean;
  };
  access?: "subscription" | "custom" | "api";
  authentication?: { method: "device-code" | "paste-code" | "browser" | "browser-pkce" | "callback-url"; signOut?: boolean };
  install?: EngineInstall;
  freeUpSpace?: boolean; replyWaitMinutes?: number; customHeaders?: OpenAiCompatCustomHeadersSummary; modelsUnconfirmed?: true; modelsUnreadable?: "signedOut" | "timedOut" | "failed"; autoUpdated?: { version: string; at: number };
  cli?: string;
  cliDefault?: string;
  cliCandidates?: string[];
  claudeAccount?: { configDir: string; signInCommand: string; signInShell: "powershell" | "sh"; isDefault: boolean };
}
