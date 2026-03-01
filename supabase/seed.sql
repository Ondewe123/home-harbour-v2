-- Seed Data for Home Harbour V2
-- Insert a test household
INSERT INTO Households (id, name) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'The Smith Family')
ON CONFLICT (id) DO NOTHING;

-- Insert sample products
INSERT INTO Products (id, name, category, default_image_url, standard_size) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Whole Milk', 'Dairy', NULL, '1 litre'),
  ('22222222-2222-2222-2222-222222222222', 'Eggs', 'Dairy', NULL, '12 pcs'),
  ('33333333-3333-3333-3333-333333333333', 'Bread', 'Bakery', NULL, '1 loaf'),
  ('44444444-4444-4444-4444-444444444444', 'Butter', 'Dairy', NULL, '250g'),
  ('55555555-5555-5555-5555-555555555555', 'Tomatoes', 'Produce', NULL, '6 pcs'),
  ('66666666-6666-6666-6666-666666666666', 'Chicken Breast', 'Meat', NULL, '1 kg'),
  ('77777777-7777-7777-7777-777777777777', 'Rice', 'Grains', NULL, '2 kg'),
  ('88888888-8888-8888-8888-888888888888', 'Olive Oil', 'Oils', NULL, '500 ml'),
  ('99999999-9999-9999-9999-999999999999', 'Bananas', 'Produce', NULL, '6 pcs'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Cheese', 'Dairy', NULL, '200g'),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Pasta', 'Grains', NULL, '500g'),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Yoghurt', 'Dairy', NULL, '4 cups')
ON CONFLICT (id) DO NOTHING;

-- Insert inventory entries for the household
INSERT INTO Inventory (household_id, product_id, current_quantity, reorder_threshold) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '11111111-1111-1111-1111-111111111111', 2, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '22222222-2222-2222-2222-222222222222', 12, 6),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '33333333-3333-3333-3333-333333333333', 1, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '44444444-4444-4444-4444-444444444444', 3, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '55555555-5555-5555-5555-555555555555', 6, 3),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '66666666-6666-6666-6666-666666666666', 1, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '77777777-7777-7777-7777-777777777777', 2, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '88888888-8888-8888-8888-888888888888', 1, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '99999999-9999-9999-9999-999999999999', 5, 2),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 2, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 4, 2),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 4, 2);
