-- Bean Vault: coffees table
create table if not exists coffees (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  roaster      text not null,
  origin       text not null,
  process      text not null,
  roast_level  text not null check (roast_level in ('light', 'medium', 'medium-dark', 'dark')),
  rating       numeric(2,1) not null check (rating >= 1 and rating <= 5),
  tasting_notes text[] not null default '{}',
  aura_color   text not null,
  brew_method  text not null,
  elevation    text default 'N/A',
  date_added   date not null default current_date,
  created_at   timestamptz not null default now()
);

-- Index for common queries
create index if not exists idx_coffees_origin on coffees (origin);
create index if not exists idx_coffees_date_added on coffees (date_added desc);

-- Enable Row Level Security
alter table coffees enable row level security;

-- RLS policies: public read/insert/delete
create policy "Allow public read" on coffees for select using (true);
create policy "Allow public insert" on coffees for insert with check (true);
create policy "Allow public delete" on coffees for delete using (true);

-- Seed data
insert into coffees (id, name, roaster, origin, process, roast_level, rating, tasting_notes, aura_color, brew_method, elevation, date_added)
values
  ('00000000-0000-0000-0000-000000000001', 'Yirgacheffe Kochere', 'Onyx Coffee Lab', 'Ethiopia', 'Washed', 'light', 4.8, '{Jasmine,Bergamot,Peach}', '#c4a35a', 'V60', '1,850m', '2024-12-15'),
  ('00000000-0000-0000-0000-000000000002', 'Gesha Village Lot 74', 'SEY Coffee', 'Panama', 'Natural', 'light', 5.0, '{Champagne,Mango,Rose}', '#e8637a', 'Chemex', '1,700m', '2024-11-22'),
  ('00000000-0000-0000-0000-000000000003', 'Huila Supremo', 'Counter Culture', 'Colombia', 'Honey', 'medium', 4.5, '{"Caramel","Orange","Dark Chocolate"}', '#d4854a', 'Aeropress', '1,600m', '2024-10-08'),
  ('00000000-0000-0000-0000-000000000004', 'Sidama Bensa', 'Tim Wendelboe', 'Ethiopia', 'Anaerobic Natural', 'light', 4.9, '{Blueberry,Wine,Cinnamon}', '#7b5ea7', 'Kalita Wave', '2,200m', '2024-09-30'),
  ('00000000-0000-0000-0000-000000000005', 'Finca El Paraíso', 'Manhattan Coffee', 'Colombia', 'Double Anaerobic', 'medium', 4.7, '{Strawberry,Vanilla,Honey}', '#c75b7a', 'V60', '1,950m', '2024-08-14'),
  ('00000000-0000-0000-0000-000000000006', 'Burundi Kibira', 'George Howell', 'Burundi', 'Washed', 'light', 4.6, '{Lemon,"Black Tea","Brown Sugar"}', '#5a9e6f', 'French Press', '1,750m', '2024-07-20'),
  ('00000000-0000-0000-0000-000000000007', 'Guatemala Antigua', 'Intelligentsia', 'Guatemala', 'Washed', 'medium-dark', 4.3, '{Cocoa,Almond,"Dried Fig"}', '#8b6f4e', 'Espresso', '1,500m', '2024-06-12'),
  ('00000000-0000-0000-0000-000000000008', 'Kenya Nyeri AA', 'Heart Coffee', 'Kenya', 'Washed', 'light', 4.7, '{Blackcurrant,Tomato,Grapefruit}', '#c94c4c', 'Clever Dripper', '1,900m', '2024-05-18'),
  ('00000000-0000-0000-0000-000000000009', 'Monsoon Malabar', 'Blue Tokai', 'India', 'Monsooned', 'medium-dark', 4.4, '{Spice,"Dark Chocolate",Cedar}', '#b87333', 'French Press', '1,100m', '2024-04-25')
on conflict (id) do nothing;
