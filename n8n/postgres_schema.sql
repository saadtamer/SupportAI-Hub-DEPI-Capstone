create extension if not exists vector;

create table if not exists tickets (
  id text primary key,
  channel text not null default 'web_form',
  sender_name text,
  sender_contact text,
  subject text not null,
  message_raw text not null,
  message_masked text not null,
  category text not null default 'product_info',
  urgency text not null default 'low',
  sentiment text not null default 'neutral',
  language text not null default 'ar',
  confidence numeric not null default 0.5,
  status text not null default 'needs_review',
  draft_reply text,
  final_reply text,
  sources jsonb not null default '[]'::jsonb,
  guardrails jsonb not null default '{}'::jsonb,
  sla_minutes_left integer not null default 480,
  tokens_used integer not null default 0,
  contact_info jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists rag_documents (
  id text primary key,
  name text not null,
  size_kb integer not null default 1,
  type text not null default 'TXT',
  chunks integer not null default 1,
  status text not null default 'indexed',
  content_preview text,
  uploaded_at timestamptz not null default now()
);

create table if not exists rag_chunks (
  id uuid primary key default gen_random_uuid(),
  text text,
  metadata jsonb,
  embedding vector
);

create table if not exists audit_logs (
  id text primary key,
  ticket_id text not null,
  action text not null,
  actor text not null,
  details text not null,
  tokens integer not null default 0,
  contact_info jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists chat_memory (
  id serial primary key,
  session_id varchar(255) not null,
  message jsonb not null
);
