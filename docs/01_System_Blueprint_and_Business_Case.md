# SupportAI Hub — System Blueprint & Business Case

## 1. Domain Problem & Solution Overview
- **Problem:** Customer support teams drown in repetitive FAQ inquiries (password resets, CSV exports, billing dates) while urgent or angry customer tickets wait in the same queue.
- **Solution:** **SupportAI Hub** is a 100% free, self-hosted, bilingual (Arabic/English) AI Customer Support Triage & Auto-Reply platform combining a real SaaS Web Portal (**React + Vite + Tailwind**) with **n8n** orchestration, **Google Gemini** (`gemini-3.5-flash-lite` + `gemini-embedding-001`), and **PostgreSQL + pgvector**.
- **Key Architectural Principle (Chat vs Ticket Separation):**
  - **Live AI Chat:** Handles routine questions immediately using RAG + `Postgres Chat Memory`. Only creates a formal support ticket if escalated (low confidence, financial/refund request, angry sentiment, or prompt injection).
  - **Ticket Submission Form:** Always logs formal support requests with a tracking ID (`T-XXXXX`), auto-replying only when confidence >= 0.85 and category is low-risk (`how_to`, `product_info`, `account_access`).

---

## 2. System Architecture Diagram

```mermaid
flowchart LR
    U["Customer (Web Portal / Live Chat)"] -->|"POST /support/ticket or /support/chat"| WH["n8n Webhook Intake (01)"]
    WH --> PII["Mask PII & Detect Prompt Injection"]
    PII --> CLS["Gemini Classifier (Category, Urgency, Sentiment, Language)"]
    CLS --> RAG["RAG Support Agent + Postgres Chat Memory"]
    KB["Dynamic RAG Manager (02) - PDF/TXT/MD Upload"] -->|"Gemini Embeddings"| PGV[("Postgres + pgvector (rag_chunks)")]
    PGV <-->|"help_centre_search Tool"| RAG
    RAG --> DEC["Deterministic Guardrails & Decision"]
    DEC -->|"WebChat & Safe Auto-Reply"| U
    DEC -->|"Ticket Form OR Escalated Chat"| DB[("Postgres (tickets & audit_logs)")]
    DB --> HITL["Support Inbox UI (Approve / Edit / Reject)"]
    SLA["Operations & SLA Monitor (03) - Every 30m"] --> DB
```

---

## 3. One-Page Business Case & Adoption Plan

### Target Users & Value Proposition
- **Customers:** Instant 24/7 bilingual answers grounded in official Help Centre documents, plus clear ticket tracking (`T-XXXXX`).
- **Support Agents & Leads:** Zero repetitive FAQ typing; agents focus only on complex, financial, or angry-customer tickets via the Human-in-the-Loop (HITL) Inbox.
- **Cost & Privacy Advantage:** **$0/month** infrastructure using self-hosted Docker (`n8n` + `pgvector/pgvector:pg16`), local PII masking before LLM calls, and free-tier Gemini API.

### Phased Adoption Roadmap
1. **Pilot (Weeks 1–2):** Deploy with Demo Mode + Live n8n in shadow/review mode; upload core FAQ/Policy documents via Dynamic RAG Manager; validate 90%+ classification accuracy on the 40-ticket test set.
2. **Controlled Rollout (Weeks 3–4):** Enable auto-replies for `how_to`, `product_info`, and `account_access` at confidence >= 0.85; keep all `billing`, `technical`, and `angry` tickets in Human Review.
3. **Scaling & Governance (Month 2+):** Add Gmail/Slack adapters to the same `Unified Schema`; review `audit_logs` weekly; run separate Dev vs Live n8n environments before prompt/rule changes.
4. **Adoption Metrics (KPIs):**
   - Auto-resolution rate target: **>= 45%** of routine inquiries.
   - First-response time reduction: **from hours to < 5 seconds** for auto-replied/chat queries.
   - Zero unapproved financial promises or leaked PII in LLM logs.
