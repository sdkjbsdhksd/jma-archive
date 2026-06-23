create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text default 'visitor',
  can_add_records boolean default false,
  created_at timestamp with time zone default now()
);

create table public.records (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  created_by uuid references public.profiles(id),
  status text default 'pending',
  category text not null,
  artist text,
  side_a text,
  side_b text,
  label text,
  label_no text,
  year text,
  producer text,
  matrix_a text,
  matrix_b text,
  description text,
  lyrics text,
  scan_a_url text,
  scan_b_url text,
  extra_photo_url text,
  audio_a_url text,
  audio_b_url text
);

alter table public.profiles enable row level security;
alter table public.records enable row level security;

create policy "read profiles" on public.profiles for select using (true);

create policy "admin update profiles" on public.profiles for update using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "read published records" on public.records for select using (
  status = 'published'
  or created_by = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','editor'))
);

create policy "allowed insert records" on public.records for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and (p.can_add_records = true or p.role in ('admin','editor')))
);

create policy "editor update records" on public.records for update using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('admin','editor'))
);

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles(id,email,role,can_add_records)
  values(new.id,new.email,'visitor',false);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
