-- Older favourites still display their original name and internal code.
alter table favourite add column sign varchar(32),
                      add column english varchar(250),
                      add column street varchar(250);
