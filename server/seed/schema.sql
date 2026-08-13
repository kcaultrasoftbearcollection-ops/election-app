-- Schema for scaffold
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_plain VARCHAR(255) NOT NULL,
  display_name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'civilian',
  constituency_id INT NULL
);

CREATE TABLE IF NOT EXISTS parties (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20),
  name VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS constituencies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  code VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS candidates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  party_id INT,
  constituency_id INT,
  FOREIGN KEY (party_id) REFERENCES parties(id),
  FOREIGN KEY (constituency_id) REFERENCES constituencies(id)
);

CREATE TABLE IF NOT EXISTS results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  constituency_id INT,
  year INT,
  winner_candidate_id INT,
  winner_party_id INT,
  votes_for_winner INT,
  FOREIGN KEY (constituency_id) REFERENCES constituencies(id)
);
