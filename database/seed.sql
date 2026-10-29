-- ============================================================
-- CampusFind – Sample Seed Data
-- IT 314 Final Project
-- Re-runnable: Resets and repopulates sample Users, Lost_Items, Found_Items
-- NOTE: Categories and Locations are already seeded in schema.sql
-- ============================================================

USE campusfind;

-- Disable FK checks temporarily for clean truncation/reset
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE Notifications;
TRUNCATE TABLE Claims;
TRUNCATE TABLE Item_Matches;
TRUNCATE TABLE Found_Items;
TRUNCATE TABLE Lost_Items;
TRUNCATE TABLE Users;
SET FOREIGN_KEY_CHECKS = 1;

-- Reset auto-increment counters to ensure deterministic IDs (1-5)
ALTER TABLE Users AUTO_INCREMENT = 1;
ALTER TABLE Lost_Items AUTO_INCREMENT = 1;
ALTER TABLE Found_Items AUTO_INCREMENT = 1;

-- ============================================================
-- 1. Users (5 users: 4 regular users [student, faculty, staff], 1 admin)
-- ============================================================
INSERT INTO Users (full_name, email, password_hash, role, user_type) VALUES
    ('Alice Smith',    'alice.smith@campus.edu',    'PLACEHOLDER_NOT_A_REAL_HASH', 'user',  'student'),
    ('Dr. Robert Lee', 'robert.lee@campus.edu',     'PLACEHOLDER_NOT_A_REAL_HASH', 'user',  'faculty'),
    ('Maria Santos',   'maria.santos@campus.edu',   'PLACEHOLDER_NOT_A_REAL_HASH', 'user',  'staff'),
    ('John Doe',       'john.doe@campus.edu',       'PLACEHOLDER_NOT_A_REAL_HASH', 'user',  'student'),
    ('Admin User',     'admin@campus.edu',          'PLACEHOLDER_NOT_A_REAL_HASH', 'admin', 'staff');

-- ID Reference for Users:
-- 1: Alice Smith (student)
-- 2: Dr. Robert Lee (faculty)
-- 3: Maria Santos (staff)
-- 4: John Doe (student)
-- 5: Admin User (admin)

-- ID Reference for Categories (from schema.sql):
-- 1: Electronics
-- 2: Books & Notes
-- 3: Clothing
-- 4: ID / Cards
-- 5: Keys
-- 6: Accessories
-- 7: Others

-- ID Reference for Locations (from schema.sql):
-- 1: Main Building Lobby
-- 2: Main Building Cafeteria
-- 3: Library Reading Area
-- 4: Gym Locker Room
-- 5: Admin Building Registrar
-- 6: Parking Lot
-- 7: Others


-- ============================================================
-- 2. Lost_Items (10 items across October 2026)
-- Contains 4 clear match pairs corresponding to found items below
-- ============================================================
INSERT INTO Lost_Items (user_id, category_id, location_id, item_name, description, date_lost, status) VALUES
    -- Match Pair #1 (Electronics / Main Bldg Lobby)
    (1, 1, 1, 'Black iPhone 13',       'Black phone with silicone case, lock screen is a dog photo', '2026-10-10', 'Lost'),
    
    -- Match Pair #2 (Books & Notes / Library Reading Area)
    (2, 2, 3, 'Calculus 3 Textbook',     'Hardcover Thomas Calculus 14th edition with notes inside', '2026-10-15', 'Lost'),
    
    -- Match Pair #3 (Keys / Parking Lot)
    (3, 5, 6, 'Toyota Car Keys with Fob', 'Toyota key fob attached to a blue lanyard', '2026-10-20', 'Lost'),
    
    -- Match Pair #4 (ID / Cards / Others)
    (4, 4, 7, 'Student ID John Doe',     'Student ID card with red lanyard', '2026-10-25', 'Lost'),

    -- Other Lost Items (6 more)
    (1, 3, 2, 'Navy Blue Hoodie',        'Size M Champion hoodie left in cafeteria', '2026-10-02', 'Lost'),
    (2, 6, 4, 'Silver Rimmed Glasses',   'Prescription glasses in brown leather case', '2026-10-05', 'Lost'),
    (3, 1, 5, 'Silver iPad Pro 11-inch', 'Has a cracked corner near the volume button', '2026-10-12', 'Lost'),
    (4, 2, 1, 'Blue Spiral Notebook',    'Contains Physics formulas on the first 5 pages', '2026-10-18', 'Lost'),
    (1, 6, 3, 'Black Umbrella',          'Automatic folding umbrella with wooden handle', '2026-10-22', 'Lost'),
    (2, 7, 7, 'Water Bottle',            'HydroFlask 32oz olive green with stickers', '2026-10-28', 'Lost');


-- ============================================================
-- 3. Found_Items (10 items across October 2026)
-- Includes match pairs, private details, and required statuses ('Claim Pending', 'Returned')
-- ============================================================
INSERT INTO Found_Items (user_id, category_id, location_id, item_name, description, private_detail, date_found, status) VALUES
    -- Match Pair #1 Found (Electronics / Main Bldg Lobby)
    (3, 1, 1, 'Black iPhone 13',       'Black smartphone found near front desk', 'Wallpaper is a Golden Retriever dog', '2026-10-11', 'Found'),

    -- Match Pair #2 Found (Books & Notes / Library Reading Area)
    (4, 2, 3, 'Calculus 3 Textbook',     'Math textbook found on study table', 'Name J. Doe written inside back cover', '2026-10-16', 'Found'),

    -- Match Pair #3 Found (Keys / Parking Lot)
    (1, 5, 6, 'Toyota Car Keys with Fob', 'Car keys found dropped near parking slot 12', 'Blue lanyard has a campus sticker', '2026-10-20', 'Found'),

    -- Match Pair #4 Found (ID / Cards / Others) - Status: Claim Pending
    (2, 4, 7, 'Student ID John Doe',     'Student ID card found on bench', NULL, '2026-10-26', 'Claim Pending'),

    -- Other Found Items (6 more)
    -- Include 1 Returned item
    (3, 3, 2, 'Navy Blue Hoodie',        'Hoodie found on cafeteria chair', 'Small grease spot on right sleeve', '2026-10-03', 'Returned'),
    (4, 6, 4, 'Silver Rimmed Glasses',   'Found on locker bench', NULL, '2026-10-06', 'Found'),
    (1, 1, 5, 'Silver iPad Pro 11-inch', 'Found near registrar office waiting area', 'Serial number ends in X92', '2026-10-13', 'Found'),
    (2, 2, 1, 'Blue Spiral Notebook',    'Found on lobby table', NULL, '2026-10-19', 'Found'),
    (3, 6, 3, 'Black Umbrella',          'Found leaning against library bookshelf', NULL, '2026-10-23', 'Found'),
    (4, 7, 7, 'Water Bottle',            'Green bottle found near fountain', 'Scratched base', '2026-10-29', 'Found');
