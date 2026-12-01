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

INSERT IGNORE INTO `librarians` (`user_id`, `employee_id`, `first_name`, `last_name`, `email`, `phone`, `hire_date`, `specialization`) VALUES
(2, 'EMP-001', 'Jean', 'Librarian', 'librarian@almslibrary.rw', '+250 788 111 111', '2024-01-15', 'Reference Services');

('membership_duration_days', '365', 'number', 'Membership validity in days'),
('currency', 'USD', 'string', 'Default currency'),
('timezone', 'Africa/Kigali', 'string', 'System timezone');

('inventory.manage', 'inventory', 'manage', 'Manage inventory'),
('notifications.manage', 'notifications', 'manage', 'Manage notifications'),
('announcements.manage', 'announcements', 'manage', 'Manage announcements');
