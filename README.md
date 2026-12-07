# SupportAI Hub — AI Customer Support Triage & Auto-Reply Platform

> **DEPI AI & Automation Capstone Project (#04) — Group 3**  
> An end-to-end, 100% free, self-hosted AI Customer Support platform built with **React + Vite + Tailwind CSS**, **n8n**, **Google Gemini**, **PostgreSQL 16 + pgvector**, and **Gmail**.

---

## Key Features
- **Role-Isolated SaaS UI:**
  - **Customer Portal (`/`):** Ticket submission form (with optional phone & alternative contact), Live AI Chat with conversational memory, magnifier-only ticket status tracking, Night/Light Mode, and a draggable welcome mascot.
  - **Admin Dashboard (`/#admin`, default passcode `123`):** Partitioned Support Inbox (*Pending Review* & *Resolved*), one-click Approve / Edit / Auto-Rejection template, Dynamic RAG Knowledge Base Manager (PDF/TXT/MD/CSV/DOCX), Interactive SVG Monitoring Charts, Permanent Audit Log with clickable customer contact details, and n8n Endpoint Settings.
- **Logical Chat vs. Ticket Separation:**
  - Routine questions in Live Chat are answered immediately via PGVector RAG without creating support tickets.
  - Tickets (`T-XXXXX`) are created only via the Ticket Form or when chat escalates (low confidence, financial request, angry sentiment, or prompt injection).
- **Three Testable Ethics & Security Guardrails:**
  1. **No Financial Promises:** Deterministic regex blocks auto-replies on refund, discount, or compensation requests.
  2. **Prompt-Injection Defence:** Customer text is isolated in `<ticket_untrusted_customer_text>` tags and scanned for EN/AR injection patterns.
  3. **PII Masking Before LLM:** Credit cards (`[CARD]`), phone numbers (`[PHONE]`), and emails (`[EMAIL]`) are masked locally before reaching Gemini.
- **Automated RTL HTML Gmail Notifications:** Sends branded Arabic RTL resolution/rejection emails with tracking codes and portal links.

---

## Repository Structure
- `src/` — React + Vite + Tailwind CSS frontend application
- `n8n/` — Modular n8n workflows (`01`, `02`, `03`) and PostgreSQL + `pgvector` schema (`postgres_schema.sql`)
- `LMS_Deliverables/` — Final Presentation (`.pptx`), Academic Documentation (`.pdf`), and Fusha Demo Video (`.mp4`)
- `docs/` — System Blueprint, Business Case, Prompt Library, Runbook, 40-Ticket Evaluation Set, and Video Script

---

## Quick Local Setup
1. **Database:** Run `pgvector/pgvector:pg16` (port `5433`, DB `supportai`) and apply `n8n/postgres_schema.sql`.
2. **n8n:** Import `n8n/01_web_api_and_intake.json`, `n8n/02_dynamic_rag_manager.json`, and `n8n/03_operations_sla_eval.json`, link your **Postgres**, **Google Gemini**, and **Gmail** credentials, and publish all 3 workflows.
3. **Frontend:**
   ```bash
   npm install
   npm run dev
   ```
