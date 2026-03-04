-- 007: Seed data for Trenzas & Glamour

-- Service Categories
insert into public.service_categories (id, name, description, sort_order) values
  ('a1000000-0000-0000-0000-000000000001', 'Trenzas', 'Estilos de trenzas para todas las ocasiones', 1),
  ('a1000000-0000-0000-0000-000000000002', 'Peinados', 'Peinados elegantes y casuales', 2),
  ('a1000000-0000-0000-0000-000000000003', 'Tratamientos', 'Tratamientos capilares y alisados', 3),
  ('a1000000-0000-0000-0000-000000000004', 'Estilos Protectores', 'Estilos que protegen tu cabello natural', 4)
on conflict do nothing;

-- Services
insert into public.services (id, category_id, name, description, duration_minutes, price, is_active) values
  -- Trenzas
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001', 'Box Braids Clasicas', 'Trenzas individuales estilo box braid, largo medio', 180, 2500.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001', 'Knotless Braids', 'Trenzas sin nudo para un acabado mas natural y ligero', 240, 3000.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001', 'Cornrows Clasicos', 'Trenzas pegadas al cuero cabelludo en diseno clasico', 90, 1200.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001', 'Cornrows con Diseno', 'Trenzas pegadas con patrones y disenos creativos', 120, 1800.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000001', 'Micro Braids', 'Trenzas ultra finas para un look elegante y duradero', 300, 4000.00, true),
  -- Peinados
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000002', 'Blowout Dominicano', 'Secado profesional con volumen y brillo', 45, 600.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000002', 'Recogido Elegante', 'Peinado recogido para eventos especiales', 60, 1500.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000002', 'Ondas y Rizos', 'Ondas sueltas o rizos definidos con plancha o tenaza', 45, 800.00, true),
  -- Tratamientos
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000003', 'Hidratacion Profunda', 'Tratamiento de hidratacion intensiva con mascarilla', 60, 900.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000003', 'Keratina Express', 'Alisado con keratina para reducir el frizz', 120, 2000.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000003', 'Tratamiento Anticaida', 'Tratamiento especializado para fortalecer el cabello', 45, 700.00, true),
  -- Estilos Protectores
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000004', 'Twist Out', 'Definicion de rizos con tecnica de twists', 60, 800.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000004', 'Crochet Braids', 'Extensiones instaladas con tecnica de ganchillo', 150, 2200.00, true),
  (gen_random_uuid(), 'a1000000-0000-0000-0000-000000000004', 'Passion Twists', 'Twists con textura bohemia para un look natural', 180, 2800.00, true)
on conflict do nothing;

-- Default Business Hours (Mon-Sat open, Sun closed)
insert into public.business_hours (day_of_week, open_time, close_time, is_closed) values
  (0, null, null, true),         -- Domingo: Cerrado
  (1, '08:00', '18:00', false),  -- Lunes
  (2, '08:00', '18:00', false),  -- Martes
  (3, '08:00', '18:00', false),  -- Miercoles
  (4, '08:00', '18:00', false),  -- Jueves
  (5, '08:00', '18:00', false),  -- Viernes
  (6, '09:00', '15:00', false)   -- Sabado
on conflict (day_of_week) do nothing;
