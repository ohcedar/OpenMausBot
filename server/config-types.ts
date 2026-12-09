import type { HelperConfig } from "./side-jobs.ts";
import type { ModelSelection, InstanceConfigMap } from "./contracts.ts";
import type { NewBotDefaults } from "./new-bot-defaults.ts";
import type { EffortLevel } from "../shared/wire.ts";
import type { ApprovalReviewSettings } from "../shared/approval-review.ts";
import type { PrivacyConfig } from "../shared/privacy.ts";
import type { VideoGenerationConfig } from "./video-generation-config.ts";
import type { ImageGenerationConfig } from "../shared/image-generation.ts";
import type { LoopGuardConfig } from "./host/loop-guard.ts";
import type { UsageCapsConfig } from "./usage-caps-config.ts";
import type { OpenAICompatCustomHeadersConfig } from "./drivers/openai-compat-headers.ts";
import type { VpsConfig, VpsServer } from "./vps-config.ts";
import type { TtsConfig } from "./tts/config.ts";
import type { DeciderConfig } from "./decider/config.ts";
import type { LiveConfig } from "./live-config.ts";
import type { BrowserProfile, BrowserEngineConfig } from "./browser/config.ts";

export interface AppConfig extends HelperConfig {
  customDomain?: string;
  signIn?: { admins?: string[]; members?: string[] };
  /** Preferred selection for newly created bots; existing bots keep theirs. */
  defaultModelSelection?: ModelSelection;
  /** Off by default; one backup attempt only before any work starts. */
  automaticRecovery?: { enabled: boolean; backup?: ModelSelection };
  cacheKeepWarm?: { enabled: boolean; windowMinutes?: number };
  /** UI creation template. Saving it never mutates a bot or grants access. */
  newBotDefaults?: NewBotDefaults;
  newBots?: { effort?: EffortLevel };
  cliStartup?: {
    access: "local" | "tunnel" | "tailscale" | "public-url";
    publicUrl?: string;
    phone?: "ios" | "android";
  };
  mcpServers?: Record<string, unknown>;
  language?: string; computerName?: string;
  xai?: { key?: string; url?: string };
  mistral?: { key?: string }; minimax?: { key?: string };
  cerebras?: { key?: string }; treg?: { key?: string }; /** Postiz: an organisation API key and the server it belongs to (blank: Postiz Cloud). */ postiz?: { key?: string; url?: string };
  groq?: { key?: string; url?: string };
  greenference?: { key?: string }; modelgo?: { key?: string };
  meta?: { key?: string; url?: string };
  /** DeepSeek API key for the DeepSeek Harness engine (`dsh`). */
  deepseek?: { key?: string };
  /** `everyClaudeBot`: the key runs every Claude bot instead of its login; unset means true. */
  anthropic?: { key?: string; url?: string; everyClaudeBot?: boolean };
  openai?: { key?: string };
  openrouter?: { key?: string };
  budgets?: { monthlyUsd?: number; warnAtPercent?: number }; usageCaps?: UsageCapsConfig;
  decisions?: { retentionDays?: number };
  loopGuard?: LoopGuardConfig;
  safetyFloor?: { enabled?: boolean }; privacy?: PrivacyConfig;
  billing?: { currency?: string; prices?: Record<string, { inputPerMillion: number; outputPerMillion: number; cachedInputPerMillion?: number }> };
  openaiCompat?: { key?: string; url?: string; model?: string; provider?: string; customHeaders?: OpenAICompatCustomHeadersConfig; contextWindows?: Record<string, Record<string, number>> };
  composio?: { apiKey?: string; userId?: string; sessionId?: string; personal?: { orgId?: string; orgName?: string; projectId?: string } };
  /** Boat token (ascii.dev renamed Box to Boat); config key "box", env BOX_TOKEN. */
  box?: { token?: string; /** Set by loadConfig, never saved: "Sign in with Boat" is the credential in use. */ signIn?: boolean };
  vps?: VpsConfig;
  vpsServers?: VpsServer[];
  opencodeGo?: { apiKey?: string; providerKeys?: Record<string, string> };
  tts?: TtsConfig;
  decider?: DeciderConfig;
  imageGen?: ImageGenerationConfig;
  videoGen?: VideoGenerationConfig;
  live?: LiveConfig;
  profile?: { name?: string; email?: string; aboutMe?: string; avatarUrl?: string }; everyBotRules?: string;
  threads?: { maxConcurrentPerBot: number; eventLogMaxBytes?: number; eventLogRetentionDays?: number }; burst?: { maxParallel?: number };
  context?: { rebuildBytes?: number; compactAt?: number; autoCompact?: boolean; roomCompactAt?: number; checkpointStrategy?: "native-first" | "portable"; checkpointOutputTokens?: number; checkpointTailTokens?: number; checkpointPrefillTimeoutMs?: number | null; checkpointIdleTimeoutMs?: number } & { roomSessions?: boolean; replayToolHistory?: boolean };
  vpsIdle?: { timeoutMinutes?: number }; localVm?: { mode?: "shared" | "per-bot" | "pool"; maxInstances?: number; idleTimeoutMinutes?: number; preserveInstalledApps?: boolean; memoryGb?: number; cpus?: number };
  browserProfiles?: BrowserProfile[];
  browserEngine?: BrowserEngineConfig;
  instances?: InstanceConfigMap;
  approvalReview?: ApprovalReviewSettings;
  rooms?: { turnTimeoutMinutes: number };
  mcp?: { callTimeoutMinutes?: number };
  memory?: { captureQuietMs?: number; tidyHour?: number };
  features?: { skillAuthoring?: boolean; skillReview?: boolean; skillReviewSteps?: number; showToolCalls?: boolean; browser?: boolean; sharedComputers?: boolean; claudeUserMcp?: boolean; claudeUserSkills?: boolean; llmThreadTitles?: boolean; smartSetupChoices?: boolean; autoRecall?: boolean; skillsLibrary?: boolean; shareLearnedSkills?: "off" | "ask" | "auto"; roomMemoryCapture?: boolean; parallelRoomJobs?: boolean; chiefEscalations?: boolean; acpPlanLines?: boolean; savedSteps?: boolean; agentsToolBridge?: boolean; continueAfterLimit?: boolean; usbPhoneTakeover?: boolean; cloudComputerAutoReplace?: boolean; phonePush?: boolean; skillBurger?: boolean; threadTabs?: boolean; suggestedReplies?: boolean; promotions?: boolean; allPlaces?: boolean; placesWorkTogether?: boolean; moveBetweenPlaces?: boolean };
  onboarding?: { completedAt?: string; version?: number; reelSeen?: boolean; hintsSeen?: string[]; firstTurnAt?: string };
  threadTitles?: { model?: { instanceId: string; model: string } | null; followUp?: boolean };
  teammateSkills?: unknown;
  maxTurnToolCalls?: unknown;
}
