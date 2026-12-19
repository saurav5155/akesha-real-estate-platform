CREATE TABLE media_deletion_job (
    id BIGSERIAL PRIMARY KEY,
    provider_file_id VARCHAR(150) NOT NULL UNIQUE,
    attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_error VARCHAR(1000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_media_deletion_job_due ON media_deletion_job(next_attempt_at, created_at);
