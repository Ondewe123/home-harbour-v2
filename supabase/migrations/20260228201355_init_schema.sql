-- 1. Core Identity & Access
CREATE TABLE Households (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TYPE user_role AS ENUM ('Admin', 'Contributor');

CREATE TABLE Users (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
household_id UUID REFERENCES Households(id) ON DELETE CASCADE,
name VARCHAR(255) NOT NULL,
role user_role NOT NULL DEFAULT 'Contributor',
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. The Visual Inventory
CREATE TABLE Products (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
name VARCHAR(255) NOT NULL,
category VARCHAR(100),
default_image_url TEXT,
standard_size VARCHAR(50)
);

CREATE TABLE Inventory (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
household_id UUID REFERENCES Households(id) ON DELETE CASCADE,
product_id UUID REFERENCES Products(id) ON DELETE CASCADE,
current_quantity INTEGER NOT NULL DEFAULT 0,
reorder_threshold INTEGER NOT NULL DEFAULT 1,
custom_image_url TEXT,
last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. The Request Pipeline
CREATE TYPE request_status AS ENUM ('Pending', 'Approved', 'Rejected', 'Fulfilled');

CREATE TABLE Requests (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
household_id UUID REFERENCES Households(id) ON DELETE CASCADE,
requested_by UUID REFERENCES Users(id) ON DELETE SET NULL,
product_id UUID REFERENCES Products(id) ON DELETE CASCADE,
quantity_requested INTEGER NOT NULL DEFAULT 1,
status request_status NOT NULL DEFAULT 'Pending',
notes TEXT,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. The Price Oracle
CREATE TYPE price_source AS ENUM ('Receipt_OCR', 'Manual', 'Web_Scraper');

CREATE TABLE Price_History (
id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
product_id UUID REFERENCES Products(id) ON DELETE CASCADE,
store_name VARCHAR(255) NOT NULL,
price DECIMAL(10, 2) NOT NULL,
source price_source NOT NULL,
recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
