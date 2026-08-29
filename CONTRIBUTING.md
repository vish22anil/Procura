# Contributing to Procura

Thank you for contributing to **Procura** — an enterprise-grade, production-oriented AI procurement intelligence platform.

This guide outlines our team development protocols, branch naming conventions, commit formats, pull request standards, testing rigor, and documentation practices. These standards ensure smooth, rapid, and conflict-free collaboration between our two-developer engineering team during the hackathon and beyond.

---

## Table of Contents

1. [Development Philosophy](#1-development-philosophy)
2. [Issue-First Development](#2-issue-first-development)
3. [Branching Strategy & Naming Conventions](#3-branching-strategy--naming-conventions)
4. [Commit Message Conventions](#4-commit-message-conventions)
5. [Pull Request (PR) Workflow](#5-pull-request-pr-workflow)
6. [Code Review Protocol](#6-code-review-protocol)
7. [Testing Expectations](#7-testing-expectations)
8. [Documentation Expectations](#8-documentation-expectations)
9. [Security & Secret Hygiene](#9-security--secret-hygiene)

---

## 1. Development Philosophy

- **Small, Incremental Commits**: Avoid mega-PRs. Ship small, cohesive units of work that can be reviewed in under 10 minutes.
- **Traceability & Grounding**: Every AI agent action or recommendation must provide verifiable citations back to source procurement documents.
- **Strict Separation of Concerns**: Maintain clean boundaries between `backend/`, `frontend/`, `ml/`, `docs/`, and `tests/`.
- **Zero Mocking of Core Logic**: When implementing features, prefer realistic unit and integration tests over brittle, hollow mocks.

---

## 2. Issue-First Development

Every non-trivial modification, feature implementation, bug fix, or ML evaluation experiment begins with a GitHub Issue.

1. **Pick or Create an Issue**: Before writing code, ensure a corresponding issue exists using the appropriate template:
   - `[FEAT]` for new capabilities and architectural expansions (`.github/ISSUE_TEMPLATE/feature_request.md`).
   - `[BUG]` for defects, regressions, or unexpected agent outputs (`.github/ISSUE_TEMPLATE/bug_report.md`).
   - `[RESEARCH]` for architectural investigations and vendor evaluations (`.github/ISSUE_TEMPLATE/research_task.md`).
   - `[EXP]` for AI/ML prompt optimizations, evals, and pipeline benchmarks (`.github/ISSUE_TEMPLATE/ai_experiment.md`).
2. **Assign & Status**: Assign yourself to the issue before starting work to avoid dual-developer collision.
3. **Reference in Branches and PRs**: Always link the issue number in branch names and commit descriptions.

---

## 3. Branching Strategy & Naming Conventions

All development occurs on short-lived feature branches cut from `main`. Direct pushes to `main` are strictly prohibited.

### Branch Naming Scheme
Format: `<type>/<issue-number>-<short-description>`

| Type | Purpose | Example |
| :--- | :--- | :--- |
| `feat/` | New user-facing or platform functionality | `feat/12-rfq-parser-service` |
| `fix/` | Bug fixes or regression remedies | `fix/24-vector-dimension-mismatch` |
| `ml/` | ML pipeline, prompts, embeddings, or agent eval | `ml/08-contract-risk-scoring` |
| `docs/` | Documentation, architecture diagrams, ADRs | `docs/03-system-architecture-guide` |
| `refactor/` | Code refactoring without behavior modification | `refactor/17-database-session-manager` |
| `test/` | Adding or improving test coverage | `test/31-supplier-evaluation-tests` |
| `chore/` | Tooling, dependency updates, CI/CD tweaks | `chore/02-setup-github-actions` |

---

## 4. Commit Message Conventions

We enforce [Conventional Commits](https://www.conventionalcommits.org/) (v1.0.0) format to maintain an automated, readable changelog.

### Format
```text
<type>(<scope>): <short imperative summary>

[optional detailed body]

[optional footer(s) / issue reference]
```

### Supported Types
- `feat`: Introduces a new feature or capability.
- `fix`: Patches a bug or resolves an unexpected error.
- `docs`: Documentation-only updates (`docs/`, `README.md`, etc.).
- `refactor`: Code adjustments that neither fix a bug nor add a feature.
- `perf`: Code optimizations that improve execution speed or memory footprint.
- `test`: Adding missing tests or correcting existing tests.
- `chore`: Maintenance tasks, config changes, build scripts.
- `ml`: Prompt adjustments, dataset updates, eval benchmark scripts.

### Examples
```text
feat(backend): implement multi-vendor RFQ extraction endpoint (#14)
fix(ml): resolve token limit overflow in contract summarizer (#28)
docs(architecture): add sequence diagram for agent consensus (#09)
```

---

## 5. Pull Request (PR) Workflow

1. **Keep PRs Focused**: Each PR should address a single issue. Avoid bundling unrelated fixes or cleanup tasks.
2. **Use PR Template**: The `.github/pull_request_template.md` is populated automatically. Complete all sections (Summary, Related Issue, Changes, Technical Notes, Testing, Checklist).
3. **Link Issues**: Use GitHub keywords (`Closes #<id>`, `Fixes #<id>`) so issues close automatically upon merge.
4. **Self-Review First**: Diff your own PR before requesting review. Look for leftover debug statements, formatting glitches, or untracked test files.
5. **Squash and Merge**: Use "Squash and Merge" with a descriptive conventional commit title upon approval.

---

## 6. Code Review Protocol

With a two-developer agile setup, code reviews are the primary quality and knowledge-sharing gate:

- **Review Turnaround**: Reviews should be prioritized and addressed within 30–45 minutes during active sprint windows.
- **Approval Requirement**: Every PR requires **at least 1 peer approval** before merging to `main`.
- **Review Criteria**:
  - Does the implementation satisfy the acceptance criteria?
  - Are edge cases (null responses, LLM rate limits, network timeouts) gracefully handled?
  - Are tests provided and passing?
  - Is sensitive configuration kept in `.env.example` placeholders only?
- **Constructive Communication**: Use standard review conventions (e.g., `[blocking]`, `[nit]`, `[question]`).

---

## 7. Testing Expectations

All production code must be accompanied by relevant test suites in the `tests/` directory:

- **Backend / API**:
  - Unit tests for service layer, data validation models, and business logic.
  - Integration tests for database queries and API endpoints using test fixtures.
- **Frontend**:
  - Unit tests for utility functions, state reducers, and core data formatting logic.
  - Component integration tests for key user interaction flows.
- **ML / AI Agents**:
  - Deterministic evaluation tests against baseline datasets in `ml/datasets/`.
  - Schema conformity tests asserting that LLM outputs strictly follow required structured JSON schemas.
  - Guardrail and ground-truth validation checks.

---

## 8. Documentation Expectations

Code and documentation evolve together:

- **Architectural Changes**: Record substantial architectural decisions in `docs/decisions/` using Architecture Decision Records (ADR format: `ADR-XXX-<title>.md`).
- **API Endpoints**: Document request/response schemas and authentication requirements in `docs/api/`.
- **System Diagrams**: Place updated sequence and component diagrams in `docs/architecture/`.
- **README Updates**: Keep `README.md` updated as features progress from "In Development" to implemented.

---

## 9. Security & Secret Hygiene

- **No Secrets in Git**: Never commit `.env`, API keys, private keys, or passwords.
- **Template Maintenance**: If you introduce a new environment variable, immediately update `.env.example` with a dummy placeholder and a comment explaining its purpose.
- **Pre-Commit Verification**: Run a status check before pushing to ensure no sensitive files are staged.
