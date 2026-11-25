-- ==============================================================================
-- SignNodeTogether - MySQL Database Schema
-- Database: signnodetogether
-- Compatible with MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+, and Cloud Managed MySQL
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `signnodetogether`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `signnodetogether`;

-- ------------------------------------------------------------------------------
-- Table: users
-- Primary user accounts, credentials, and academic affiliation
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `fullname` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'student',
  `tier` VARCHAR(50) NOT NULL DEFAULT 'Student Tier',
  `institution` VARCHAR(200) NOT NULL DEFAULT 'Indian Institute of Technology',
  `two_factor_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- Table: user_settings
-- Accessibility preferences & client configuration (TTS, Landmarks, Contrast)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `user_settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `tts_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `landmarks_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `high_contrast` TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT `fk_user_settings_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- Table: call_history
-- Video call sessions, participant logs, and room duration
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `call_history` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `room_id` VARCHAR(100) NOT NULL,
  `peer_username` VARCHAR(100) DEFAULT NULL,
  `duration_seconds` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_call_history_user_id` (`user_id`),
  INDEX `idx_call_history_created_at` (`created_at`),
  CONSTRAINT `fk_call_history_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- Sample Demo Data
-- Demo user: email = 'demo@signnode.org', password = 'password123'
-- ------------------------------------------------------------------------------
INSERT INTO `users` (`id`, `fullname`, `email`, `password_hash`, `role`, `tier`, `institution`, `two_factor_enabled`)
VALUES (
  1,
  'Rachit Dudhaiya',
  'demo@signnode.org',
  '$2b$12$hJCCyBUc5lhzGVeKVMeGU.BWpf6MJ.D0gBaQ/K25EfnG.OlT6.mja',
  'student',
  'Student Tier',
  'Indian Institute of Technology',
  1
) ON DUPLICATE KEY UPDATE `email`=`email`;

INSERT INTO `user_settings` (`id`, `user_id`, `tts_enabled`, `landmarks_enabled`, `high_contrast`)
VALUES (
  1,
  1,
  1,
  1,
  0
) ON DUPLICATE KEY UPDATE `user_id`=`user_id`;

INSERT INTO `call_history` (`user_id`, `room_id`, `peer_username`, `duration_seconds`)
VALUES
  (1, 'room_alpha_99', 'Aarav Sharma', 320),
  (1, 'room_beta_12', 'Priya Patel', 185)
ON DUPLICATE KEY UPDATE `duration_seconds`=`duration_seconds`;
