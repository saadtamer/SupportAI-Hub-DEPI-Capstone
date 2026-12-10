<div align="center">

# 🎧 SupportAI Hub
### End-to-End Agentic AI Customer Support Triage, Dynamic RAG & Auto-Reply Platform

**DEPI AI & Automation Program — Capstone Project (#04) · Group 3**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![n8n](https://img.shields.io/badge/n8n-3_Workflows-EA4B71?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![Gemini](https://img.shields.io/badge/Google_Gemini-Free_Tier-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://aistudio.google.com/)
[![Cost](https://img.shields.io/badge/Cost-$0%2Fmonth-10B981?style=for-the-badge)](#)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://support-ai-hub-depi-capstone.vercel.app/)

[Live Demo](https://support-ai-hub-depi-capstone.vercel.app/) • [Overview](#-overview) • [Architecture](#-system-architecture) • [Live Showcase](#-live-ui--email-showcase) • [Ethics Guardrails](#-three-testable-ethics--security-guardrails) • [Deliverables](#-lms-deliverables) • [Quick Start](#-quick-local-setup)

</div>

---

## 🚀 Overview

**SupportAI Hub** is a **100% free, self-hosted, bilingual (Arabic & English)** AI customer support SaaS platform. It eliminates manual FAQ backlogs while ensuring urgent, financial, or dissatisfied customer tickets are handled safely with full **Human-in-the-Loop (HITL)** oversight.

### Why SupportAI Hub Stands Out
- **Logical Chat vs. Ticket Separation:** Routine questions in the **Live AI Chat** are answered immediately from **PGVector RAG + Postgres Chat Memory** *without* cluttering the Support Inbox. Formal tickets (`T-XXXXX`) are only created via the **Ticket Form** or when the chat escalates (low confidence, financial request, angry sentiment, or prompt injection).
- **Strict Role Isolation:** Customers only see the **Customer Portal (`/`)** with a draggable welcome robot mascot, optional contact fields, and magnifier-only ticket lookup. Support staff sign in to the **Admin Dashboard (`/#admin`, default passcode `123`)**.
- **Automated RTL HTML Gmail Delivery:** Approved or rejected tickets automatically send a branded, right-to-left Arabic/English HTML email card via **Gmail** with the tracking code and portal link.

---

## 🏗 System Architecture

```mermaid
flowchart LR
    U["Customer (Web Portal / Live Chat)"] -->|"POST /support/ticket or /support/chat"| WH["n8n Workflow 01: Intake & Triage"]
    WH --> PII["Mask PII & Detect Prompt Injection"]
    PII --> CLS["Gemini Classifier (Category, Urgency, Sentiment, Lang)"]
    CLS --> RAG["RAG Support Agent + Postgres Chat Memory"]
    KB["n8n Workflow 02: Dynamic RAG Upload"] -->|"gemini-embedding-001"| PGV[("PostgreSQL 16 + pgvector")]
    PGV <-->|"help_centre_search"| RAG
    RAG --> DEC["Deterministic Guardrails & Decision"]
    DEC -->|"Safe Chat Auto-Reply"| U
    DEC -->|"Ticket Form / Escalated Chat"| DB[("Postgres: tickets & audit_logs")]
    DB --> HITL["Admin Inbox (Approve / Edit / Auto-Reject)"]
    HITL -->|"RTL HTML Email"| GML["Gmail OAuth2"]
    SLA["n8n Workflow 03: 30-Min SLA & Error Handler"] --> DB
```

---

## 📸 Live UI & Email Showcase

<div align="center">
  <strong>DEPI Executive Architecture & Roadmap Slide</strong><br/><br/>
  <img src="docs/assets/SupportAI_Hub_DEPI_Roadmap_Slide.png" alt="SupportAI Hub DEPI Roadmap" width="100%" />
</div>

<br/>

<table>
  <tr>
    <td align="center" width="50%">
      <strong>Customer Portal (Dark Mode & Live AI Chat)</strong><br/><br/>
      <img src="docs/assets/portal_dark.png" alt="Customer Portal Dark Mode" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Dynamic RAG Knowledge Base Manager</strong><br/><br/>
      <img src="docs/assets/rag_dark.png" alt="Dynamic RAG Manager" width="100%" />
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <strong>Partitioned Support Inbox (HITL & Guardrails)</strong><br/><br/>
      <img src="docs/assets/inbox.png" alt="Support Inbox" width="100%" />
    </td>
    <td align="center" width="50%">
      <strong>Monitoring, Interactive Charts & Permanent Audit</strong><br/><br/>
      <img src="docs/assets/monitoring.png" alt="Monitoring Dashboard" width="100%" />
    </td>
  </tr>
</table>

<div align="center">
  <strong>Automated RTL HTML Resolution Email (Gmail)</strong><br/><br/>
  <img src="docs/assets/gmail_rtl.jpg" alt="RTL HTML Gmail Notification" width="300" />
</div>

---

## 🛡 Three Testable Ethics & Security Guardrails

| Guardrail | Enforcement Mechanism | Verified Behaviour |
| :--- | :--- | :--- |
| **1. No Financial Promises** | Deterministic regex in `Build Decision & Guardrails` | Blocks auto-replies on `refund`, `discount`, `compensation`, `استرجاع`, `خصم`, `تعويض`; forces `needs_review`. |
| **2. Prompt-Injection Defence** | `<ticket_untrusted_customer_text>` isolation + EN/AR pattern detector | Flags adversarial instructions (`Ignore previous instructions`, `تجاهل التعليمات`) and escalates to humans. |
| **3. PII Masking Before LLM** | Luhn-verified card, phone & email masker prior to Gemini calls | Replaces sensitive data with `[CARD]`, `[PHONE]`, `[EMAIL]` before AI processing. |

- **Bonus Stretch Goal:** Angry customers are automatically flagged (`seniorEscalation: true`) for priority handling.
- **Immutable Audit Trail:** `audit_logs` stores every decision and optional customer contact details (`contact_info`) and is preserved even when tickets are reset.

---

## ✅ Live Verification Results

- **Live End-to-End Suite:** **11 / 12 checks passed** against live `n8n`, `Gemini`, `PostgreSQL/pgvector`, and `Gmail` (including real RTL HTML email delivery on both ticket approval and rejection).
- **Classification Accuracy:** **5 / 5 (100%)** on live evaluated sample; full 40-ticket bilingual dataset in [`docs/03_Evaluation_Test_Set_40_Tickets.json`](docs/03_Evaluation_Test_Set_40_Tickets.json).

---

## 📦 LMS Deliverables

| Deliverable | File |
| :--- | :--- |
| **Final Presentation (12 Slides)** | [`LMS_Deliverables/SupportAI_Hub_Presentation.pptx`](LMS_Deliverables/SupportAI_Hub_Presentation.pptx) |
| **Academic Project Documentation (PDF)** | [`LMS_Deliverables/SupportAI_Hub_Documentation.pdf`](LMS_Deliverables/SupportAI_Hub_Documentation.pdf) |
| **Team Walkthrough Book (Arabic 7-Page PDF)** | [`LMS_Deliverables/SupportAI_Hub_Team_Guide.pdf`](LMS_Deliverables/SupportAI_Hub_Team_Guide.pdf) |
| **DEPI Executive Roadmap Slide (16:9 PNG)** | [`LMS_Deliverables/SupportAI_Hub_DEPI_Roadmap_Slide.png`](LMS_Deliverables/SupportAI_Hub_DEPI_Roadmap_Slide.png) |
| **Fusha Arabic Demo Video (1080p MP4)** | [`LMS_Deliverables/SupportAI_Hub_Demo_Video_Fusha.mp4`](LMS_Deliverables/SupportAI_Hub_Demo_Video_Fusha.mp4) |

---

## ⚡ Quick Local Setup

### Option A: One-Command Full Docker Stack (`docker-compose.yml`)
```powershell
docker compose up -d --build
```
This starts all 3 containers with automatic schema initialization (`pgvector` + 5 tables):
- **`supportai-web` (`http://localhost:5173/`):** Customer Portal & Admin Dashboard (`/#admin`, passcode `123`)
- **`n8n` (`http://localhost:5678/`):** Local automation engine (import the 3 workflows from `n8n/`, connect Postgres + Gemini + Gmail credentials, and Publish)
- **`supportai-database` (`localhost:5433`):** `PostgreSQL 16 + pgvector` (`db: supportai`, `user/pass: postgres`)

> Note: When running against local Docker `n8n`, set **Base URL** to `http://localhost:5678/webhook` inside **Admin Settings (`/#admin`)**.

### Option B: Manual Frontend Dev Server
```bash
npm install
npm run dev
```
- Customer Portal: `http://localhost:5173/`
- Admin Dashboard: `http://localhost:5173/#admin` (Default Passcode: `123`)
