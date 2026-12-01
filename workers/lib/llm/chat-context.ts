import type { UIMessage } from "ai";

const MAX_COMPLETED_TURNS = 8;
const MAX_MODEL_MESSAGES = 20;
const MAX_CONTEXT_CHARS = 40_000;

/**
 * Build a bounded, turn-aware context from the durable UI transcript.
 *
 * A trailing run of user messages without an assistant reply is treated as
 * unsatisfied/stale input from a desynchronized client. Keep only its newest
 * message so an old request cannot hijack the next turn. Completed turns keep
 * their assistant messages and tool parts intact.
 */
export function buildChatModelContext(messages: readonly UIMessage[]): UIMessage[] {
  const completedTurns: UIMessage[][] = [];
  let pendingUser: UIMessage | null = null;

  for (const message of messages) {
    if (message.role === "user") {
      // A later user send supersedes older unanswered client-side history.
      pendingUser = message;
      continue;
    }

    if (message.role === "assistant") {
      if (pendingUser) {
        completedTurns.push([pendingUser, message]);
        pendingUser = null;
      } else if (completedTurns.length > 0) {
        // Preserve additional assistant/tool-continuation messages belonging
        // to the most recently completed user turn.
        completedTurns[completedTurns.length - 1].push(message);
      }
    }
  }

  const candidates = [
    ...completedTurns.slice(-MAX_COMPLETED_TURNS).flat(),
    ...(pendingUser ? [pendingUser] : []),
  ];

  const selected: UIMessage[] = [];
  let totalChars = 0;

  for (let index = candidates.length - 1; index >= 0; index--) {
    const message = candidates[index];
    let size = 0;
    try {
      size = JSON.stringify(message).length;
    } catch {
      // UIMessage values should be JSON-safe. Skip malformed persisted rows.
      continue;
    }

    if (selected.length >= MAX_MODEL_MESSAGES) break;
    // Always retain the newest message, even when that one message alone is
    // larger than the context budget.
    if (selected.length > 0 && totalChars + size > MAX_CONTEXT_CHARS) break;

    selected.unshift(message);
    totalChars += size;
  }

  return selected;
}
