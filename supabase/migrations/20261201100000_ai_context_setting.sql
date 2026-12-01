alter table public.user_settings
	add column if not exists ai_include_context boolean not null default false;
