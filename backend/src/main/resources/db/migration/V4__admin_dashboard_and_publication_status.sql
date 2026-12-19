ALTER TABLE property ADD COLUMN publication_status VARCHAR(20) NOT NULL DEFAULT 'DRAFT';
ALTER TABLE property ADD CONSTRAINT ck_property_publication_status
    CHECK (publication_status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'));

-- Preserve existing public visibility while keeping demos and unavailable inventory unpublished.
UPDATE property p SET publication_status = 'PUBLISHED'
FROM property_category c
WHERE p.category_id = c.id
  AND p.is_demo = FALSE
  AND p.availability_status = 'AVAILABLE'
  AND c.active = TRUE;
CREATE INDEX idx_property_publication_status ON property(publication_status);

ALTER TABLE enquiry ADD COLUMN internal_notes TEXT;

CREATE TABLE admin_activity (
    id BIGSERIAL PRIMARY KEY,
    actor_username VARCHAR(80),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT,
    summary VARCHAR(300) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_admin_activity_created ON admin_activity(created_at DESC);
