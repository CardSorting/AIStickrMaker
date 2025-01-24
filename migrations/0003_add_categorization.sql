-- Create categories table
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create tags table
CREATE TABLE tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  use_count INTEGER DEFAULT 0 NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create junction tables
CREATE TABLE sticker_categories (
  sticker_id UUID REFERENCES stickers(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  PRIMARY KEY (sticker_id, category_id)
);

CREATE TABLE sticker_tags (
  sticker_id UUID REFERENCES stickers(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
  PRIMARY KEY (sticker_id, tag_id)
);

-- Add is_published column to stickers
ALTER TABLE stickers ADD COLUMN is_published BOOLEAN DEFAULT FALSE NOT NULL;

-- Insert default categories
INSERT INTO categories (name, description) VALUES
  ('Funny', 'Humorous and entertaining stickers'),
  ('Cute', 'Adorable and endearing stickers'),
  ('Reactions', 'Stickers for expressing emotions and reactions'),
  ('Memes', 'Popular internet meme stickers'),
  ('Animals', 'Stickers featuring animals'),
  ('Abstract', 'Abstract and artistic stickers'),
  ('Seasonal', 'Holiday and seasonal themed stickers'),
  ('Text', 'Stickers with text or typography');
