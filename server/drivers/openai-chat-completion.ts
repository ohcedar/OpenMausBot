import { cachedCheckpointBody, ColdCheckpointRequired } from "./cached-checkpoint.ts";
import { resolveCustomHeaders, type RuntimeHeaderContext } from "./openai-compat-headers.ts";
import { ChatHttpError } from "./openai-chat-refusals.ts";
import { sseData, StreamTruncatedError } from "./openai-chat-refusals.ts";
import { isOpenAIAddress, ModelRouteRefused, readResponsesStream, responsesRequest, routeRefusal, selectedReasoningEffort, type ModelRoute, type ResponseItem } from "./openai-responses.ts";
import { RuntimeNoticeError } from "./runtime-notice-error.ts";
import { FETCH_LIMIT_MS, fetchPastLimit, prepareChatModel } from "./openai-chat-fetch.ts";
import { refusesRequestSize, shareThatFits, refusedWindow, RequestTooLargeError } from "./chat-size-limit.ts";
import type { CheckpointGenerationOptions, TextGenerationOptions } from "../contracts.ts";
import type { ChatToolDefinition } from "./chat-mcp-tools.ts";
import { ChatProtocolError, ChatReasoningDetails, ChatToolCalls, object } from "./openai-chat-protocol.ts";
import { rejectsKey, noteKeyRejected, noteKeyAccepted } from "../key-rejections.ts";
import { type RuntimeOptions, type OpenAIChatMessage, type Completion, type CompletionJson, type Usage,
  usageFrom, completionUsage, httpErrorDetail, ChatContextLimitError, rejectsContextLimit,
  UnsupportedChatToolsError, UnsupportedReasoningReplayError, RejectedToolCallError,
  rejectsToolsParameter, rejectsReasoningReplay, refusedToolCall, completionError } from "./openai-chat-support.ts";

const LIVENESS_MISSES = 3;


export function createChatCompletion<Config>(options: RuntimeOptions<Config>, responses: { replay(message: OpenAIChatMessage): ResponseItem[] | undefined; summaries(model: string): boolean }) {
  const watchServer = (everyMs: number, stop: (reason: Error) => void) => {
    let misses = 0;
    const timer = setInterval(() => {
      fetch(`${options.apiUrl}/models`, { headers: { authorization: `Bearer ${options.apiKey}` }, signal: AbortSignal.timeout(everyMs) })
        .then((response) => { misses = 0; void response.body?.cancel(); })
        .catch(() => {
          if (++misses === LIVENESS_MISSES) stop(new RuntimeNoticeError(`The model server at ${new URL(options.apiUrl).host} stopped answering, so the reply was stopped.`, "chat.notice.modelServerStoppedAnswering", { host: new URL(options.apiUrl).host }));
        });
    }, everyMs);
    timer.unref();
    return timer;
  };

  return async (
    route: ModelRoute,
    messages: OpenAIChatMessage[],
    model: string,
    stream: boolean,
    signal?: AbortSignal,
    onDelta?: (delta: string, kind: "assistant_text" | "reasoning_text") => void,
    tools: ChatToolDefinition[] = [],
    onUsage?: TextGenerationOptions["onUsage"],
    checkpoint?: CheckpointGenerationOptions,
    onProtocolOutput?: () => void,
    variant?: string, threadId?: string,
    extras: Pick<TextGenerationOptions, "maxOutputTokens"> & { headerContext?: RuntimeHeaderContext; observeChatBody?: (body: Record<string, unknown> | undefined) => void; cachedBody?: Record<string, unknown>; cacheWindow?: number } = {},
  ): Promise<Completion> => {
    // Slow helper prefill waits for Stop; semantic output starts its idle watchdog.
    const timeoutController = new AbortController();
    let idleTimer: NodeJS.Timeout | null = null;
    let sawProgress = false;
    const resetIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer);
      const timeout = checkpoint ? (sawProgress ? checkpoint.idleTimeoutMs : checkpoint.prefillTimeoutMs) : options.timeoutMs;
      if (timeout === null) return;
      idleTimer = setTimeout(() => {
        timeoutController.abort(new DOMException(!checkpoint || sawProgress ? "Streaming idle timeout elapsed" : "Streaming prefill timeout elapsed", checkpoint ? "TimeoutError" : "AbortError"));
      }, timeout);
    };

    resetIdleTimer();
    const liveness = options.livenessEveryMs ? watchServer(options.livenessEveryMs, reason => timeoutController.abort(reason)) : null;

    try {
      const activeSignal = signal
        ? AbortSignal.any([signal, timeoutController.signal])
        : timeoutController.signal;

      const served = options.servedModel ? await prepareChatModel(() => options.servedModel!(model), activeSignal) : model;
      const preparedBody = options.requestBody(served, messages, stream, variant, threadId, model);
      const effort = selectedReasoningEffort(preparedBody, route, variant, options.selectedReasoning?.(model, variant));
      let requestBody = route === "responses"
        ? responsesRequest({ model: served, messages, tools, replay: responses.replay, summaries: responses.summaries(model), effort }) : {
        ...preparedBody,
        ...(route === "chat-reasoning-off" ? (options.reasoningOffBody?.(served) ?? { reasoning_effort: "none" }) : {}),
        ...(tools.length ? { tools } : {}),
        ...(checkpoint ? { ...(options.completionTokenLimit?.(model, checkpoint.maxTokens) ?? { max_tokens: checkpoint.maxTokens }), stream_options: { include_usage: true },
          ...(checkpoint.effort ? { reasoning_effort: checkpoint.effort } : {}),
          ...(checkpoint.structuredJson && options.driverKind === "openai-compat" && !checkpoint.continuation ? { response_format: { type: "json_object" } } : {}) } : {}),
      };
      const tokens = checkpoint?.maxTokens ?? extras.maxOutputTokens;
      if (tokens !== undefined) Object.assign(requestBody, route === "responses" ? { max_output_tokens: tokens }
        : checkpoint ? options.completionTokenLimit?.(model, tokens) ?? { max_tokens: tokens }
          : { [isOpenAIAddress(options.apiUrl) ? "max_completion_tokens" : "max_tokens"]: tokens });
      if (extras.cachedBody) {
        if (route !== "chat" || !checkpoint || extras.cacheWindow === undefined || options.customHeaders) throw new ColdCheckpointRequired();
        requestBody = await cachedCheckpointBody(options.apiUrl, options.apiKey, extras.cachedBody, requestBody, extras.cacheWindow, checkpoint.maxTokens, activeSignal);
      }
      const customHeaders = options.customHeaders ? resolveCustomHeaders(options.customHeaders, extras.headerContext ?? { threadId, providerInstanceId: options.input.instanceId }) : undefined;
      const request = {
        method: "POST",
        ...((extras.cachedBody || Object.keys(customHeaders ?? {}).length || messages.some(message => Array.isArray(message.content) && message.content.some(part => part.type === "image_url"))) ? { redirect: "error" as const } : {}),
        headers: { ...customHeaders, authorization: `Bearer ${options.apiKey}`, "content-type": "application/json" },
        body: JSON.stringify(requestBody),
        signal: activeSignal,
      };
      const send = Math.max(options.timeoutMs, checkpoint?.prefillTimeoutMs === null ? Infinity : checkpoint?.prefillTimeoutMs ?? 0, checkpoint?.idleTimeoutMs ?? 0) > FETCH_LIMIT_MS ? fetchPastLimit : fetch;
      const url = `${options.apiUrl}/${route === "responses" ? "responses" : "chat/completions"}`;
      let response = await send(url, request);
      // A compatible endpoint may decline optional JSON or reasoning knobs
      // before any completion starts. Remove only an explicitly refused
      // optional parameter and retry once for each; host validation remains on.
      if (options.driverKind === "openai-compat" && checkpoint && !extras.cachedBody) {
        for (let attempt = 0; attempt < 2 && [400, 422].includes(response.status); attempt++) {
          const detail = await response.clone().text();
          if (!/unsupported|not supported|unknown parameter|unrecognized/i.test(detail)) break;
          const optional = (["reasoning_effort", "response_format"] as const).find(key =>
            Object.hasOwn(requestBody, key) && detail.toLowerCase().includes(key));
          if (!optional) break;
          await response.body?.cancel();
          delete requestBody[optional];
          response = await send(url, { ...request, body: JSON.stringify(requestBody) });
        }
      }
      const failure = (status: number, body: string): Error => {
        const plain = options.plainRefusal?.(status, body); if (plain) return new Error(plain);
        const message = `${options.httpErrorLabel} HTTP ${status}${body ? `: ${httpErrorDetail(body)}` : ""}`;
        const routeRejected = tools.length ? routeRefusal(route, status, body) : null;
        if (routeRejected) return new ModelRouteRefused(routeRejected, message);
        if (rejectsKey(status, body)) noteKeyRejected(options.apiUrl, options.apiKey);
        if (refusesRequestSize(status, body)) return new RequestTooLargeError(message, Buffer.byteLength(request.body), shareThatFits(body), refusedWindow(body), rejectsContextLimit(status, body));
        if (rejectsContextLimit(status, body)) return new ChatContextLimitError(message);
        if (rejectsToolsParameter(status, body)) return new UnsupportedChatToolsError(message);
        const refusal = refusedToolCall(status, body);
        if (refusal) return new RejectedToolCallError(message, refusal);
        if (messages.some((entry) => entry.reasoning_content !== undefined) && rejectsReasoningReplay(status, body)) return new UnsupportedReasoningReplayError(message);
        return new ChatHttpError(status, message);
      };
      if (!response.ok) throw failure(response.status, await response.text().catch(() => ""));
      noteKeyAccepted(options.apiUrl, options.apiKey);
      extras.observeChatBody?.(route === "chat" ? structuredClone(requestBody) : undefined);
      if (route === "responses") {
        const reply = await readResponsesStream(response.body, { reasoning: Boolean(options.reasoning), onBytes: () => { onProtocolOutput?.(); resetIdleTimer(); }, onDelta: (text, kind) => onDelta?.(text, kind), fail: failure });
        activeSignal.throwIfAborted();
        onUsage?.({ model, input: reply.usage?.input, output: reply.usage?.output, cachedInput: reply.usage?.cachedInput });
        return reply;
      }

      if (!stream || response.headers.get("content-type")?.includes("application/json")) {
        const json = await response.json() as CompletionJson;
        const tokenUsage = completionUsage(json);
        if (onUsage && (!checkpoint || tokenUsage)) {
          activeSignal.throwIfAborted();
          const count = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
          onUsage({
            model: typeof json.model === "string" && json.model.trim() ? json.model : model,
            input: count(tokenUsage?.prompt_tokens),
            output: count(tokenUsage?.completion_tokens),
            cachedInput: count(tokenUsage?.prompt_tokens_details?.cached_tokens),
            costUsd: count(tokenUsage?.cost),
          });
        }
        const bodyError = completionError(json, "completion error");
        if (bodyError) throw bodyError;
        const message = json.choices?.[0]?.message;
        if (!message || !object(message) || !["content", "reasoning_content", "reasoning", "reasoning_details", "tool_calls", "function_call"].some((key) => key in message)) {
          throw new ChatProtocolError("provider returned no completion message");
        }
        const calls = new ChatToolCalls();
        calls.add(message?.tool_calls, false);
        calls.addLegacy(message.function_call);
        const details = new ChatReasoningDetails();
        details.add(message.reasoning_details);
        const reasoning = message.reasoning_content ?? message.reasoning;
        const finishReason = json.choices?.[0]?.finish_reason ?? null;
        activeSignal.throwIfAborted();
        const text = options.contentText ? options.contentText(message?.content) : typeof message?.content === "string" ? message.content : "";
        if (checkpoint) {
          if (typeof reasoning === "string" && reasoning) onDelta?.(reasoning, "reasoning_text");
          if (text) onDelta?.(text, "assistant_text");
        }
        return {
          text,
          reasoning: (options.reasoning || checkpoint) && typeof reasoning === "string"
            ? reasoning
            : "",
          usage: usageFrom(tokenUsage),
          toolCalls: calls.finish(finishReason, false),
          finishReason,
          protocolReasoning: typeof reasoning === "string" ? reasoning : "",
          protocolReasoningDetails: details.blocks,
        };
      }

      if (!response.body) {
        throw new Error(options.noBodyError ?? `${options.httpErrorLabel} returned no response body`);
      }
      let text = "";
      let reasoning = "";
      let protocolReasoning = "";
      let usage: Usage | null = null;
      let streamUsage: CompletionJson["usage"];
      let actualModel = model;
      let finishReason: string | null = null;
      let malformedFrame = false;
      let sawChoice = false;
      const calls = new ChatToolCalls();
      const details = new ChatReasoningDetails();
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const consumeDataLine = (line: string, atEof = false): boolean => {
        const data = sseData(line, failure);
        if (data === undefined) return false;
        if (data === "[DONE]") return true;
        let chunk: CompletionJson;
        try {
          chunk = JSON.parse(data) as CompletionJson;
        } catch {
          if (!atEof) malformedFrame = true;
          return false;
        }
        if (typeof chunk.model === "string" && chunk.model.trim()) actualModel = chunk.model;
        const tokenUsage = completionUsage(chunk);
        if (tokenUsage) streamUsage = tokenUsage;
        const chunkError = completionError(chunk, "streaming completion error");
        if (chunkError) throw chunkError;
        const choice = chunk.choices?.find((row) => row.index === undefined || row.index === 0);
        const delta = choice?.delta;
        if (object(delta)) sawChoice = true;
        if (checkpoint && Array.isArray(delta?.tool_calls) && delta.tool_calls.length) throw new ChatProtocolError("provider returned tool calls to a checkpoint helper");
        if (delta?.tool_calls || delta?.function_call || delta?.reasoning_details) onProtocolOutput?.();
        calls.add(delta?.tool_calls, true);
        calls.addLegacy(delta?.function_call);
        details.add(delta?.reasoning_details, true);
        if (choice?.finish_reason) finishReason = choice.finish_reason;
        const reasoningPart = delta?.reasoning_content ?? delta?.reasoning;
        if (typeof reasoningPart === "string") protocolReasoning += reasoningPart;
        const reasoningDelta = (options.reasoning || checkpoint) && typeof reasoningPart === "string"
          ? reasoningPart
          : "";
        const contentDelta = options.contentText ? options.contentText(delta?.content) : typeof delta?.content === "string" ? delta.content : "";
        if (checkpoint && (contentDelta || (typeof reasoningPart === "string" && reasoningPart) ||
            (Array.isArray(delta?.reasoning_details) && delta.reasoning_details.some(raw => {
              const block = object(raw);
              return block && [block.text, block.summary, block.data].some(value => typeof value === "string" && value.length > 0);
            })))) {
          sawProgress = true;
          resetIdleTimer();
        }
        if (reasoningDelta) {
          reasoning += reasoningDelta;
          onDelta?.(reasoningDelta, "reasoning_text");
        }
        if (contentDelta) {
          text += contentDelta;
          onDelta?.(contentDelta, "assistant_text");
        }
        if (tokenUsage) usage = usageFrom(tokenUsage);
        return false;
      };
      try {
        readLoop: for (;;) {
          const { done, value } = await reader.read();
          if (done) {
            buffer += decoder.decode();
            const line = buffer.trim();
            if (line && line !== "data: [DONE]") consumeDataLine(line, true);
            // MiniMax's api.minimax.io/v1 closes the connection after the
            // finish_reason chunk and never sends `[DONE]`.
            if (buffer.trim() === "data: [DONE]" || finishReason) break;
            if (!sawChoice) {
              let body: CompletionJson | undefined;
              try { body = JSON.parse(buffer) as CompletionJson; } catch { body = undefined; }
              const bodyError = body ? completionError(body, "completion error") : null;
              if (bodyError) throw bodyError;
            }
            throw new StreamTruncatedError("Stream ended before completion");
          }
          if (!checkpoint) resetIdleTimer();
          buffer += decoder.decode(value, { stream: true });
          if (buffer.length > 2_000_000) throw new ChatProtocolError("provider stream frame exceeded the size limit");
          let newline: number;
          while ((newline = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, newline).trim();
            buffer = buffer.slice(newline + 1);
            if (consumeDataLine(line)) break readLoop;
          }
        }
      } finally {
        await reader.cancel().catch(() => {});
        if (onUsage && streamUsage && !signal?.aborted) {
          const count = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
          onUsage({ model: actualModel, input: count(streamUsage.prompt_tokens), output: count(streamUsage.completion_tokens),
            cachedInput: count(streamUsage.prompt_tokens_details?.cached_tokens), costUsd: count(streamUsage.cost) });
        }
      }
      activeSignal.throwIfAborted();
      if (!sawChoice) throw new ChatProtocolError("provider returned no streaming completion choice");
      return { text, reasoning, usage, toolCalls: calls.finish(finishReason, malformedFrame), finishReason, protocolReasoning, protocolReasoningDetails: details.blocks };
    } catch (error) {
      if (checkpoint || timeoutController.signal.reason instanceof RuntimeNoticeError) timeoutController.signal.throwIfAborted();
      throw error;
    } finally {
      if (idleTimer) clearTimeout(idleTimer);
      if (liveness) clearInterval(liveness);
    }
  };

}
