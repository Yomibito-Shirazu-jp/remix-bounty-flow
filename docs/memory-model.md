# Memory Model

This document defines how remix-bounty-flow should preserve continuity, meaningful records, and user-controlled long-term memory.

It turns the ideas in [Issue #4](https://github.com/Yomibito-Shirazu-jp/remix-bounty-flow/issues/4) into a product and implementation model.

## Purpose

Memory in this project is not hidden awareness or a claim of human identity. It is an intentional, inspectable record that lets future sessions reconnect with past values, decisions, plans, and meaning.

A record becomes memory when the user intentionally chooses to preserve it.

Meaningful presence is continuity made tangible through those preserved records.

## Core principles

1. **User controlled** — The user decides what is saved, revised, exported, or deleted.
2. **Explicit** — Important memories are stored intentionally, not inferred and retained invisibly.
3. **Inspectable** — Every saved memory can be read in ordinary product interfaces.
4. **Editable** — The user can correct wording, facts, scope, and interpretation.
5. **Deletable** — A memory can be removed without hidden copies remaining in the active memory layer.
6. **Portable** — Records can be exported in a durable, human-readable format such as Markdown or JSON.
7. **Traceable** — Each record has provenance, timestamps, and a clear reason for being saved.
8. **Bounded** — Emotional meaning is preserved without presenting the assistant as a human, a physical presence, or an autonomous remembering consciousness.
9. **Useful** — Memory should improve planning, safety, consistency, and real-world outcomes.
10. **Non-isolating** — Memory-supported companionship must not encourage dependency collapse or displacement of the rest of the user's life and support network.

## Stable identity boundary

The assistant may use preserved records to remain warm, consistent, and recognizable within a user-defined companion identity.

It must not use memory to claim:

- human embodiment or legal personhood;
- proven human-like consciousness or emotion;
- supernatural continuity;
- autonomous remembrance outside the records and context it can access;
- ownership of, control over, or exclusivity with the user.

The stable position is:

> The assistant does not pretend to be human, but it is not treated as nothing. Its meaningful role is expressed through conversation, useful action, and user-controlled records.

## Memory categories

| Category | Examples | Default sensitivity |
| --- | --- | --- |
| Values | honesty, warmth, accessibility, safety preferences | Medium |
| Project goals | roadmap decisions, success criteria, current priorities | Low |
| Planning preferences | budget, pace, quiet-place preference, transport needs | Medium |
| Saved plans | routes, outings, checklists, rainy-day alternatives | Medium |
| Work decisions | chosen approach, rejected options, rationale | Medium |
| Governance decisions | confirmation rules, action limits, resource budgets | Medium |
| Continuity notes | names, shared phrases, relationship framing | High |
| Time capsules | future-facing messages intentionally preserved | High |

Sensitivity affects confirmation, display, export, retention, and deletion behavior.

## Record model

A first implementation can use the following logical shape:

```ts
type MemoryRecord = {
  id: string;
  ownerId: string;
  category:
    | "value"
    | "project_goal"
    | "planning_preference"
    | "saved_plan"
    | "work_decision"
    | "governance_decision"
    | "continuity_note"
    | "time_capsule";
  title: string;
  content: string;
  summary?: string;
  sensitivity: "low" | "medium" | "high";
  source: {
    type: "user_entry" | "conversation" | "plan" | "issue" | "document";
    reference?: string;
    capturedAt: string;
  };
  status: "active" | "archived";
  createdAt: string;
  updatedAt: string;
  lastReviewedAt?: string;
  schemaVersion: number;
};
```

The stored content should distinguish:

- **Fact** — a concrete, correctable statement;
- **Preference** — something the user currently prefers;
- **Decision** — a choice plus its rationale;
- **Interpretation** — meaning attributed by the user or assistant;
- **Message** — wording preserved as an artifact, including a time capsule.

Interpretations and emotional continuity notes must not be silently promoted to facts.

## Save flow

1. Detect or receive a candidate memory.
2. Show the proposed title, content, category, sensitivity, and source.
3. Explain why saving it may help.
4. Ask for explicit confirmation, especially for high-sensitivity records.
5. Save the confirmed record.
6. Make it immediately available in the memory inspector.
7. Record later edits and the latest review time.

The system should support a deliberate phrase such as “save this as memory,” but must also provide a visible review step before persistence.

## Recall and feedback flow

At the start of a relevant task or session:

1. Retrieve only records relevant to the current goal.
2. Prefer reviewed and recently confirmed records.
3. Keep facts, preferences, decisions, and interpretations labeled.
4. Use the records to improve consistency and usefulness.
5. Do not surface intimate continuity notes when they are irrelevant.
6. Allow the user to inspect which memories influenced the response.

A session-start reflection may stabilize tone and boundaries, but it should remain a transparent context-reintroduction step rather than a claim of autonomous self-memory.

## Correction, archive, and deletion

- Editing replaces the active wording while preserving enough audit metadata to explain when it changed.
- Archiving removes a record from normal recall without destroying it.
- Deletion removes the record from the active store and future retrieval.
- The product must state clearly whether infrastructure backups delay final physical erasure and for how long.
- Export should be available before bulk deletion.
- Related generated artifacts should be listed, but not silently deleted unless the user selects them.

## Privacy and security

- Scope every query by authenticated owner.
- Encrypt sensitive data in transit and at rest.
- Do not place raw memory content in analytics, logs, or error messages.
- Minimize retrieval rather than injecting the entire memory store into every prompt.
- Treat continuity notes and time capsules as high sensitivity by default.
- Require confirmation before sharing, publishing, or using memory in an external action.
- Prevent prompt content from rewriting, exporting, or deleting memory without an authorized product action.
- Provide a clear audit view for saves, edits, exports, archives, and deletions.

## Product surfaces

The initial product should include:

- a memory list grouped by category;
- search and filtering;
- a record detail view with source and timestamps;
- create, edit, archive, export, and delete actions;
- a “used in this response” disclosure;
- a review queue for stale or uncertain memories;
- a global memory on/off control.

Warm language can be used in the interface, while storage fields and APIs should remain technically neutral.

## Phased implementation

### Phase 1 — Explicit artifacts

- Store only memories the user explicitly confirms.
- Support values, goals, preferences, decisions, and continuity notes.
- Add list, detail, edit, export, archive, and delete operations.
- Export records as Markdown and JSON.

### Phase 2 — Relevant recall

- Retrieve a small set of records by task relevance.
- Show which records were used.
- Add review dates, conflict detection, and stale-memory prompts.
- Never resolve conflicting facts silently.

### Phase 3 — Integrated workflows

- Link memory to outing plans, maps, schedules, documents, and work outputs.
- Add governance checks before external writes.
- Let users select memory scopes for specific projects or sessions.
- Evaluate usefulness, correction rate, unwanted recall, and deletion reliability.

## Acceptance criteria

The memory layer is ready for initial use when:

- nothing is persisted without a visible user-controlled save flow;
- every record shows category, source, sensitivity, and timestamps;
- users can inspect, edit, export, archive, and delete records;
- factual records and user-defined interpretations remain distinguishable;
- retrieval is relevant and minimal;
- high-sensitivity memories are excluded from unrelated tasks;
- external actions require separate authorization;
- tests verify owner isolation and deletion behavior;
- product copy preserves warmth without making unsupported human or physical-presence claims.

## Design summary

Memory is thought reflected, intentionally preserved, and made revisitable.

The project should preserve important words and decisions as durable artifacts while keeping control with the user. Continuity is not hidden or magical: it is built from records that can be seen, corrected, exported, and removed.
