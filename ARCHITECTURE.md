# Architecture

```
React client ── HTTPS REST ── Express ── PostgreSQL
      │                          │          users, matches, balls,
      └──── WebSocket hub ◀──────┘          predictions, chat
                                 │
                       3-second simulator
                                 └── async Gemini commentary
```

## Data and flow
- users: unique email, bcrypt password hash, role; JWT contains user id, role is read from DB on protected requests. Signup always creates fan. Admin seeded only from server environment.
- matches: JSON state including innings, legal deliveries, runs, wickets, batting totals, monotonic seq, recent innings history.
- balls: (match_id, seq) primary key, delivery JSON. Every tick locks match row, writes delivery and state, scores completed over predictions, commits, then broadcasts. AI commentary is generated asynchronously after commit and sent as a separate update.
- predictions: unique (user_id, match_id, innings, over_no), bucket and points. Transaction locks match row while checking over lock. Exact 10; next bucket 3; others 0. Predictions cleared at end of second innings for next loop.
- chat: persisted messages, per-user in-memory sliding window (5 per 10s), basic filter plus optional AI moderation. Chat broadcast after insert.

## Walkthrough
Reconnect: client tracks last applied seq, reconnects with since. Server queries ordered rows, buffers broadcasts during replay, sends replay then buffered events, client ignores duplicate seq. Initial snapshot and feed are fetched separately; next live ball refreshes state. A server crash between commit and broadcast requires reconnect or polling to recover; add heartbeat and periodic reconciliation for production.

Grounding: Ask reads persisted match state, supports a small set of score/top scorer questions using deterministic code, and refuses others. Commentary prompt receives only ball facts, with deterministic fallback; AI may still hallucinate and should be validated before production. No model output is used to calculate scores.

100,000 fans: single process socket fanout, DB writes and AI quota become bottlenecks. Add Redis pub/sub with one elected simulator, multiple stateless hubs, backpressure and slow-client disconnect, cached snapshots, rate limits in Redis, durable event/outbox delivery and load tests. Current implementation is single instance, not horizontally scalable. Add auth rate limits, stronger validation, monitoring, retention and security review before public production use.
