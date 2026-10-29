-- ============================================================
-- CampusFind – Campus Lost and Found Management System
-- Database Schema  |  IT 314 Final Project
-- Re-runnable: DROP statements appear in reverse FK order
-- ============================================================

CREATE DATABASE IF NOT EXISTS campusfind;
USE campusfind;

-- ============================================================
-- DROP TABLES in reverse-dependency order so FKs never block
-- ============================================================
DROP TABLE IF EXISTS Notifications;
DROP TABLE IF EXISTS Claims;
DROP TABLE IF EXISTS Item_Matches;
DROP TABLE IF EXISTS Found_Items;
DROP TABLE IF EXISTS Lost_Items;
DROP TABLE IF EXISTS Locations;
DROP TABLE IF EXISTS Categories;
DROP TABLE IF EXISTS Users;

-- ============================================================
-- 1. Users
-- ============================================================
CREATE TABLE Users (
    user_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('user','admin') NOT NULL DEFAULT 'user',
    user_type     ENUM('student','faculty','staff') NOT NULL,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 2. Categories
-- ============================================================
CREATE TABLE Categories (
    category_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 3. Locations
-- ============================================================
CREATE TABLE Locations (
    location_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL UNIQUE,
    building      VARCHAR(100),
    area          VARCHAR(100),
    description   VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 4. Lost_Items
-- ============================================================
CREATE TABLE Lost_Items (
    lost_id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNSIGNED NOT NULL,
    category_id INT UNSIGNED,
    location_id INT UNSIGNED,
    item_name   VARCHAR(150) NOT NULL,
    description TEXT,
    date_lost   DATE NOT NULL,
    status      ENUM('Lost','Found','Claim Pending','Returned') NOT NULL DEFAULT 'Lost',
    photo_path  VARCHAR(255),
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lost_user     FOREIGN KEY (user_id)     REFERENCES Users(user_id)          ON DELETE CASCADE,
    CONSTRAINT fk_lost_category FOREIGN KEY (category_id) REFERENCES Categories(category_id) ON DELETE SET NULL,
    CONSTRAINT fk_lost_location FOREIGN KEY (location_id) REFERENCES Locations(location_id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ============================================================
-- 5. Found_Items
-- ============================================================
CREATE TABLE Found_Items (
    found_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        INT UNSIGNED NOT NULL,
    category_id    INT UNSIGNED,
    location_id    INT UNSIGNED,
    item_name      VARCHAR(150) NOT NULL,
    description    TEXT,
    private_detail TEXT,
    date_found     DATE NOT NULL,
    status         ENUM('Lost','Found','Claim Pending','Returned') NOT NULL DEFAULT 'Found',
    photo_path     VARCHAR(255),
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_found_user     FOREIGN KEY (user_id)     REFERENCES Users(user_id)          ON DELETE CASCADE,
    CONSTRAINT fk_found_category FOREIGN KEY (category_id) REFERENCES Categories(category_id) ON DELETE SET NULL,
    CONSTRAINT fk_found_location FOREIGN KEY (location_id) REFERENCES Locations(location_id)  ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 6. Item_Matches
-- ============================================================
CREATE TABLE Item_Matches (
    match_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    lost_id     INT UNSIGNED NOT NULL,
    found_id    INT UNSIGNED NOT NULL,
    match_score TINYINT UNSIGNED DEFAULT 0,
    status      ENUM('Pending','Confirmed','Rejected') NOT NULL DEFAULT 'Pending',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_match_lost  FOREIGN KEY (lost_id)  REFERENCES Lost_Items(lost_id)   ON DELETE CASCADE,
    CONSTRAINT fk_match_found FOREIGN KEY (found_id) REFERENCES Found_Items(found_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 7. Claims
-- ============================================================
CREATE TABLE Claims (
    claim_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    found_id          INT UNSIGNED NOT NULL,
    claimant_id       INT UNSIGNED NOT NULL,
    status            ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
    proof_description TEXT NOT NULL,
    admin_id          INT UNSIGNED,
    admin_remarks     TEXT,
    created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at       DATETIME,
    CONSTRAINT fk_claim_found    FOREIGN KEY (found_id)    REFERENCES Found_Items(found_id) ON DELETE CASCADE,
    CONSTRAINT fk_claim_claimant FOREIGN KEY (claimant_id) REFERENCES Users(user_id)        ON DELETE CASCADE,
    CONSTRAINT fk_claim_admin    FOREIGN KEY (admin_id)    REFERENCES Users(user_id)        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- 8. Notifications
-- ============================================================
CREATE TABLE Notifications (
    notification_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id         INT UNSIGNED NOT NULL,
    message         VARCHAR(500) NOT NULL,
    is_read         TINYINT(1) NOT NULL DEFAULT 0,
    type            ENUM('match','claim','system') NOT NULL DEFAULT 'system',
    related_id      INT UNSIGNED,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Seed data: default categories
-- ============================================================
INSERT INTO Categories (name, description) VALUES
    ('Electronics',   'Phones, laptops, earphones, chargers, etc.'),
    ('Books & Notes', 'Textbooks, notebooks, printed papers'),
    ('Clothing',      'Jackets, shirts, bags, hats'),
    ('ID / Cards',    'School IDs, ATM cards, library cards'),
    ('Keys',          'House keys, car keys, locker keys'),
    ('Accessories',   'Jewelry, watches, glasses, umbrellas'),
    ('Others',        'Items that do not fit other categories');

-- ============================================================
-- Seed data: default campus locations
-- ============================================================
INSERT INTO Locations (location_name, building, area, description) VALUES
    ('Main Building Lobby',      'Main Building',  'Lobby',        'Ground floor lobby area'),
    ('Main Building Cafeteria',  'Main Building',  'Cafeteria',    'Ground floor cafeteria'),
    ('Library Reading Area',     'Library',        'Reading Area', 'Main reading hall'),
    ('Gym Locker Room',          'Gym',            'Locker Room',  'Student locker area'),
    ('Admin Building Registrar', 'Admin Building', 'Registrar',    'Near registrar office'),
    ('Parking Lot',              'Parking Lot',     NULL,          'Campus parking area'),
    ('Others',                   'Others',          NULL,          'Location not listed above');

