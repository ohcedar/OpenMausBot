import type { RoutineRequestSnapshot, RoutineRequestSchedule } from "../shared/routine-request.ts";
import type { Routine, RoutineInput, RoutineSchedule } from "./routines.ts";
import { redactSecretsInText } from "./redact.ts";
import { storedSnapshotSchema } from "./routine-request-schemas.ts";

export function routineSnapshot(routine: Routine, enabledOnly = false): RoutineRequestSnapshot | undefined {
  const name = redactSecretsInText(routine.name), instructions = redactSecretsInText(routine.prompt);
  if (!enabledOnly && (routine.attachments?.length || routine.script || name !== routine.name || instructions !== routine.prompt)) return undefined;
  const snapshot: RoutineRequestSnapshot = {
    name: enabledOnly ? name.slice(0, 80) : name,
    instructions: enabledOnly ? instructions.slice(0, 20_000) : instructions,
    schedule: enabledOnly && routine.schedule.type === "once" ? { type: "once", at: Math.max(0, Math.trunc(routine.schedule.at)) } : requestSchedule(routine.schedule),
    runOn: routine.runOn,
    ...(!enabledOnly && routine.modelSelection ? { modelSelection: routine.modelSelection } : {}),
    durationMinutes: routine.durationMinutes,
    ...(enabledOnly || routine.timeoutMinutes === undefined ? {} : { timeoutMinutes: routine.timeoutMinutes }),
    ...(!enabledOnly && routine.continuity ? { continuity: true } : {}),
    ...(!enabledOnly && routine.sameConversation ? { sameConversation: true } : {}),
    ...(!enabledOnly && routine.overlap === "queue" ? { overlap: "queue" as const } : {}),
    ...(!enabledOnly && routine.runOnStartup ? { runOnStartup: true } : {}),
    enabled: routine.enabled,
    ...(!enabledOnly && routine.target === "room-goal" ? { target: "room-goal" as const } : {}),
    ...(!enabledOnly && routine.groupId ? { groupId: routine.groupId } : {}),
    ...(!enabledOnly && routine.resultsThreadId ? { resultsThreadId: routine.resultsThreadId } : {}),
  };
  return storedSnapshotSchema.safeParse(snapshot).success ? snapshot : undefined;
}

export function restorePatch(before: RoutineRequestSnapshot, schedule: RoutineSchedule): Partial<RoutineInput> {
  return {
    name: before.name,
    prompt: before.instructions,
    runOn: before.runOn,
    modelSelection: before.modelSelection ?? null,
    schedule: schedule.type === "interval"
      ? { ...schedule, weekdays: schedule.weekdays ?? null, window: schedule.window ?? null, endsAt: schedule.endsAt ?? null }
      : schedule,
    durationMinutes: before.durationMinutes,
    timeoutMinutes: before.timeoutMinutes ?? null,
    continuity: before.continuity === true, sameConversation: before.sameConversation === true,
    overlap: before.overlap ?? "skip",
    runOnStartup: before.runOnStartup === true,
    script: null,
  };
}


/** A stored routine's schedule as a request names it: a limit-reset time is the engine's, never part of the request. */
export function requestSchedule(schedule: RoutineSchedule): RoutineRequestSchedule {
  if (schedule.type === "limit_reset") return { type: "limit_reset", engine: schedule.engine, repeat: schedule.repeat };
  if (schedule.type === "interval") {
    return { ...schedule, ...(schedule.weekdays ? { weekdays: [...schedule.weekdays] } : {}), ...(schedule.window ? { window: { ...schedule.window } } : {}) };
  }
  return schedule.type === "daily" ? { ...schedule, weekdays: [...schedule.weekdays] } : { ...schedule };
}
