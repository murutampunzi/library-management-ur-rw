-- =============================================================================
-- ADVANCED LIBRARY MANAGEMENT SYSTEM (ALMS)
-- MySQL Database Schema
-- Run: mysql -u root -p alms_db < database/schema.sql
-- =============================================================================

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

CREATE DATABASE IF NOT EXISTS `alms_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `alms_db`;

-- roles
CREATE TABLE IF NOT EXISTS `roles` (
  `role_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(50) NOT NULL,
  `display_name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `uk_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- permissions
CREATE TABLE IF NOT EXISTS `permissions` (
  `permission_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `resource` VARCHAR(50) NOT NULL,
  `action` VARCHAR(50) NOT NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`permission_id`),
  UNIQUE KEY `uk_permissions_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- role_permissions
CREATE TABLE IF NOT EXISTS `role_permissions` (
  `role_id` INT UNSIGNED NOT NULL,
  `permission_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`, `permission_id`),
  KEY `fk_rp_permission` (`permission_id`),
  CONSTRAINT `fk_rp_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rp_permission` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`permission_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- users
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role_id` INT UNSIGNED NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `is_suspended` TINYINT(1) NOT NULL DEFAULT 0,
  `last_login_at` TIMESTAMP NULL DEFAULT NULL,
  `failed_login_attempts` INT UNSIGNED NOT NULL DEFAULT 0,
  `locked_until` TIMESTAMP NULL DEFAULT NULL,
  `password_changed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_users_username` (`username`),
  UNIQUE KEY `uk_users_email` (`email`),
  KEY `idx_users_role` (`role_id`),
  KEY `idx_users_email` (`email`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`role_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- user_profiles
CREATE TABLE IF NOT EXISTS `user_profiles` (
  `profile_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(30) NULL,
  `address` TEXT NULL,
  `date_of_birth` DATE NULL,
  `gender` ENUM('male','female','other','prefer_not_to_say') NULL,
  `profile_photo` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`profile_id`),
  UNIQUE KEY `uk_user_profiles_user` (`user_id`),
  KEY `idx_user_profiles_user` (`user_id`),
  CONSTRAINT `fk_user_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
-- members
CREATE TABLE IF NOT EXISTS `members` (
  `member_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `membership_number` VARCHAR(20) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `address` TEXT NULL,
  `date_of_birth` DATE NULL,
  `gender` ENUM('male','female','other','prefer_not_to_say') NULL,
  `profile_photo` VARCHAR(255) NULL,
  `membership_type` VARCHAR(50) NOT NULL DEFAULT 'standard',
  `registration_date` DATE NOT NULL,
  `expiration_date` DATE NOT NULL,
  `account_status` ENUM('active','suspended','expired','inactive') NOT NULL DEFAULT 'active',
  `total_fines` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `outstanding_fines` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `borrowing_limit` INT NOT NULL DEFAULT 5,
  `current_borrowed_count` INT NOT NULL DEFAULT 0,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`member_id`),
  UNIQUE KEY `uk_members_membership_number` (`membership_number`),
  UNIQUE KEY `uk_members_email` (`email`),
  UNIQUE KEY `uk_members_user` (`user_id`),
  KEY `idx_members_email` (`email`),
  KEY `idx_members_status` (`account_status`),
  CONSTRAINT `fk_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_members_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- librarians
CREATE TABLE IF NOT EXISTS `librarians` (
  `librarian_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `employee_id` VARCHAR(20) NOT NULL,
  `first_name` VARCHAR(100) NOT NULL,
  `last_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `hire_date` DATE NOT NULL,
  `specialization` VARCHAR(100) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`librarian_id`),
  UNIQUE KEY `uk_librarians_user` (`user_id`),
  UNIQUE KEY `uk_librarians_employee_id` (`employee_id`),
  UNIQUE KEY `uk_librarians_email` (`email`),
  CONSTRAINT `fk_librarians_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- categories
CREATE TABLE IF NOT EXISTS `categories` (
  `category_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `parent_category_id` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uk_categories_name` (`name`),
  KEY `idx_categories_parent` (`parent_category_id`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- authors
CREATE TABLE IF NOT EXISTS `authors` (
  `author_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `biography` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`author_id`),
  UNIQUE KEY `uk_authors_name` (`name`),
  KEY `idx_authors_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- publishers
CREATE TABLE IF NOT EXISTS `publishers` (
  `publisher_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
-- books
CREATE TABLE IF NOT EXISTS `books` (
  `book_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `book_code` VARCHAR(20) NOT NULL,
  `isbn` VARCHAR(30) NULL,
  `title` VARCHAR(255) NOT NULL,
  `author_id` INT UNSIGNED NULL,
  `publisher_id` INT UNSIGNED NULL,
  `category_id` INT UNSIGNED NULL,
  `publication_year` YEAR NULL,
  `edition` VARCHAR(20) NULL,
  `language` VARCHAR(50) NULL,
  `description` TEXT NULL,
  `cover_image` VARCHAR(255) NULL,
  `shelf_location` VARCHAR(50) NULL,
  `rack_number` VARCHAR(20) NULL,
  `total_copies` INT UNSIGNED NOT NULL DEFAULT 1,
  `available_copies` INT UNSIGNED NOT NULL DEFAULT 1,
  `borrowed_copies` INT UNSIGNED NOT NULL DEFAULT 0,
  `damaged_copies` INT UNSIGNED NOT NULL DEFAULT 0,
  `lost_copies` INT UNSIGNED NOT NULL DEFAULT 0,
  `missing_copies` INT UNSIGNED NOT NULL DEFAULT 0,
  `withdrawn_copies` INT UNSIGNED NOT NULL DEFAULT 0,
  `book_condition` ENUM('new','good','fair','poor','damaged') NOT NULL DEFAULT 'good',
  `registration_date` DATE NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`book_id`),
  UNIQUE KEY `uk_books_book_code` (`book_code`),
  UNIQUE KEY `uk_books_isbn` (`isbn`),
  KEY `idx_books_title` (`title`),
  KEY `idx_books_isbn` (`isbn`),
  KEY `idx_books_author` (`author_id`),
  KEY `idx_books_publisher` (`publisher_id`),
  KEY `idx_books_category` (`category_id`),
  KEY `idx_books_active` (`is_active`),
  CONSTRAINT `fk_books_author` FOREIGN KEY (`author_id`) REFERENCES `authors` (`author_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_books_publisher` FOREIGN KEY (`publisher_id`) REFERENCES `publishers` (`publisher_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_books_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_books_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- book_categories
CREATE TABLE IF NOT EXISTS `book_categories` (
  `book_category_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `book_id` INT UNSIGNED NOT NULL,
  `category_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`book_category_id`),
  UNIQUE KEY `uk_book_categories` (`book_id`, `category_id`),
  KEY `fk_bc_book` (`book_id`),
  KEY `fk_bc_category` (`category_id`),
  CONSTRAINT `fk_bc_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bc_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- book_copies
CREATE TABLE IF NOT EXISTS `book_copies` (
  `copy_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `copy_code` VARCHAR(30) NOT NULL,
  `barcode` VARCHAR(50) NULL,
  `book_id` INT UNSIGNED NOT NULL,
  `status` ENUM('available','borrowed','damaged','lost','missing','withdrawn') NOT NULL DEFAULT 'available',
  `shelf_id` INT UNSIGNED NULL,
  `rack_number` VARCHAR(20) NULL,
  `condition` ENUM('new','good','fair','poor','damaged') NOT NULL DEFAULT 'good',
  `date_acquired` DATE NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`copy_id`),
  UNIQUE KEY `uk_book_copies_copy_code` (`copy_code`),
  UNIQUE KEY `uk_book_copies_barcode` (`barcode`),
  KEY `idx_book_copies_book` (`book_id`),
  KEY `idx_book_copies_status` (`status`),
  KEY `idx_book_copies_barcode` (`barcode`),
  CONSTRAINT `fk_copies_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_copies_shelf` FOREIGN KEY (`shelf_id`) REFERENCES `shelves` (`shelf_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- shelves
CREATE TABLE IF NOT EXISTS `shelves` (
  `shelf_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `shelf_code` VARCHAR(20) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `location` VARCHAR(100) NULL,
  `category_id` INT UNSIGNED NULL,
  `capacity` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`shelf_id`),
  UNIQUE KEY `uk_shelves_shelf_code` (`shelf_code`),
-- borrowings
CREATE TABLE IF NOT EXISTS `borrowings` (
  `borrowing_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `transaction_code` VARCHAR(30) NOT NULL,
  `member_id` INT UNSIGNED NOT NULL,
  `librarian_id` INT UNSIGNED NULL,
  `issue_date` DATETIME NOT NULL,
  `due_date` DATETIME NOT NULL,
  `return_date` DATETIME NULL,
  `status` ENUM('active','returned','overdue','lost','cancelled') NOT NULL DEFAULT 'active',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`borrowing_id`),
  UNIQUE KEY `uk_borrowings_transaction_code` (`transaction_code`),
  KEY `idx_borrowings_member` (`member_id`),
  KEY `idx_borrowings_librarian` (`librarian_id`),
  KEY `idx_borrowings_status` (`status`),
  KEY `idx_borrowings_due_date` (`due_date`),
  CONSTRAINT `fk_borrowings_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE RESTRICT,
  CONSTRAINT `fk_borrowings_librarian` FOREIGN KEY (`librarian_id`) REFERENCES `librarians` (`librarian_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- borrowing_items
CREATE TABLE IF NOT EXISTS `borrowing_items` (
  `borrowing_item_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `borrowing_id` INT UNSIGNED NOT NULL,
  `copy_id` INT UNSIGNED NOT NULL,
  `issue_date` DATETIME NOT NULL,
  `due_date` DATETIME NOT NULL,
  `return_date` DATETIME NULL,
  `status` ENUM('active','returned','overdue','lost','damaged') NOT NULL DEFAULT 'active',
  `condition_on_return` ENUM('new','good','fair','poor','damaged') NULL,
  `fine_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `fine_paid` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`borrowing_item_id`),
  KEY `idx_bi_borrowing` (`borrowing_id`),
  KEY `idx_bi_copy` (`copy_id`),
  KEY `idx_bi_status` (`status`),
  CONSTRAINT `fk_bi_borrowing` FOREIGN KEY (`borrowing_id`) REFERENCES `borrowings` (`borrowing_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_bi_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`copy_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- reservations
CREATE TABLE IF NOT EXISTS `reservations` (
  `reservation_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reservation_code` VARCHAR(30) NOT NULL,
  `member_id` INT UNSIGNED NOT NULL,
  `book_id` INT UNSIGNED NOT NULL,
  `copy_id` INT UNSIGNED NULL,
  `reservation_date` DATETIME NOT NULL,
  `expiration_date` DATETIME NOT NULL,
  `status` ENUM('pending','fulfilled','cancelled','expired') NOT NULL DEFAULT 'pending',
  `queue_position` INT UNSIGNED NULL,
  `notified_at` TIMESTAMP NULL DEFAULT NULL,
  `fulfilled_at` DATETIME NULL,
  `cancelled_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`reservation_id`),
  UNIQUE KEY `uk_reservations_reservation_code` (`reservation_code`),
  KEY `idx_reservations_member` (`member_id`),
  KEY `idx_reservations_book` (`book_id`),
  KEY `idx_reservations_status` (`status`),
  KEY `idx_reservations_expiration` (`expiration_date`),
  CONSTRAINT `fk_reservations_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reservations_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reservations_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`copy_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- reservation_queue
CREATE TABLE IF NOT EXISTS `reservation_queue` (
  `queue_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reservation_id` INT UNSIGNED NOT NULL,
  `book_id` INT UNSIGNED NOT NULL,
  `position` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`queue_id`),
  UNIQUE KEY `uk_rq_book_position` (`book_id`, `position`),
  KEY `idx_rq_reservation` (`reservation_id`),
  KEY `idx_rq_book` (`book_id`),
-- fines
CREATE TABLE IF NOT EXISTS `fines` (
  `fine_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `fine_code` VARCHAR(30) NOT NULL,
  `member_id` INT UNSIGNED NOT NULL,
  `borrowing_item_id` INT UNSIGNED NULL,
  `type` ENUM('overdue','damaged','lost','other') NOT NULL DEFAULT 'overdue',
  `amount` DECIMAL(10,2) NOT NULL,
  `description` TEXT NULL,
  `status` ENUM('unpaid','paid','partially_paid','waived','adjusted') NOT NULL DEFAULT 'unpaid',
  `issued_by` INT UNSIGNED NULL,
  `issued_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `paid_at` TIMESTAMP NULL DEFAULT NULL,
  `waived_by` INT UNSIGNED NULL,
  `waived_at` TIMESTAMP NULL DEFAULT NULL,
  `waiver_reason` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`fine_id`),
  UNIQUE KEY `uk_fines_fine_code` (`fine_code`),
  KEY `idx_fines_member` (`member_id`),
  KEY `idx_fines_status` (`status`),
  KEY `idx_fines_type` (`type`),
  CONSTRAINT `fk_fines_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_fines_borrowing_item` FOREIGN KEY (`borrowing_item_id`) REFERENCES `borrowing_items` (`borrowing_item_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_fines_issued_by` FOREIGN KEY (`issued_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_fines_waived_by` FOREIGN KEY (`waived_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- payments
CREATE TABLE IF NOT EXISTS `payments` (
  `payment_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `payment_code` VARCHAR(30) NOT NULL,
  `member_id` INT UNSIGNED NOT NULL,
  `fine_id` INT UNSIGNED NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `payment_method` ENUM('cash','bank','mobile_money','other') NOT NULL DEFAULT 'cash',
  `payment_reference` VARCHAR(100) NULL,
  `payment_date` DATETIME NOT NULL,
  `receipt_number` VARCHAR(50) NULL,
  `recorded_by` INT UNSIGNED NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`payment_id`),
  UNIQUE KEY `uk_payments_payment_code` (`payment_code`),
  KEY `idx_payments_member` (`member_id`),
  KEY `idx_payments_fine` (`fine_id`),
  KEY `idx_payments_date` (`payment_date`),
  KEY `idx_payments_method` (`payment_method`),
  CONSTRAINT `fk_payments_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_payments_fine` FOREIGN KEY (`fine_id`) REFERENCES `fines` (`fine_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_recorded_by` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- notifications
CREATE TABLE IF NOT EXISTS `notifications` (
  `notification_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `member_id` INT UNSIGNED NULL,
  `title` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `type` ENUM('info','success','warning','error','overdue','reservation','payment','membership','announcement') NOT NULL DEFAULT 'info',
  `channel` ENUM('in_system','email','sms') NOT NULL DEFAULT 'in_system',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `read_at` TIMESTAMP NULL DEFAULT NULL,
  `related_type` VARCHAR(50) NULL,
  `related_id` INT UNSIGNED NULL,
  `sent_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `idx_notifications_user` (`user_id`),
  KEY `idx_notifications_member` (`member_id`),
  KEY `idx_notifications_read` (`is_read`),
  KEY `idx_notifications_type` (`type`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
-- notification_preferences
CREATE TABLE IF NOT EXISTS `notification_preferences` (
  `preference_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `member_id` INT UNSIGNED NULL,
  `email_notifications` TINYINT(1) NOT NULL DEFAULT 1,
  `sms_notifications` TINYINT(1) NOT NULL DEFAULT 0,
  `overdue_reminders` TINYINT(1) NOT NULL DEFAULT 1,
  `reservation_notifications` TINYINT(1) NOT NULL DEFAULT 1,
  `payment_notifications` TINYINT(1) NOT NULL DEFAULT 1,
  `membership_expiry` TINYINT(1) NOT NULL DEFAULT 1,
  `announcements` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`preference_id`),
  UNIQUE KEY `uk_notification_prefs_user` (`user_id`),
  UNIQUE KEY `uk_notification_prefs_member` (`member_id`),
  CONSTRAINT `fk_notif_prefs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notif_prefs_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- library_settings
CREATE TABLE IF NOT EXISTS `library_settings` (
  `setting_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NULL,
  `setting_type` ENUM('string','number','boolean','json') NOT NULL DEFAULT 'string',
  `description` TEXT NULL,
  `updated_by` INT UNSIGNED NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_id`),
  UNIQUE KEY `uk_settings_key` (`setting_key`),
  KEY `idx_settings_key` (`setting_key`),
  CONSTRAINT `fk_settings_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL
-- inventory_audits
CREATE TABLE IF NOT EXISTS `inventory_audits` (
  `audit_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `audit_code` VARCHAR(30) NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `audit_date` DATE NOT NULL,
  `status` ENUM('planned','in_progress','completed','cancelled') NOT NULL DEFAULT 'planned',
  `total_items` INT UNSIGNED NOT NULL DEFAULT 0,
  `found_items` INT UNSIGNED NOT NULL DEFAULT 0,
  `missing_items` INT UNSIGNED NOT NULL DEFAULT 0,
  `damaged_items` INT UNSIGNED NOT NULL DEFAULT 0,
  `notes` TEXT NULL,
  `conducted_by` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_id`),
  UNIQUE KEY `uk_inventory_audits_audit_code` (`audit_code`),
  KEY `idx_inventory_audits_status` (`status`),
  CONSTRAINT `fk_inventory_audits_conducted_by` FOREIGN KEY (`conducted_by`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- inventory_audit_items
CREATE TABLE IF NOT EXISTS `inventory_audit_items` (
  `audit_item_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `audit_id` INT UNSIGNED NOT NULL,
  `copy_id` INT UNSIGNED NOT NULL,
  `book_id` INT UNSIGNED NOT NULL,
  `expected_location` VARCHAR(100) NULL,
  `actual_location` VARCHAR(100) NULL,
  `status` ENUM('found','missing','damaged','mislocated') NOT NULL DEFAULT 'found',
  `condition_observed` ENUM('new','good','fair','poor','damaged') NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`audit_item_id`),
  KEY `idx_iai_audit` (`audit_id`),
  KEY `idx_iai_copy` (`copy_id`),
  CONSTRAINT `fk_iai_audit` FOREIGN KEY (`audit_id`) REFERENCES `inventory_audits` (`audit_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_iai_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`copy_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_iai_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE
-- announcements
CREATE TABLE IF NOT EXISTS `announcements` (
  `announcement_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `content` TEXT NOT NULL,
  `type` ENUM('general','important','urgent','event') NOT NULL DEFAULT 'general',
  `target_audience` ENUM('all','members','librarians','admins') NOT NULL DEFAULT 'all',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `publish_from` DATETIME NULL,
  `publish_until` DATETIME NULL,
  `created_by` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`announcement_id`),
  KEY `idx_announcements_published` (`is_published`),
  KEY `idx_announcements_audience` (`target_audience`),
  CONSTRAINT `fk_announcements_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- audit_logs
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `log_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NULL,
  `member_id` INT UNSIGNED NULL,
  `action_type` VARCHAR(50) NOT NULL,
  `description` TEXT NOT NULL,
  `entity_type` VARCHAR(50) NULL,
  `entity_id` INT UNSIGNED NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`log_id`),
  KEY `idx_audit_logs_user` (`user_id`),
  KEY `idx_audit_logs_member` (`member_id`),
  KEY `idx_audit_logs_action` (`action_type`),
  KEY `idx_audit_logs_created_at` (`created_at`),
  KEY `idx_audit_logs_entity` (`entity_type`, `entity_id`),
  CONSTRAINT `fk_audit_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  CONSTRAINT `fk_audit_logs_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- password_reset_tokens
CREATE TABLE IF NOT EXISTS `password_reset_tokens` (
  `token_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` INT UNSIGNED NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `expires_at` TIMESTAMP NOT NULL,
  `used_at` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token_id`),
  UNIQUE KEY `uk_password_reset_tokens_token` (`token`),
  KEY `idx_prt_user` (`user_id`),
  KEY `idx_prt_expires` (`expires_at`),
  CONSTRAINT `fk_prt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- returns
CREATE TABLE IF NOT EXISTS `returns` (
  `return_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `return_code` VARCHAR(30) NOT NULL,
  `borrowing_id` INT UNSIGNED NOT NULL,
  `librarian_id` INT UNSIGNED NULL,
  `return_date` DATETIME NOT NULL,
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`return_id`),
  UNIQUE KEY `uk_returns_return_code` (`return_code`),
  KEY `idx_returns_borrowing` (`borrowing_id`),
  KEY `idx_returns_librarian` (`librarian_id`),
  CONSTRAINT `fk_returns_borrowing` FOREIGN KEY (`borrowing_id`) REFERENCES `borrowings` (`borrowing_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_returns_librarian` FOREIGN KEY (`librarian_id`) REFERENCES `librarians` (`librarian_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- return_items
CREATE TABLE IF NOT EXISTS `return_items` (
  `return_item_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `return_id` INT UNSIGNED NOT NULL,
  `copy_id` INT UNSIGNED NOT NULL,
  `condition_on_return` ENUM('new','good','fair','poor','damaged') NULL,
  `fine_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`return_item_id`),
  KEY `idx_ri_return` (`return_id`),
  KEY `idx_ri_copy` (`copy_id`),
  CONSTRAINT `fk_ri_return` FOREIGN KEY (`return_id`) REFERENCES `returns` (`return_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ri_copy` FOREIGN KEY (`copy_id`) REFERENCES `book_copies` (`copy_id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;

-- =============================================================================
-- Schema creation complete. Seed data is in database/seed.sql
-- =============================================================================

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CONSTRAINT `fk_notifications_member` FOREIGN KEY (`member_id`) REFERENCES `members` (`member_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  CONSTRAINT `fk_rq_reservation` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`reservation_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_rq_book` FOREIGN KEY (`book_id`) REFERENCES `books` (`book_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  KEY `idx_shelves_category` (`category_id`),
  CONSTRAINT `fk_shelves_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

  `name` VARCHAR(150) NOT NULL,
  `address` TEXT NULL,
  `phone` VARCHAR(30) NULL,
  `email` VARCHAR(255) NULL,
  `website` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`publisher_id`),
  UNIQUE KEY `uk_publishers_name` (`name`),
  KEY `idx_publishers_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

