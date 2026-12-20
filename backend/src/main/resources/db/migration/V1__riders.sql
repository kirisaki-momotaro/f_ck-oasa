create table rider (
    email text primary key,
    password_hash text not null
);

-- Keep stop details so favourites also work without location permission.
create table favourite (
    email text references rider on delete cascade,
    code int not null,
    name text not null,
    lat double precision not null,
    lon double precision not null,
    primary key(email, code)
);
