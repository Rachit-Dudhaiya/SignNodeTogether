-- ==============================================================================
-- SignNodeTogether - MySQL Database Schema
-- Database: signnodetogether
-- Schema Tables: users, profiles, video_calls, videos
-- Compatible with MySQL 5.7+, MySQL 8.0+, MariaDB, and Cloud Managed MySQL
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `signnodetogether`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `signnodetogether`;

-- ------------------------------------------------------------------------------
-- 1. Table: users
-- Core authentication credentials, security status, and account role
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'student',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Table: profiles
-- User profile metadata, academic institution, and accessibility settings
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `profiles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `fullname` VARCHAR(120) NOT NULL,
  `institution` VARCHAR(200) NOT NULL DEFAULT 'Indian Institute of Technology',
  `tier` VARCHAR(50) NOT NULL DEFAULT 'Student Tier',
  `bio` TEXT DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `two_factor_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `tts_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `landmarks_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `high_contrast` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_profiles_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Table: video_calls
-- WebRTC video call sessions, participants, duration, and status
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `video_calls` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `room_id` VARCHAR(100) NOT NULL,
  `peer_name` VARCHAR(100) DEFAULT NULL,
  `duration_seconds` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(50) NOT NULL DEFAULT 'completed',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_video_calls_user_id` (`user_id`),
  INDEX `idx_video_calls_created_at` (`created_at`),
  CONSTRAINT `fk_video_calls_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Table: videos
-- ISL educational learning videos and tutorials library
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `videos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `youtube_id` VARCHAR(50) NOT NULL,
  `video_url` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `duration` VARCHAR(50) DEFAULT NULL,
  `thumbnail_url` VARCHAR(255) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_videos_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- Initial Seed Data
-- ------------------------------------------------------------------------------
-- Demo User: email = 'demo@signnode.org', password = 'password123'
INSERT INTO `users` (`id`, `email`, `password_hash`, `role`, `is_active`)
VALUES (
  1,
  'demo@signnode.org',
  '$2b$12$hJCCyBUc5lhzGVeKVMeGU.BWpf6MJ.D0gBaQ/K25EfnG.OlT6.mja',
  'student',
  1
) ON DUPLICATE KEY UPDATE `email`=`email`;

INSERT INTO `profiles` (`id`, `user_id`, `fullname`, `institution`, `tier`, `two_factor_enabled`, `tts_enabled`, `landmarks_enabled`, `high_contrast`)
VALUES (
  1,
  1,
  'Rachit Dudhaiya',
  'Indian Institute of Technology',
  'Student Tier',
  1,
  1,
  1,
  0
) ON DUPLICATE KEY UPDATE `user_id`=`user_id`;

INSERT INTO `video_calls` (`user_id`, `room_id`, `peer_name`, `duration_seconds`, `status`)
VALUES
  (1, 'room_alpha_99', 'Aarav Sharma', 320, 'completed'),
  (1, 'room_beta_12', 'Priya Patel', 185, 'completed')
ON DUPLICATE KEY UPDATE `duration_seconds`=`duration_seconds`;

INSERT INTO `videos` (`id`, `title`, `category`, `youtube_id`, `video_url`, `description`, `duration`, `thumbnail_url`)
VALUES
  (1, 'Greetings & Common Everyday Signs in ISL', 'greetings', '5vHmvYA8Z6Q', 'https://youtu.be/5vHmvYA8Z6Q', 'Essential Indian Sign Language greetings, daily polite expressions, and introductory phrases.', '08:45', 'https://img.youtube.com/vi/5vHmvYA8Z6Q/hqdefault.jpg'),
  (2, 'Complete A to Z Two-Handed ISL Alphabet', 'alphabets', 'rSdMIbicwgs', 'https://youtu.be/rSdMIbicwgs', 'Comprehensive tutorial on fingerspelling English alphabets A through Z in standard two-handed Indian Sign Language.', '12:20', 'https://img.youtube.com/vi/rSdMIbicwgs/hqdefault.jpg'),
  (3, 'Time Greetings, Days & Daily Routine Vocabulary', 'phrases', 'YWQusITLYyE', 'https://youtu.be/YWQusITLYyE', 'How to sign good morning, afternoon, evening, days of the week, and common conversational dialogue.', '10:15', 'https://img.youtube.com/vi/YWQusITLYyE/hqdefault.jpg'),
  (4, 'Emergency, Medical & Healthcare Assistance Signs', 'emergency', '7V2e2RXZX8Y', 'https://youtu.be/7V2e2RXZX8Y', 'Vital emergency, ambulance, hospital, doctor, medicine, and pain communication signs in ISL.', '09:30', 'https://img.youtube.com/vi/7V2e2RXZX8Y/hqdefault.jpg')
ON DUPLICATE KEY UPDATE `youtube_id`=`youtube_id`;
