import type { RoutineRequestSnapshot, RoutineRequestSchedule } from "../shared/routine-request.ts";
import type { Routine, RoutineInput, RoutineSchedule } from "./routines.ts";
import { redactSecretsInText } from "./redact.ts";
import { storedSnapshotSchema } from "./routine-request-schemas.ts";

export function routineSnapshot(routine: Routine): RoutineRequestSnapshot | undefined {
  if (routine.attachments?.length) return undefined;
  if (redactSecretsInText(routine.name) !== routine.name || redactSecretsInText(routine.prompt) !== routine.prompt) return undefined;
  const snapshot: RoutineRequestSnapshot = {
    name: routine.name,
    instructions: routine.prompt,
    schedule: requestSchedule(routine.schedule),
    runOn: routine.runOn,
    ...(routine.modelSelection ? { modelSelection: routine.modelSelection } : {}),
    durationMinutes: routine.durationMinutes,
    ...(routine.timeoutMinutes === undefined ? {} : { timeoutMinutes: routine.timeoutMinutes }),
    ...(routine.continuity ? { continuity: true } : {}),
    ...(routine.sameConversation ? { sameConversation: true } : {}),
    ...(routine.overlap === "queue" ? { overlap: "queue" as const } : {}),
    ...(routine.runOnStartup ? { runOnStartup: true } : {}),
    enabled: routine.enabled,
    ...(routine.target === "room-goal" ? { target: "room-goal" as const } : {}),
    ...(routine.groupId ? { groupId: routine.groupId } : {}),
    ...(routine.resultsThreadId ? { resultsThreadId: routine.resultsThreadId } : {}),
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
