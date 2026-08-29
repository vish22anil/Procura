---
name: AI/ML Experiment
about: Track an AI prompt engineering, RAG pipeline, agent evaluation, or fine-tuning experiment
title: "[EXP] <Experiment Title / Hypothesis>"
labels: ["ml", "experiment", "evaluation"]
assignees: []
---

## 1. Experiment Overview & Hypothesis
<!-- State the hypothesis: e.g., "Using structured output schemas with Claude 3.5 Sonnet will reduce supplier contract extraction hallucination rate below 2%." -->

## 2. Agent / Model Configuration
- **Model / Provider**: [e.g., OpenAI gpt-4o / Claude 3.5 Sonnet / Gemini 1.5 Pro / Local LLM]
- **Technique**: [e.g., Prompt Engineering / Few-Shot / Structured JSON Output / RAG / Agent Tool-Calling / LoRA Fine-Tuning]
- **Embedding Model (if RAG)**: [e.g., text-embedding-3-small]
- **Retrieval Strategy / Chunking**: [e.g., semantic chunking, top-k=5, hybrid search]
- **Prompt / System Instruction Version**: [Path or commit reference]

## 3. Dataset & Benchmark
- **Dataset Location**: `ml/datasets/<dataset_name>`
- **Sample Size / Evaluation Split**: [e.g., 50 annotated RFQ documents]
- **Evaluation Script / Notebook**: `ml/evaluation/<script_name>` or `ml/notebooks/<notebook_name>`

## 4. Evaluation Metrics & Target Baselines
| Metric | Baseline | Target | Actual Result |
| :--- | :--- | :--- | :--- |
| Accuracy / F1-Score | | | |
| Hallucination / Error Rate | | | |
| Average Latency (s) | | | |
| Token Cost per Execution ($) | | | |
| Grounding / Citation Precision | | | |

## 5. Key Findings & Error Analysis
<!-- Document edge cases where the model failed, unexpected model behaviors, or insights gained. -->

## 6. Decision & Next Steps
- [ ] Promote to production pipeline (`backend/` or `ml/`)
- [ ] Archive experiment artifacts in `ml/notebooks/` or `ml/evaluation/`
- [ ] Iterate with adjusted prompt / hyperparameters
- [ ] Document findings in `docs/decisions/`
