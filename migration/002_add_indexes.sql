CREATE INDEX IF NOT EXISTS idx_transaction_user_id
    ON transaction
        ( user_id, id DESC );
