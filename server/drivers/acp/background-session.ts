import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { skipSubscriptionAuthForLocalInject, type AcpConfig, type AcpSupport } from "./core.ts";
import type { TextGenerationOptions, SendTurnInput, ModelCatalog, CheckpointGenerationOptions } from "../../contracts.ts";
import { newId } from "../../contracts.ts";
import { spawnCli, killCliTree } from "../../procs.ts";
import { applyOneShotEnv, oneShotTurnModel, runAcpOneShot } from "./background-text.ts";
import { instanceEnvNames } from "../../bot-box/env.ts";
import { selectExactReviewModel } from "./model-config.ts";
import { decodeInjectId } from "../local-inject.ts";
import { typedOpenCodeModel } from "../../../shared/opencode-model-id.ts";

export function createAcpBackgroundText(deps: {
  support: AcpSupport; config: AcpConfig; instanceId: string;
  startupModelRefresh?: Promise<unknown> | null;
  models(): ModelCatalog;
  environment: Readonly<Record<string, string>>;
  childEnv(config: AcpConfig): Record<string, string | undefined>;
}) {
  const { support, config, instanceId, childEnv } = deps;
  return async (
    prompt: string, options: TextGenerationOptions = {}, review?: { model: string; variant?: string; checkpoint?: CheckpointGenerationOptions },
  ): Promise<string> => {
    if (deps.startupModelRefresh) await deps.startupModelRefresh;
    options.signal?.throwIfAborted();
    const checkpoint = review?.checkpoint;
    const injected = checkpoint ? decodeInjectId(review.model) : null;
    const exactModel = review && checkpoint ? typedOpenCodeModel(review.model) ?? (injected ? `${injected.host}/${injected.model}` : review.model) : review?.model;
    const turnConfig: AcpConfig = { ...config, fullAuto: false };
    const env = childEnv(turnConfig);
    if (support.requireAuthenticationBeforeSpawn && !(await support.isAuthenticated(env, turnConfig, instanceId, instanceEnvNames(deps.environment, env)))) {
      throw new Error(support.loginNote);
    }
    if (checkpoint && (!support.configureApprovalReviewEnv || !support.configureCheckpointEnv)) throw new Error("Engine does not guarantee a restricted text session");
    const cwd = mkdtempSync(join(await support.oneShotFolder?.() ?? tmpdir(), "omb-acp-memory-"));
    try {
      const turnModel = review ? undefined : oneShotTurnModel(support, env, options, deps.models());
      const turn = { threadId: `memory-text-${newId()}`, text: prompt, approvalMode: "ask", cwd,
        ...(review ? { model: exactModel!, variant: review.variant } : turnModel ? { model: turnModel } : {}) } as SendTurnInput;
      const context = { fullAuto: false as const, cwd, threadId: turn.threadId, mcpServers: [] as [], ...(turnModel ? { model: turnModel } : {}) };
      const model = review ? undefined : applyOneShotEnv(support, env, options, deps.models(), context);
      if (review) support.applyTurnEnv?.(env, context);
      if (review) support.configureApprovalReviewEnv?.(env);
      if (checkpoint) support.configureCheckpointEnv!(env, cwd, exactModel!);
      const launch = support.resolveCommand ? await support.resolveCommand(env, turnConfig, instanceId) : { command: turnConfig.cli };
      const spawnEnv = launch.env ?? env;
      return await runAcpOneShot({
        displayName: support.displayName,
        spawn: (...args) => { const child = spawnCli(...args); support.processStarted?.(child, instanceId); return child; },
        kill: killCliTree, box: { allowEnv: instanceEnvNames(deps.environment, spawnEnv), ro: launch.ro, engine: support.driverKind },
        command: launch.command,
        argv: [...(launch.args ?? []), ...support.spawnArgs(turnConfig, turn)],
        env: spawnEnv,
        cwd,
        prompt,
        defaultModel: review?.model ?? turnModel ?? deps.models().default, model, ...(turnModel ? { configuredModel: turnModel } : {}),
        pickAuthMethod: (methods) => support.skipsAuthenticate?.(instanceId) ? null : support.pickAuthMethod(methods, spawnEnv),
        ...(support.authMeta && !support.skipsAuthenticate?.(instanceId) ? { authMeta: support.authMeta(spawnEnv, instanceId) } : {}),
        authRequired: turnModel && skipSubscriptionAuthForLocalInject(options.model ?? options.fallback?.model) ? false : !support.skipsAuthenticate?.(instanceId) && (support.authFailure === "fail-request" ? "if-requested" : support.authFailure === "fail"),
        loginNote: support.loginNote,
        signInRefused: support.skipsAuthenticate?.(instanceId) && support.signInRequest ? (error) => { const refused = support.signInRequest!.rpcError(error, instanceId); if (refused) support.signInRequest!.required(instanceId); return refused; } : undefined,
        clientCapabilitiesMeta: support.clientCapabilitiesMeta,
        configure: async ({ request, sessionId, session }) => {
          if (review) {
            await selectExactReviewModel({ request, sessionId, session, displayName: support.displayName,
              modelConfigId: support.selectModel?.configId, model: exactModel!, variant: review.variant });
          }
          if (support.configureSession) await support.configureSession({
            request,
            sessionId, instanceId,
            env: spawnEnv,
            config: turnConfig,
            turn,
            sessionModels: Array.isArray(session?.models?.availableModels) ? session.models.availableModels : [],
            currentModelId: session?.models?.currentModelId,
            configOptions: Array.isArray(session?.configOptions) ? session.configOptions : [],
            notice: () => undefined,
          });
          return review ? { model: review.model } : undefined;
        },
        options,
        ...(checkpoint ? { checkpoint } : review ? { maxOutputChars: 8_192 } : {}),
      });
    } finally {
      // On Windows the engine can hold the folder a moment after exit.
      try { rmSync(cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {}
    }
  };
}
