-- Seed demo data
INSERT INTO users (username, password_plain, display_name, role) VALUES
  ('civilian', 'password', 'Civilian Voter', 'civilian'),
  ('government', 'password', 'Government User', 'government'),
  ('admin', 'password', 'Administrator', 'government')
ON DUPLICATE KEY UPDATE
  password_plain = VALUES(password_plain),
  display_name = VALUES(display_name),
  role = VALUES(role);

INSERT INTO parties (code, name) VALUES
  ('PAP', 'People''s Action Party'),
  ('WP', 'Workers'' Party'),
  ('PSP', 'Progress Singapore Party'),
  ('SPP', 'Singapore People''s Party')
ON DUPLICATE KEY UPDATE code = code;

INSERT INTO constituencies (name, code) VALUES
  ('Ang Mo Kio', 'AMK'),
  ('Aljunied GRC', 'ALJ-GRC'),
  ('Bishan-Toa Payoh GRC', 'BTP-GRC'),
  ('Bukit Timah', 'BT'),
  ('East Coast GRC', 'ECC-GRC'),
  ('Jurong GRC', 'JUR-GRC')
ON DUPLICATE KEY UPDATE code = code;

INSERT INTO candidates (name, party_id, constituency_id) VALUES
  ('Lee Hsien Loong', 1, 1),
  ('Pritam Singh', 2, 2),
  ('Bernard Chen', 1, 3),
  ('Dennis Tan', 3, 3),
  ('Chua Chu Kang', 1, 4),
  ('Maxine Lim', 4, 4),
  ('Tan Suee Liang', 1, 5),
  ('Alicia Wong', 2, 5),
  ('Grace Ho', 3, 6),
  ('Simon Lee', 1, 6)
ON DUPLICATE KEY UPDATE name = name;

INSERT INTO results (constituency_id, year, winner_candidate_id, winner_party_id, votes_for_winner) VALUES
  (1, 2020, 1, 1, 45000),
  (2, 2020, 2, 2, 40000),
  (3, 2020, 3, 1, 42000),
  (4, 2020, 5, 1, 37000),
  (5, 2020, 7, 1, 43000),
  (6, 2020, 10, 1, 41000)
ON DUPLICATE KEY UPDATE constituency_id = constituency_id;

-- assign the demo civilian user to Ang Mo Kio if user exists and constituency exists
UPDATE users u
JOIN constituencies c ON c.name = 'Ang Mo Kio'
SET u.constituency_id = c.id
WHERE u.username = 'civilian';

