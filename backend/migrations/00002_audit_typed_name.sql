-- +goose Up
-- What the visitor typed into the free-check form (their own input, not Google Places content).
ALTER TABLE audits
    ADD COLUMN typed_name text,
    ADD COLUMN typed_city text;

-- +goose Down
ALTER TABLE audits
    DROP COLUMN typed_city,
    DROP COLUMN typed_name;
