-- =============================================================================
-- ADVANCED LIBRARY MANAGEMENT SYSTEM (ALMS)
-- Seed Data
-- Run after schema.sql: mysql -u root -p alms_db < database/seed.sql
-- =============================================================================

USE `alms_db`;

-- roles
INSERT IGNORE INTO `roles` (`name`, `display_name`, `description`, `is_system`) VALUES
('super_admin', 'Super Administrator', 'Full system access. Manage everything.', 1),
('librarian', 'Librarian', 'Manage books, members, borrowing, returns, fines.', 1),
('member', 'Library Member', 'Borrow books, reserve, view profile, pay fines.', 1);

-- permissions
INSERT IGNORE INTO `permissions` (`name`, `resource`, `action`, `description`) VALUES
('books.view', 'books', 'view', 'View books list'),
('books.create', 'books', 'create', 'Add new books'),
('books.edit', 'books', 'edit', 'Edit book information'),
('books.delete', 'books', 'delete', 'Delete books'),
('members.view', 'members', 'view', 'View members list'),
('members.create', 'members', 'create', 'Register new members'),
('members.edit', 'members', 'edit', 'Edit member information'),
('members.deactivate', 'members', 'deactivate', 'Activate/deactivate members'),
('borrowings.create', 'borrowings', 'create', 'Issue books to members'),
('borrowings.view', 'borrowings', 'view', 'View borrowing records'),
('borrowings.return', 'borrowings', 'return', 'Process book returns'),
('reservations.view', 'reservations', 'view', 'View reservations'),
('reservations.manage', 'reservations', 'manage', 'Manage reservations'),
('fines.view', 'fines', 'view', 'View fines'),
('fines.manage', 'fines', 'manage', 'Manage and waive fines'),
('payments.record', 'payments', 'record', 'Record payments'),
('reports.view', 'reports', 'view', 'View reports and analytics'),
('settings.view', 'settings', 'view', 'View library settings'),
('settings.edit', 'settings', 'edit', 'Edit library settings'),
('staff.manage', 'staff', 'manage', 'Manage librarian accounts'),
('roles.manage', 'roles', 'manage', 'Manage roles and permissions'),
('audit_logs.view', 'audit_logs', 'view', 'View audit logs'),
-- role_permissions: Super Admin gets all
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.role_id, p.permission_id FROM `roles` r CROSS JOIN `permissions` p WHERE r.name = 'super_admin';

-- Librarian permissions
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.role_id, p.permission_id FROM `roles` r JOIN `permissions` p ON 1=1
WHERE r.name = 'librarian' AND p.name IN (
  'books.view','books.create','books.edit',
  'members.view','members.create','members.edit',
  'borrowings.create','borrowings.view','borrowings.return',
  'reservations.view','reservations.manage',
  'fines.view','fines.manage',
  'payments.record',
  'reports.view',
  'inventory.manage',
  'notifications.manage',
  'announcements.manage'
);

-- Member permissions
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.role_id, p.permission_id FROM `roles` r JOIN `permissions` p ON 1=1
WHERE r.name = 'member' AND p.name IN (
  'books.view',
  'borrowings.view',
  'reservations.view',
  'fines.view',
  'payments.record'
);

-- library_settings
INSERT IGNORE INTO `library_settings` (`setting_key`, `setting_value`, `setting_type`, `description`) VALUES
('library_name', 'Advanced Library Management System', 'string', 'Name of the library'),
('library_address', '123 Library Street, Kigali, Rwanda', 'string', 'Library address'),
('library_phone', '+250 788 123 456', 'string', 'Library contact phone'),
('library_email', 'info@almslibrary.rw', 'string', 'Library contact email'),
('borrowing_duration_days', '14', 'number', 'Default borrowing duration in days'),
('max_borrowing_limit', '5', 'number', 'Maximum books a member can borrow'),
('daily_fine_rate', '0.50', 'number', 'Fine per overdue day'),
('reservation_duration_days', '7', 'number', 'Reservation hold duration in days'),
-- Default Super Admin User (password: Admin@123)
INSERT IGNORE INTO `users` (`username`, `email`, `password_hash`, `role_id`, `is_active`, `is_suspended`) VALUES
('admin', 'admin@almslibrary.rw', '$2b$12$LQv3c1yqBWlvhxEg0gYZlO6YQfQ6f5QfQ6f5QfQ6f5QfQ6f5QfQ6', 1, 1, 0);

INSERT IGNORE INTO `user_profiles` (`user_id`, `first_name`, `last_name`, `phone`, `address`) VALUES
(1, 'System', 'Administrator', '+250 788 000 000', 'ALMS Headquarters');

-- Default Librarian User (password: Librarian@123)
INSERT IGNORE INTO `users` (`username`, `email`, `password_hash`, `role_id`, `is_active`, `is_suspended`) VALUES
('librarian1', 'librarian@almslibrary.rw', '$2b$12$LQv3c1yqBWlvhxEg0gYZlO6YQfQ6f5QfQ6f5QfQ6f5QfQ6f5QfQ6', 2, 1, 0);
-- categories
INSERT IGNORE INTO `categories` (`name`, `description`, `parent_category_id`) VALUES
('Computer Science', 'Books on computing, programming, and IT', NULL),
('Information Technology', 'Information systems and technology', NULL),
('Mathematics', 'Mathematics and statistics', NULL),
('Physics', 'Physics and physical sciences', NULL),
('Chemistry', 'Chemistry and chemical sciences', NULL),
('Literature', 'Literary works and fiction', NULL),
('History', 'Historical works', NULL),
('Business', 'Business and management', NULL),
('Education', 'Education and teaching', NULL),
('Engineering', 'Engineering and technology', NULL),
('Medicine', 'Medical and health sciences', NULL),
('Languages', 'Language learning and linguistics', NULL);

-- Subcategories under Computer Science (id=1)
INSERT IGNORE INTO `categories` (`name`, `description`, `parent_category_id`) VALUES
('Programming', 'Programming languages and software development', 1),
('Databases', 'Database systems and management', 1),
('Networking', 'Computer networks and communications', 1),
-- authors
INSERT IGNORE INTO `authors` (`name`, `biography`) VALUES
('Robert C. Martin', 'Software engineering author and speaker'),
('Donald Knuth', 'Computer scientist and mathematician'),
('Jon Duckett', 'Web design and development author'),
('Andrew Tanenbaum', 'Computer science professor and author'),
('Kathy Sierra', 'Java and programming author'),
('Martin Fowler', 'Software development author'),
('Eric Ries', 'Entrepreneur and author'),
('Walter Isaacson', 'Biographer and journalist'),
('J.K. Rowling', 'Fiction author'),
('George Orwell', 'Novelist and essayist');

-- publishers
INSERT IGNORE INTO `publishers` (`name`, `address`, `phone`, `email`, `website`) VALUES
('Prentice Hall', 'One Lake Street, Upper Saddle River, NJ', '+1 201 236 7000', 'info@phptr.com', 'www.phptr.com'),
('Addison-Wesley', '75 Arlington Street, Boston, MA', '+1 617 671 3000', 'info@aw.com', 'www.aw.com'),
('O\'Reilly Media', '1005 Gravenstein Highway North, Sebastopol, CA', '+1 707 829 0515', 'info@oreilly.com', 'www.oreilly.com'),
('McGraw-Hill', 'Two Penn Plaza, New York, NY', '+1 212 512 2000', 'info@mheducation.com', 'www.mheducation.com'),
('Penguin Books', '80 Strand, London', '+44 20 7139 3000', 'info@penguin.co.uk', 'www.penguin.co.uk'),
-- books
INSERT IGNORE INTO `books` (`book_code`, `isbn`, `title`, `author_id`, `publisher_id`, `category_id`, `publication_year`, `edition`, `language`, `description`, `cover_image`, `shelf_location`, `rack_number`, `total_copies`, `available_copies`, `borrowed_copies`, `damaged_copies`, `lost_copies`, `missing_copies`, `withdrawn_copies`, `book_condition`, `registration_date`, `is_active`, `created_by`) VALUES
('BK-0001', '978-0132350884', 'Clean Code: A Handbook of Agile Software Craftsmanship', 1, 1, 3, 2008, '1st', 'English', 'A handbook of agile software craftsmanship focusing on clean code principles.', NULL, 'CS-A-01', 'Rack 1', 5, 5, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0002', '978-0201038295', 'The Art of Computer Programming', 2, 2, 3, 2011, '3rd', 'English', 'Comprehensive monograph on computer programming.', NULL, 'CS-A-02', 'Rack 1', 3, 3, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0003', '978-1118008188', 'HTML and CSS: Design and Build Websites', 3, 3, 1, 2011, '1st', 'English', 'A beginner guide to HTML and CSS web design.', NULL, 'CS-B-01', 'Rack 2', 4, 4, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0004', '978-0131103627', 'Computer Networks', 4, 1, 4, 2010, '5th', 'English', 'Structured approach to computer networking.', NULL, 'CS-C-01', 'Rack 2', 3, 2, 1, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0005', '978-0596009205', 'Head First Java', 5, 3, 3, 2005, '2nd', 'English', 'A brain-friendly guide to Java programming.', NULL, 'CS-B-02', 'Rack 3', 4, 3, 1, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0006', '978-0321127426', 'Patterns of Enterprise Application Architecture', 6, 2, 1, 2002, '1st', 'English', 'Enterprise application architecture patterns.', NULL, 'CS-D-01', 'Rack 3', 2, 2, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0007', '978-0321127426', 'The Lean Startup', 7, 4, 8, 2011, '1st', 'English', "How today's entrepreneurs use continuous innovation.", NULL, 'BUS-A-01', 'Rack 4', 3, 3, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0008', '978-1451648546', 'Steve Jobs', 8, 4, 7, 2011, '1st', 'English', 'Biography of Steve Jobs.', NULL, 'BUS-A-02', 'Rack 4', 2, 2, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0009', '978-0747532743', 'Harry Potter and the Philosopher\'s Stone', 9, 6, 6, 1997, '1st', 'English', 'Fantasy novel by J.K. Rowling.', NULL, 'LIT-A-01', 'Rack 5', 5, 4, 1, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1),
('BK-0010', '978-0451524935', '1984', 10, 5, 6, 1949, '1st', 'English', 'Dystopian social science fiction novel.', NULL, 'LIT-A-02', 'Rack 5', 4, 4, 0, 0, 0, 0, 0, 'good', '2024-01-10', 1, 1);

-- book_categories
INSERT IGNORE INTO `book_categories` (`book_id`, `category_id`) VALUES
(1, 3), (1, 11),
(2, 3),
(3, 1), (3, 11),
(4, 4),
(5, 3),
(6, 1), (6, 3),
(7, 8),
(8, 7),
(9, 6),
-- book_copies
INSERT IGNORE INTO `book_copies` (`copy_code`, `barcode`, `book_id`, `status`, `shelf_id`, `rack_number`, `condition`, `date_acquired`, `notes`) VALUES
('CP-0001', 'BC-000001', 1, 'available', NULL, 'Rack 1', 'good', '2024-01-10', NULL),
('CP-0002', 'BC-000002', 1, 'available', NULL, 'Rack 1', 'good', '2024-01-10', NULL),
('CP-0003', 'BC-000003', 1, 'available', NULL, 'Rack 1', 'good', '2024-01-10', NULL),
('CP-0004', 'BC-000004', 1, 'available', NULL, 'Rack 1', 'good', '2024-01-10', NULL),
('CP-0005', 'BC-000005', 1, 'available', NULL, 'Rack 1', 'good', '2024-01-10', NULL),
('CP-0006', 'BC-000006', 4, 'available', NULL, 'Rack 2', 'good', '2024-01-10', NULL),
('CP-0007', 'BC-000007', 4, 'borrowed', NULL, 'Rack 2', 'good', '2024-01-10', NULL),
('CP-0008', 'BC-000008', 5, 'available', NULL, 'Rack 3', 'good', '2024-01-10', NULL),
('CP-0009', 'BC-000009', 5, 'borrowed', NULL, 'Rack 3', 'good', '2024-01-10', NULL),
('CP-0010', 'BC-000010', 9, 'available', NULL, 'Rack 5', 'good', '2024-01-10', NULL);

-- members: users
INSERT IGNORE INTO `users` (`username`, `email`, `password_hash`, `role_id`, `is_active`, `is_suspended`) VALUES
('member1', 'alice@email.com', '$2b$12$LQv3c1yqBWlvhxEg0gYZlO6YQfQ6f5QfQ6f5QfQ6f5QfQ6f5QfQ6', 3, 1, 0),
('member2', 'bob@email.com', '$2b$12$LQv3c1yqBWlvhxEg0gYZlO6YQfQ6f5QfQ6f5QfQ6f5QfQ6f5QfQ6', 3, 1, 0),
('member3', 'carol@email.com', '$2b$12$LQv3c1yqBWlvhxEg0gYZlO6YQfQ6f5QfQ6f5QfQ6f5QfQ6f5QfQ6', 3, 1, 0);

INSERT IGNORE INTO `user_profiles` (`user_id`, `first_name`, `last_name`, `phone`, `address`) VALUES
(3, 'Alice', 'Umuhoza', '+250 788 222 001', 'Kigali, Rwanda'),
(4, 'Bob', 'Mugisha', '+250 788 222 002', 'Kigali, Rwanda'),
(5, 'Carol', 'Irakoze', '+250 788 222 003', 'Kigali, Rwanda');

-- members
INSERT IGNORE INTO `members` (`membership_number`, `user_id`, `first_name`, `last_name`, `email`, `phone`, `address`, `date_of_birth`, `gender`, `membership_type`, `registration_date`, `expiration_date`, `account_status`, `borrowing_limit`, `created_by`) VALUES
('MEM-0001', 3, 'Alice', 'Umuhoza', 'alice@email.com', '+250 788 222 001', 'Kigali, Rwanda', '1995-03-15', 'female', 'standard', '2024-01-15', '2025-01-15', 'active', 5, 1),
('MEM-0002', 4, 'Bob', 'Mugisha', 'bob@email.com', '+250 788 222 002', 'Kigali, Rwanda', '1992-07-20', 'male', 'standard', '2024-02-01', '2025-02-01', 'active', 5, 1),
('MEM-0003', 5, 'Carol', 'Irakoze', 'carol@email.com', '+250 788 222 003', 'Kigali, Rwanda', '1998-11-10', 'female', 'standard', '2024-02-10', '2025-02-10', 'active', 5, 1);

-- notification_preferences
INSERT IGNORE INTO `notification_preferences` (`user_id`, `member_id`, `email_notifications`, `sms_notifications`) VALUES
(1, NULL, 1, 0),
(2, NULL, 1, 0),
(3, 1, 1, 0),
(4, 2, 1, 0),
(5, 3, 1, 0);

-- =============================================================================
-- Seed data complete.
-- =============================================================================

(10, 6);

('Bloomsbury Publishing', '50 Bedford Square, London', '+44 20 7631 5600', 'info@bloomsbury.com', 'www.bloomsbury.com');

('Artificial Intelligence', 'AI and machine learning', 1);


INSERT IGNORE INTO `librarians` (`user_id`, `employee_id`, `first_name`, `last_name`, `email`, `phone`, `hire_date`, `specialization`) VALUES
(2, 'EMP-001', 'Jean', 'Librarian', 'librarian@almslibrary.rw', '+250 788 111 111', '2024-01-15', 'Reference Services');

('membership_duration_days', '365', 'number', 'Membership validity in days'),
('currency', 'USD', 'string', 'Default currency'),
('timezone', 'Africa/Kigali', 'string', 'System timezone');

('inventory.manage', 'inventory', 'manage', 'Manage inventory'),
('notifications.manage', 'notifications', 'manage', 'Manage notifications'),
('announcements.manage', 'announcements', 'manage', 'Manage announcements');
