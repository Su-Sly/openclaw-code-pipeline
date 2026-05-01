# AGENTS.md — OpenClaw Code Pipeline Agent Configuration

## Pipeline Overview

4 specialized agents orchestrated by a central engine.

```
                    ┌─────────────────────┐
                    │   Pipeline Engine    │
                    │  (mimo-v2.5-pro)    │
                    └─────────┬───────────┘
                              │
            ┌─────────────────┼─────────────────┐
            │                 │                 │
     ┌──────▼──────┐  ┌──────▼──────┐  ┌──────▼──────┐
     │  Security   │  │    Code     │  │ Performance │
     │  Scanner    │  │   Quality   │  │  Analyzer   │
     │ (4 layers)  │  │ (3 layers)  │  │ (3 layers)  │
     └──────┬──────┘  └──────┬──────┘  └──────┬──────┘
            │                 │                 │
            └─────────────────┼─────────────────┘
                              │
                    ┌─────────▼───────────┐
                    │   Test Coverage     │
                    │   (3 layers)        │
                    │ (depends on Phase 1)│
                    └─────────────────────┘
```

## Agent Definitions

### security-scanner
- **Model**: mimo-v2.5-pro (fallback: claude-sonnet-4 → deepseek-v3)
- **Reasoning**: 4-layer chain (static → data flow → risk scoring → remediation)
- **Weight**: 35% of overall score
- **Concurrency**: Independent (Phase 1)

### code-quality
- **Model**: mimo-v2.5-pro (fallback: claude-sonnet-4 → deepseek-v3)
- **Reasoning**: 3-layer chain (complexity → patterns → prioritization)
- **Weight**: 25% of overall score
- **Concurrency**: Independent (Phase 1)

### performance-analyzer
- **Model**: mimo-v2.5-pro (fallback: claude-sonnet-4 → deepseek-v3)
- **Reasoning**: 3-layer chain (runtime → bundle → critical path)
- **Weight**: 20% of overall score
- **Concurrency**: Independent (Phase 1)

### test-coverage
- **Model**: mimo-v2.5-pro (fallback: claude-sonnet-4 → deepseek-v3)
- **Reasoning**: 3-layer chain (gaps → quality → stub generation)
- **Weight**: 20% of overall score
- **Concurrency**: Depends on Phase 1 results (Phase 2)
