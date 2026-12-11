ALTER TABLE bookings
  ADD COLUMN created_by_owner_id bigint REFERENCES users(id),
  ADD COLUMN guest_name varchar(120),
  ADD COLUMN guest_phone varchar(20),
  ADD CONSTRAINT bookings_guest_contact_check CHECK (
    (guest_name IS NULL AND guest_phone IS NULL) OR
    (created_by_owner_id IS NOT NULL AND player_id = created_by_owner_id AND guest_name IS NOT NULL AND guest_phone IS NOT NULL)
  );
