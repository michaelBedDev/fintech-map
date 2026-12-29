-- 150 usuarios falsos para desarrollo. Se puede ejecutar las veces que haga falta.
DELETE FROM profiles WHERE x_user_id LIKE 'seed_%';

INSERT INTO profiles (id, x_user_id, username, full_name, provincia_id, created_at, synced_at)
SELECT
    gen_random_uuid(),
    'seed_' || i,
    'user_seed_' || i,
    (ARRAY['Miguel', 'Laura', 'Carlos', 'Elena', 'Javier', 'Sonia', 'Sergio', 'Marta', 'David', 'Lucía'])[floor(random() * 10 + 1)]
        || ' ' ||
    (ARRAY['García', 'López', 'Sanz', 'Jiménez', 'Ruiz', 'Ferrero', 'Castro', 'Méndez', 'Ortiz', 'Cano'])[floor(random() * 10 + 1)],
    floor(random() * 53 + 1)::int,
    now(),
    now()
FROM generate_series(1, 150) AS i;
