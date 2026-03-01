-- Trips table for PaynelessEscapesTravel
CREATE TABLE IF NOT EXISTS `trips` (
  `id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `origin` VARCHAR(255) NOT NULL,
  `destination` VARCHAR(255) NOT NULL,
  `depart_at` DATETIME NOT NULL,
  `arrive_at` DATETIME DEFAULT NULL,
  `flight_number` VARCHAR(100) DEFAULT NULL,
  `carrier` VARCHAR(255) DEFAULT NULL,
  `notes` JSON DEFAULT NULL,
  `status` VARCHAR(50) DEFAULT 'scheduled',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_trips_user` (`user_id`),
  INDEX `idx_trips_depart` (`depart_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
