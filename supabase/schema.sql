create table if not exists projects (
  id text primary key,
  prompt text not null,
  language text not null,
  status text not null,
  step text not null,
  deploy_url text,
  error text,
  attempts integer not null default 0,
  issues text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists generations (
  id bigint generated always as identity primary key,
  project_id text not null references projects(id) on delete cascade,
  attempt integer not null,
  issues text[] not null default '{}',
  status text not null,
  created_at timestamptz not null default now()
);

create table if not exists deployments (
  id bigint generated always as identity primary key,
  project_id text not null references projects(id) on delete cascade,
  provider text not null,
  url text,
  status text not null,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists idx_generations_project_id on generations(project_id);
create index if not exists idx_deployments_project_id on deployments(project_id);
