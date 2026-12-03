CREATE TABLE IF NOT EXISTS fish_species (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  scientific_name VARCHAR(160) NOT NULL,
  category VARCHAR(30) NOT NULL,
  temp_range_celsius VARCHAR(60),
  ph_range VARCHAR(60),
  care_level VARCHAR(20),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS product_listings (
  id VARCHAR(100) PRIMARY KEY,
  species_id VARCHAR(100) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  image_url VARCHAR(1200) NOT NULL,
  price_label VARCHAR(120) NOT NULL,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_listing_species FOREIGN KEY (species_id) REFERENCES fish_species(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS breeding_batches (
  id VARCHAR(100) PRIMARY KEY,
  species_id VARCHAR(100) NOT NULL,
  tank_id VARCHAR(60) NOT NULL,
  start_date DATE NOT NULL,
  fry_count INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL,
  notes VARCHAR(1200),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_batch_species FOREIGN KEY (species_id) REFERENCES fish_species(id),
  CONSTRAINT chk_batch_fry_count CHECK (fry_count >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS stock_records (
  id VARCHAR(100) PRIMARY KEY,
  species_id VARCHAR(100) NOT NULL,
  tank_id VARCHAR(60) NOT NULL,
  on_hand INTEGER NOT NULL,
  reserved_count INTEGER NOT NULL,
  unsellable_count INTEGER NOT NULL,
  stock_condition VARCHAR(20) NOT NULL,
  last_updated TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_stock_species FOREIGN KEY (species_id) REFERENCES fish_species(id),
  CONSTRAINT chk_stock_counts CHECK (
    on_hand >= 0 AND reserved_count >= 0 AND unsellable_count >= 0
    AND reserved_count + unsellable_count <= on_hand
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS farm_users (
  id VARCHAR(100) PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  display_name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_farm_user_role CHECK (role IN ('ADMIN', 'STAFF'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS work_assignments (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(1200),
  area VARCHAR(60) NOT NULL,
  assigned_to_id VARCHAR(100) NOT NULL,
  created_by_id VARCHAR(100) NOT NULL,
  due_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_assignment_assignee (assigned_to_id, status),
  CONSTRAINT fk_assignment_staff FOREIGN KEY (assigned_to_id) REFERENCES farm_users(id),
  CONSTRAINT fk_assignment_admin FOREIGN KEY (created_by_id) REFERENCES farm_users(id),
  CONSTRAINT chk_assignment_status CHECK (status IN ('OPEN', 'IN_PROGRESS', 'COMPLETED'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
