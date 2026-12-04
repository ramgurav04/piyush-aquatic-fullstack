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

CREATE TABLE IF NOT EXISTS customer_accounts (
  id VARCHAR(100) PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  account_type VARCHAR(20) NOT NULL,
  business_name VARCHAR(160),
  business_details VARCHAR(1000),
  password_hash VARCHAR(100) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_customer_account_type CHECK (account_type IN ('INDIVIDUAL', 'BUSINESS'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS customer_orders (
  id VARCHAR(100) PRIMARY KEY,
  customer_id VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
  note VARCHAR(1000),
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_customer_orders_owner_created (customer_id, created_at),
  KEY idx_customer_orders_status_created (status, created_at),
  CONSTRAINT fk_customer_order_account FOREIGN KEY (customer_id) REFERENCES customer_accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

CREATE TABLE IF NOT EXISTS customer_order_items (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  enquiry_id VARCHAR(100) NOT NULL,
  product_id VARCHAR(100) NOT NULL,
  species_id VARCHAR(100) NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  quantity INTEGER NOT NULL,
  KEY idx_customer_order_items_enquiry (enquiry_id),
  CONSTRAINT fk_customer_order_item_order FOREIGN KEY (enquiry_id) REFERENCES customer_orders(id),
  CONSTRAINT chk_customer_order_item_quantity CHECK (quantity BETWEEN 1 AND 99)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
