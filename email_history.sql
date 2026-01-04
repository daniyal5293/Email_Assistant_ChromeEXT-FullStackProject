CREATE DATABASE email_reply_generator;
use email_reply_generator;
CREATE TABLE email_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email_content TEXT NOT NULL,
    tone VARCHAR(50),
    generated_reply TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);