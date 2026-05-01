# Architecture — OpenClaw Code Pipeline

## System Overview

A multi-agent code quality pipeline that analyzes codebases for security, quality, performance, and test coverage using AI-powered reasoning chains.

## Execution Model

```
┌──────────────────────────────────────────────────────────┐
│                    Pipeline Engine                         │
│                                                            │
│  Phase 1 (Parallel)          Phase 2 (Sequential)         │
│  ┌────────────────────┐      ┌────────────────────┐      │
│  │ Security Scanner   │──────▶│ Test Coverage      │      │
│  │ Code Quality       │──┐   │ (uses Phase 1      │      │
│  │ Performance        │──┤   │  results as input)  │      │
│  └────────────────────┘  │   └────────────────────┘      │
│                          │                                 │
│  SharedContext ◀──────────┘   Phase 3: Aggregation         │
│  (data flow)                  Weighted score combination   │
└──────────────────────────────────────────────────────────┘
```

## Model Strategy

| Role | Model | Reason |
|------|-------|--------|
| Primary | MiMo-v2.5-pro | Best structured reasoning for code analysis |
| Fallback 1 | Claude Sonnet | Strong NL fallback for complex explanations |
| Fallback 2 | DeepSeek-V3 | Cost-effective for high-volume runs |

## Reasoning Chain Architecture

Each agent uses multi-layer reasoning:

```
Input → Layer 1 (Detection) → Layer 2 (Analysis) → Layer 3 (Prioritization) → [Layer 4 (Remediation)] → Output
```

- **Security Scanner**: 4 layers (static patterns → data flow → risk scoring → remediation)
- **Code Quality**: 3 layers (complexity → patterns → prioritization)
- **Performance**: 3 layers (runtime → bundle → critical path)
- **Test Coverage**: 3 layers (gaps → quality → stub generation)

## Shared Context

Agents communicate through `SharedContext`:
- `set(key, value)` — Store findings for downstream agents
- `get<T>(key)` — Retrieve cross-agent data
- `addResult(result)` — Append analysis results
- `withLock(fn)` — Thread-safe critical sections

## Quality Gates

| Gate | Threshold | Description |
|------|-----------|-------------|
| Minimum Score | ≥ 60 | Overall weighted score |
| Critical Issues | ≤ 10 | Error-severity findings |
| Duration | ≤ 180s | Total pipeline time |
| Agent Completion | ≥ 3 | Minimum agents completed |
