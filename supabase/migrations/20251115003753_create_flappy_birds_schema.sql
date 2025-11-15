/*
  # Flappy Birds Colombia - Database Schema

  ## Overview
  This migration creates the database schema for a Flappy Bird-style game with Colombian birds theme.

  ## New Tables
  
  ### 1. `bird_types`
  Stores information about different Colombian bird species available in the game
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Bird species name (e.g., "Cóndor Andino", "Tucán")
  - `description` (text) - Description of the bird
  - `color` (text) - Primary color for the bird sprite
  - `speed_multiplier` (numeric) - Speed boost (1.0 = normal, 1.2 = 20% faster)
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. `scores`
  Tracks all game scores submitted by players
  - `id` (uuid, primary key) - Unique identifier
  - `player_name` (text) - Player's name
  - `bird_type_id` (uuid, foreign key) - Bird used in the game
  - `score` (integer) - Points achieved
  - `created_at` (timestamptz) - When the score was recorded

  ### 3. `achievements`
  Defines available achievements in the game
  - `id` (uuid, primary key) - Unique identifier
  - `name` (text) - Achievement name
  - `description` (text) - What the player needs to do
  - `requirement` (integer) - Score or action count needed
  - `icon` (text) - Icon identifier
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. `player_achievements`
  Tracks which achievements players have unlocked
  - `id` (uuid, primary key) - Unique identifier
  - `player_name` (text) - Player's name
  - `achievement_id` (uuid, foreign key) - Achievement unlocked
  - `unlocked_at` (timestamptz) - When it was unlocked

  ## Security
  - All tables have RLS enabled
  - Public read access for bird_types and achievements (game data)
  - Anyone can insert scores and unlock achievements (no auth required for casual game)
  - Players can view all scores for leaderboard functionality

  ## Initial Data
  Seeds the database with:
  - 5 iconic Colombian birds with different characteristics
  - 8 achievements to unlock
*/

-- Create bird_types table
CREATE TABLE IF NOT EXISTS bird_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  color text NOT NULL,
  speed_multiplier numeric DEFAULT 1.0,
  created_at timestamptz DEFAULT now()
);

-- Create scores table
CREATE TABLE IF NOT EXISTS scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  bird_type_id uuid REFERENCES bird_types(id),
  score integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  requirement integer NOT NULL,
  icon text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create player_achievements table
CREATE TABLE IF NOT EXISTS player_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL,
  achievement_id uuid REFERENCES achievements(id),
  unlocked_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE bird_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_achievements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bird_types
CREATE POLICY "Anyone can view bird types"
  ON bird_types FOR SELECT
  USING (true);

-- RLS Policies for scores
CREATE POLICY "Anyone can view scores"
  ON scores FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert scores"
  ON scores FOR INSERT
  WITH CHECK (true);

-- RLS Policies for achievements
CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT
  USING (true);

-- RLS Policies for player_achievements
CREATE POLICY "Anyone can view player achievements"
  ON player_achievements FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert player achievements"
  ON player_achievements FOR INSERT
  WITH CHECK (true);

-- Insert Colombian bird types
INSERT INTO bird_types (name, description, color, speed_multiplier) VALUES
  ('Cóndor Andino', 'El majestuoso cóndor de los Andes, ave nacional de Colombia', '#2C3E50', 0.9),
  ('Tucán', 'Colorido tucán del Amazonas con su pico distintivo', '#F39C12', 1.0),
  ('Colibrí', 'Pequeño y ágil colibrí, el más rápido del juego', '#E74C3C', 1.3),
  ('Guacamaya', 'Hermosa guacamaya multicolor de la selva', '#3498DB', 1.0),
  ('Barranquero', 'El barranquero coronado, conocido por su cresta', '#27AE60', 1.1);

-- Insert achievements
INSERT INTO achievements (name, description, requirement, icon) VALUES
  ('Primer Vuelo', 'Alcanza 10 puntos', 10, 'trophy'),
  ('Volador Experto', 'Alcanza 25 puntos', 25, 'award'),
  ('Maestro del Cielo', 'Alcanza 50 puntos', 50, 'star'),
  ('Leyenda Alada', 'Alcanza 100 puntos', 100, 'crown'),
  ('Explorador', 'Juega con 3 aves diferentes', 3, 'compass'),
  ('Coleccionista', 'Juega con todas las aves', 5, 'feather'),
  ('Persistente', 'Completa 10 partidas', 10, 'zap'),
  ('Dedicado', 'Completa 50 partidas', 50, 'heart');