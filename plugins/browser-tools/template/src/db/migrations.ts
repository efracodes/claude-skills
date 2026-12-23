/** Applied in order, once each. Never edit one that was released: add another. */
export const migrations = [
  `create table items (
     id uuid primary key,
     title text not null,
     created_at timestamptz(3) not null default now(),
     updated_at timestamptz(3) not null default now()
   )`,
]
