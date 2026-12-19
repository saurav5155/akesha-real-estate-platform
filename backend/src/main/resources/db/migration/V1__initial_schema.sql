CREATE TABLE admin_account (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(80) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ADMIN',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_admin_account_username UNIQUE (username)
);

CREATE TABLE property_category (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_property_category_name UNIQUE (name),
    CONSTRAINT uk_property_category_slug UNIQUE (slug)
);

CREATE TABLE property (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT NOT NULL,
    created_by_admin_id BIGINT,
    title VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL,
    location VARCHAR(240) NOT NULL,
    price NUMERIC(14,2),
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    short_description VARCHAR(500),
    description TEXT,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    availability_status VARCHAR(30) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_category FOREIGN KEY (category_id) REFERENCES property_category(id) ON DELETE RESTRICT,
    CONSTRAINT fk_property_created_by_admin FOREIGN KEY (created_by_admin_id) REFERENCES admin_account(id) ON DELETE SET NULL,
    CONSTRAINT uk_property_slug UNIQUE (slug),
    CONSTRAINT ck_property_price_nonnegative CHECK (price IS NULL OR price >= 0),
    CONSTRAINT ck_property_availability CHECK (availability_status IN ('AVAILABLE','UNDER_OFFER','SOLD','RENTED','UNAVAILABLE'))
);
CREATE INDEX idx_property_category ON property(category_id);
CREATE INDEX idx_property_featured ON property(featured) WHERE featured = TRUE;
CREATE INDEX idx_property_availability ON property(availability_status);

CREATE TABLE property_image (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    imagekit_file_id VARCHAR(120) NOT NULL,
    imagekit_asset_path VARCHAR(500) NOT NULL,
    delivery_url VARCHAR(1000) NOT NULL,
    thumbnail_url VARCHAR(1000),
    file_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    file_size BIGINT NOT NULL,
    width INTEGER,
    height INTEGER,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_image_property FOREIGN KEY (property_id) REFERENCES property(id) ON DELETE CASCADE,
    CONSTRAINT uk_property_image_imagekit_file UNIQUE (imagekit_file_id),
    CONSTRAINT ck_property_image_file_size CHECK (file_size > 0),
    CONSTRAINT ck_property_image_display_order CHECK (display_order >= 0),
    CONSTRAINT ck_property_image_mime CHECK (mime_type LIKE 'image/%')
);
CREATE INDEX idx_property_image_gallery ON property_image(property_id, display_order);
CREATE UNIQUE INDEX uk_property_image_single_primary ON property_image(property_id) WHERE is_primary = TRUE;

CREATE TABLE property_video (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT NOT NULL,
    imagekit_file_id VARCHAR(120) NOT NULL,
    imagekit_asset_path VARCHAR(500) NOT NULL,
    delivery_url VARCHAR(1000) NOT NULL,
    thumbnail_url VARCHAR(1000),
    file_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(120) NOT NULL,
    file_size BIGINT NOT NULL,
    width INTEGER,
    height INTEGER,
    duration_seconds INTEGER,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_property_video_property FOREIGN KEY (property_id) REFERENCES property(id) ON DELETE CASCADE,
    CONSTRAINT uk_property_video_imagekit_file UNIQUE (imagekit_file_id),
    CONSTRAINT ck_property_video_file_size CHECK (file_size > 0),
    CONSTRAINT ck_property_video_display_order CHECK (display_order >= 0),
    CONSTRAINT ck_property_video_duration CHECK (duration_seconds IS NULL OR duration_seconds > 0),
    CONSTRAINT ck_property_video_mime CHECK (mime_type LIKE 'video/%')
);
CREATE INDEX idx_property_video_gallery ON property_video(property_id, display_order);

CREATE TABLE customer (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(140) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    preferred_location VARCHAR(240),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_customer_mobile ON customer(mobile_number);
CREATE INDEX idx_customer_name ON customer(name);

CREATE TABLE customer_interest (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_customer_interest_customer FOREIGN KEY (customer_id) REFERENCES customer(id) ON DELETE CASCADE,
    CONSTRAINT fk_customer_interest_category FOREIGN KEY (category_id) REFERENCES property_category(id) ON DELETE RESTRICT,
    CONSTRAINT uk_customer_interest_pair UNIQUE (customer_id, category_id)
);
CREATE INDEX idx_customer_interest_category ON customer_interest(category_id, customer_id);

CREATE TABLE enquiry (
    id BIGSERIAL PRIMARY KEY,
    property_id BIGINT,
    contact_name VARCHAR(140) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    enquiry_type VARCHAR(40) NOT NULL,
    message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_enquiry_property FOREIGN KEY (property_id) REFERENCES property(id) ON DELETE SET NULL,
    CONSTRAINT ck_enquiry_type CHECK (enquiry_type IN ('GENERAL','SELL_PROPERTY','RENT_PROPERTY','ADVERTISE_PROPERTY','PROPERTY_DETAILS')),
    CONSTRAINT ck_enquiry_status CHECK (status IN ('NEW','CONTACTED','CLOSED'))
);
CREATE INDEX idx_enquiry_status_created ON enquiry(status, created_at DESC);
CREATE INDEX idx_enquiry_property ON enquiry(property_id);

CREATE TABLE website_setting (
    id BIGSERIAL PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_website_setting_key UNIQUE (setting_key)
);

INSERT INTO property_category (name, slug, description) VALUES
    ('Residential', 'residential', 'Residential property listings.'),
    ('Commercial', 'commercial', 'Commercial property listings.'),
    ('Flats / Apartments', 'flats-apartments', 'Flats and apartment listings.'),
    ('Rental Properties', 'rental-properties', 'Properties available for rent.'),
    ('Warehouse', 'warehouse', 'Warehouse property listings.');
