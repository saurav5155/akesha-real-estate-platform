ALTER TABLE property
    ADD COLUMN is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN bedrooms INTEGER,
    ADD COLUMN bathrooms INTEGER,
    ADD COLUMN area NUMERIC(12,2),
    ADD COLUMN area_unit VARCHAR(16);

UPDATE property SET is_demo = TRUE WHERE slug LIKE 'demo-%';

ALTER TABLE property
    ADD CONSTRAINT ck_property_bedrooms_nonnegative CHECK (bedrooms IS NULL OR bedrooms >= 0),
    ADD CONSTRAINT ck_property_bathrooms_nonnegative CHECK (bathrooms IS NULL OR bathrooms >= 0),
    ADD CONSTRAINT ck_property_area_positive CHECK (area IS NULL OR area > 0),
    ADD CONSTRAINT ck_property_area_unit CHECK (area_unit IS NULL OR area_unit IN ('SQFT','SQM','ACRE','HECTARE')),
    ADD CONSTRAINT ck_property_area_pair CHECK ((area IS NULL AND area_unit IS NULL) OR (area IS NOT NULL AND area_unit IS NOT NULL));

ALTER TABLE enquiry
    ADD COLUMN preferred_category_id BIGINT,
    ADD COLUMN preferred_location VARCHAR(240),
    ADD COLUMN budget VARCHAR(100),
    ADD COLUMN privacy_consent BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN privacy_consented_at TIMESTAMPTZ,
    ADD CONSTRAINT fk_enquiry_preferred_category FOREIGN KEY (preferred_category_id)
        REFERENCES property_category(id) ON DELETE SET NULL,
    ADD CONSTRAINT ck_enquiry_privacy_consent_timestamp
        CHECK ((privacy_consent = TRUE AND privacy_consented_at IS NOT NULL)
            OR (privacy_consent = FALSE AND privacy_consented_at IS NULL));

CREATE INDEX idx_property_category_public_count ON property(category_id, availability_status)
    WHERE is_demo = FALSE;
