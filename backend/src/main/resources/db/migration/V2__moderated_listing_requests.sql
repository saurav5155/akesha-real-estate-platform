ALTER TABLE property ADD COLUMN offer_type VARCHAR(16) NOT NULL DEFAULT 'SALE';
ALTER TABLE property ADD CONSTRAINT ck_property_offer_type CHECK (offer_type IN ('SALE','RENT','LEASE'));

CREATE TABLE listing_request (
    id BIGSERIAL PRIMARY KEY,
    owner_name VARCHAR(140) NOT NULL,
    mobile_number VARCHAR(20) NOT NULL,
    category_id BIGINT NOT NULL,
    offer_type VARCHAR(16) NOT NULL,
    title VARCHAR(180) NOT NULL,
    location VARCHAR(240) NOT NULL,
    price NUMERIC(14,2),
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    review_note VARCHAR(1000),
    created_property_id BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_listing_request_category FOREIGN KEY (category_id) REFERENCES property_category(id) ON DELETE RESTRICT,
    CONSTRAINT fk_listing_request_property FOREIGN KEY (created_property_id) REFERENCES property(id) ON DELETE SET NULL,
    CONSTRAINT ck_listing_request_offer_type CHECK (offer_type IN ('SALE','RENT','LEASE')),
    CONSTRAINT ck_listing_request_status CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    CONSTRAINT ck_listing_request_price CHECK (price IS NULL OR price >= 0)
);
CREATE INDEX idx_listing_request_status_created ON listing_request(status, created_at DESC);
