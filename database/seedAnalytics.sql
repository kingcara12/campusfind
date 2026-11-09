-- ============================================================
-- CampusFind – Analytics Demo Data (DEMO DATA)
-- IT 314 Final Project
-- Adds ~40 lost items and ~30 found items spread across
-- the past 10 months (Jan-Oct 2026) for analytics testing.
-- Uses only existing user_ids (1-5), category_ids (1-7),
-- and location_ids (1-7) from schema.sql / seed.sql.
-- Does NOT touch Users, Claims, Item_Matches, Notifications.
-- ============================================================

USE campusfind;

-- ============================================================
-- Lost_Items (~40 items across Jan-Oct 2026)
-- Categories weighted: Electronics(1), Books(2), Clothing(3) are most common
-- Locations weighted: Lobby(1), Library(3), Cafeteria(2) are most common
-- ============================================================
INSERT INTO Lost_Items (user_id, category_id, location_id, item_name, description, date_lost, status, photo_path) VALUES
-- January 2026
(1, 1, 1, 'Black iPhone 12',         'Black phone, cracked screen protector',     '2026-01-05', 'Lost', NULL),
(2, 2, 3, 'Organic Chemistry Textbook','Brown cover, highlighted pages',            '2026-01-08', 'Lost', NULL),
(3, 3, 2, 'Grey Hoodie',             'Size L, Nike logo on chest',                '2026-01-12', 'Lost', NULL),
(4, 1, 1, 'AirPods Pro',             'White case, left earbud missing',           '2026-01-15', 'Lost', NULL),
(1, 5, 6, 'House Keys on Red Lanyard','Two keys, one with blue tag',               '2026-01-18', 'Lost', NULL),
(2, 6, 4, 'Ray-Ban Sunglasses',      'Black frames, scratched left lens',         '2026-01-22', 'Lost', NULL),
(3, 2, 3, 'Physics Lab Notebook',    'Green spiral, formulas on cover',           '2026-01-25', 'Lost', NULL),
(4, 7, 7, 'Black Backpack',          'JanSport, water bottle pocket torn',        '2026-01-28', 'Lost', NULL),

-- February 2026
(1, 1, 1, 'Silver MacBook Air',      '13-inch, sticker on lid',                   '2026-02-02', 'Lost', NULL),
(2, 1, 3, 'iPad Mini',               'Space grey, smart folio case',              '2026-02-06', 'Lost', NULL),
(3, 2, 1, 'History Textbook',        'Blue cover, dog-eared pages',               '2026-02-10', 'Lost', NULL),
(4, 3, 2, 'Black Windbreaker',       'North Face, size M',                        '2026-02-14', 'Lost', NULL),
(1, 4, 5, 'Staff ID Badge',          'Blue lanyard, photo visible',               '2026-02-17', 'Lost', NULL),
(2, 1, 6, 'Samsung Galaxy S22',      'Phantom black, cracked back',               '2026-02-20', 'Lost', NULL),
(3, 3, 3, 'Beanie Hat',              'Grey knit, pom-pom on top',                 '2026-02-23', 'Lost', NULL),
(4, 6, 7, 'Apple Watch Band',        'Sport band, blue, 42mm',                    '2026-02-27', 'Lost', NULL);

-- March 2026
(1, 1, 1, 'Wireless Earbuds',        'Sony WH-1000XM4, black',                    '2026-03-03', 'Lost', NULL),
(2, 2, 3, 'Calculus Textbook',       'Stewart 8th edition, red cover',            '2026-03-07', 'Lost', NULL),
(3, 3, 2, 'Denim Jacket',            'Levi\'s, medium, button missing',           '2026-03-11', 'Lost', NULL),
(4, 1, 1, 'Phone Charger',           'Anker 65W, white cable',                    '2026-03-15', 'Lost', NULL),
(1, 5, 6, 'Bike Lock Keys',          'Two small keys on ring',                    '2026-03-19', 'Lost', NULL),
(2, 2, 3, 'English Novel',           'Paperback, annotated margins',              '2026-03-22', 'Lost', NULL),
(3, 7, 4, 'Gym Water Bottle',        'Red Nalgene, scratched',                    '2026-03-26', 'Lost', NULL),
(4, 1, 5, 'Portable Charger',        '10000mAh, black, one port loose',           '2026-03-29', 'Lost', NULL),

-- April 2026
(1, 1, 1, 'Google Pixel 7',          'Obsidian, screen protector peeling',        '2026-04-02', 'Lost', NULL),
(2, 2, 3, 'Biology Textbook',        'Campbell, green cover, sticky notes',       '2026-04-05', 'Lost', NULL),
(3, 3, 2, 'Cardigan Sweater',        'Cream color, size S, missing button',       '2026-04-09', 'Lost', NULL),
(4, 4, 7, 'Library Card',            'Plastic, barcode worn',                     '2026-04-12', 'Lost', NULL),
(1, 1, 3, 'Bluetooth Speaker',       'JBL Flip 5, blue',                          '2026-04-16', 'Lost', NULL),
(2, 6, 1, 'Prescription Glasses',    'Thin metal frames, blue case',              '2026-04-19', 'Lost', NULL),
(3, 3, 6, 'Running Shoes',           'Nike Air Zoom, size 10, muddy',             '2026-04-23', 'Lost', NULL),
(4, 2, 3, 'Notebook Set',            '3 Moleskine notebooks, rubber band',        '2026-04-26', 'Lost', NULL),

-- May 2026
(1, 1, 1, 'iPhone 14',               'Midnight, clear case',                      '2026-05-01', 'Lost', NULL),
(2, 2, 1, 'Statistics Textbook',     'Hardcover, CD included',                    '2026-05-05', 'Lost', NULL),
(3, 3, 2, 'Flannel Shirt',           'Red/black plaid, size L',                   '2026-05-08', 'Lost', NULL),
(4, 1, 3, 'Tablet Stylus',           'Apple Pencil 2, tip worn',                  '2026-05-12', 'Lost', NULL),
(1, 5, 6, 'Locker Key',              'Small silver key, number 24',               '2026-05-15', 'Lost', NULL),
(2, 6, 4, 'Reading Glasses',         '+2.00, black plastic frames',               '2026-05-19', 'Lost', NULL),
(3, 2, 3, 'Sketchbook',              'Hardbound, charcoal drawings',              '2026-05-22', 'Lost', NULL),
(4, 7, 7, 'Travel Mug',              'Contigo, stainless steel, dented lid',      '2026-05-26', 'Lost', NULL),

-- June 2026
(1, 1, 1, 'Wireless Mouse',          'Logitech MX Master 3, graphite',            '2026-06-02', 'Lost', NULL),
(2, 2, 3, 'Economics Textbook',      'Mankiw, blue cover',                        '2026-06-05', 'Lost', NULL),
(3, 3, 2, 'Baseball Cap',            'NY Yankees, faded navy',                    '2026-06-09', 'Lost', NULL),
(4, 1, 1, 'USB-C Hub',               '7-in-1, silver, HDMI port loose',           '2026-06-13', 'Lost', NULL),
(1, 4, 5, 'Gym Membership Card',     'Plastic, key tag broken',                   '2026-06-16', 'Lost', NULL),
(2, 1, 6, 'External SSD',            'Samsung T7 1TB, blue light',                '2026-06-20', 'Lost', NULL),
(3, 3, 3, 'Scarf',                   'Wool, grey/white striped',                  '2026-06-23', 'Lost', NULL),
(4, 6, 7, 'Wallet',                  'Brown leather, ID window cracked',          '2026-06-27', 'Lost', NULL),

-- July 2026
(1, 1, 1, 'Noise Cancelling Headphones','Bose QC45, black',                       '2026-07-01', 'Lost', NULL),
(2, 2, 3, 'Psychology Textbook',     'Myers, yellow cover',                       '2026-07-04', 'Lost', NULL),
(3, 3, 2, 'Light Jacket',            'Uniqlo, black, packable',                   '2026-07-08', 'Lost', NULL),
(4, 1, 1, 'Charging Cable Set',      '3 cables: USB-C, Lightning, Micro-USB',     '2026-07-11', 'Lost', NULL),
(1, 5, 6, 'Car Key Fob',             'Honda, 3 buttons, scratch on back',         '2026-07-15', 'Lost', NULL),
(2, 2, 3, 'Poetry Collection',       'Paperback, dog-eared',                      '2026-07-18', 'Lost', NULL),
(3, 7, 4, 'Yoga Mat',                'Purple, rolled with strap',                 '2026-07-22', 'Lost', NULL),
(4, 1, 5, 'Webcam',                  'Logitech C920, clip loose',                 '2026-07-25', 'Lost', NULL),

-- August 2026
(1, 1, 1, 'Kindle Paperwhite',       '8GB, black, screen scratched',              '2026-08-02', 'Lost', NULL),
(2, 2, 3, 'Chemistry Textbook',      'Zumdahl, white cover',                      '2026-08-05', 'Lost', NULL),
(3, 3, 2, 'Trench Coat',             'Beige, size M, belt missing',               '2026-08-09', 'Lost', NULL),
(4, 1, 1, 'Mechanical Keyboard',     'Keychron K2, brown switches',               '2026-08-12', 'Lost', NULL),
(1, 4, 7, 'Access Card',             'White RFID, lanyard clip broken',           '2026-08-16', 'Lost', NULL),
(2, 1, 3, 'Gaming Mouse',            'Razer DeathAdder, green lights',            '2026-08-19', 'Lost', NULL),
(3, 3, 6, 'Gloves',                  'Black leather, touchscreen tips',           '2026-08-23', 'Lost', NULL),
(4, 2, 3, 'Planner',                 'Leuchtturm1917, dotted, 2026',              '2026-08-26', 'Lost', NULL),

-- September 2026
(1, 1, 1, 'iPhone 13 Mini',          'Pink, silicone case',                       '2026-09-01', 'Lost', NULL),
(2, 2, 1, 'Anatomy Atlas',           'Netter, large format',                      '2026-09-04', 'Lost', NULL),
(3, 3, 2, 'Puffer Vest',             'Patagonia, navy, size S',                   '2026-09-08', 'Lost', NULL),
(4, 1, 3, 'Drawing Tablet',          'Wacom Intuos, pen included',                '2026-09-11', 'Lost', NULL),
(1, 5, 6, 'Mailbox Key',             'Brass, numbered 12',                        '2026-09-15', 'Lost', NULL),
(2, 6, 4, 'Sunglasses',              'Oakley, matte black, polarized',            '2026-09-18', 'Lost', NULL),
(3, 2, 3, 'Journal',                 'Leather cover, refillable',                 '2026-09-22', 'Lost', NULL),
(4, 7, 7, 'Lunch Box',               'Bento style, blue, missing divider',        '2026-09-25', 'Lost', NULL),

-- October 2026
(1, 1, 1, 'Apple Watch Series 8',    'Silver aluminium, sport band',              '2026-10-02', 'Lost', NULL),
(2, 2, 3, 'Literature Anthology',    'Norton, thin pages',                        '2026-10-06', 'Lost', NULL),
(3, 3, 2, 'Rain Jacket',             'Columbia, red, waterproof',                 '2026-10-09', 'Lost', NULL),
(4, 1, 1, 'Laptop Stand',            'Aluminium, foldable',                       '2026-10-12', 'Lost', NULL),
(1, 4, 5, 'Parking Permit',          'Sticker, corner peeling',                   '2026-10-16', 'Lost', NULL),
(2, 1, 6, 'Drone',                   'DJI Mini 3, grey, propellor guard',         '2026-10-19', 'Lost', NULL),
(3, 3, 3, 'Socks Pack',              '6 pairs, assorted colors',                  '2026-10-23', 'Lost', NULL),
(4, 2, 3, 'Dictionary',              'Oxford, compact, worn corners',             '2026-10-26', 'Lost', NULL);

-- ============================================================
-- Found_Items (~30 items across Jan-Oct 2026)
-- ~10 Returned, ~3 Claim Pending, rest Found
-- Same category/location weighting as Lost_Items
-- ============================================================
INSERT INTO Found_Items (user_id, category_id, location_id, item_name, description, private_detail, date_found, status, photo_path) VALUES
-- January 2026
(3, 1, 1, 'Black iPhone 12',         'Found on lobby sofa',                       'Dog photo wallpaper',                  '2026-01-06', 'Returned', NULL),
(4, 2, 3, 'Chemistry Textbook',      'On library table',                          'Name on first page',                   '2026-01-09', 'Found', NULL),
(1, 3, 2, 'Grey Hoodie',             'Cafeteria chair',                           'Nike tag faded',                       '2026-01-13', 'Claim Pending', NULL),
(2, 1, 1, 'AirPods Case Only',       'Front desk',                                'Left earbud inside',                   '2026-01-16', 'Found', NULL),
(3, 5, 6, 'Key Ring with 3 Keys',    'Parking lot near entrance',                 'One key says "MAIL"',                  '2026-01-19', 'Returned', NULL),
(4, 6, 4, 'Sunglasses',              'Gym bench',                                 'Small scratch right lens',             '2026-01-23', 'Found', NULL),

-- February 2026
(1, 1, 1, 'MacBook Air',             'Lobby charging station',                    'Sticker: "Code Life"',               '2026-02-03', 'Returned', NULL),
(2, 2, 3, 'History Book',            'Reading area shelf',                        'Library stamp inside',                 '2026-02-07', 'Found', NULL),
(3, 3, 2, 'Black Windbreaker',       'Cafeteria lost & found box',                'North Face tag',                       '2026-02-11', 'Found', NULL),
(4, 4, 5, 'Staff Badge',             'Registrar waiting area',                    'Photo: Dr. Lee',                     '2026-02-18', 'Returned', NULL),
(1, 1, 6, 'Samsung Phone',           'Parking slot 12',                           'Cracked back glass',                   '2026-02-21', 'Found', NULL),
(2, 3, 3, 'Beanie',                  'Library entrance',                          'Pom-pom loose',                        '2026-02-24', 'Claim Pending', NULL),

-- March 2026
(3, 1, 1, 'Sony Headphones',         'Main lobby bench',                          'Case in backpack',                     '2026-03-04', 'Returned', NULL),
(4, 2, 3, 'Calculus Book',           'Study table 3',                             'Highlighted Chapter 5',                '2026-03-08', 'Found', NULL),
(1, 3, 2, 'Denim Jacket',            'Cafeteria coat rack',                       'Levi\'s patch',                         '2026-03-12', 'Found', NULL),
(2, 1, 1, 'Anker Charger',           'Front desk',                                'Cable frayed',                         '2026-03-16', 'Returned', NULL),
(3, 5, 6, 'Bike Keys',               'Bike rack near gym',                        'Two keys, one bent',                   '2026-03-20', 'Found', NULL),
(4, 2, 3, 'Novel',                   'Library return cart',                       'Bookmark at page 120',                 '2026-03-23', 'Found', NULL),

-- April 2026
(1, 1, 1, 'Pixel 7',                 'Lobby info desk',                           'Obsidian color',                       '2026-04-03', 'Returned', NULL),
(2, 2, 3, 'Biology Textbook',        'Reading area',                              'Green cover',                          '2026-04-06', 'Found', NULL),
(3, 3, 2, 'Cardigan',                'Cafeteria chair',                           'Missing button',                       '2026-04-10', 'Found', NULL),
(4, 4, 7, 'Library Card',            'Others bench',                              'Barcode worn',                         '2026-04-13', 'Returned', NULL),
(1, 1, 3, 'JBL Speaker',             'Library entrance',                          'Blue, charged',                        '2026-04-17', 'Found', NULL),
(2, 6, 1, 'Glasses',                 'Main lobby',                                'Metal frames',                         '2026-04-20', 'Found', NULL),

-- May 2026
(3, 1, 1, 'iPhone 14',               'Front desk',                                'Midnight, clear case',                 '2026-05-02', 'Returned', NULL),
(4, 2, 1, 'Statistics Book',         'Lobby table',                               'CD unopened',                          '2026-05-06', 'Found', NULL),
(1, 3, 2, 'Flannel Shirt',           'Cafeteria',                                 'Size L tag',                           '2026-05-09', 'Found', NULL),
(2, 1, 3, 'Apple Pencil',            'Library desk',                              'Tip worn',                             '2026-05-13', 'Claim Pending', NULL),
(3, 5, 6, 'Locker Key',              'Gym locker room',                           'Number 24',                            '2026-05-16', 'Returned', NULL),
(4, 6, 4, 'Reading Glasses',         'Gym bench',                                 '+2.00',                                '2026-05-20', 'Found', NULL),

-- June 2026
(1, 1, 1, 'Logitech Mouse',          'Main lobby',                                'MX Master 3',                          '2026-06-03', 'Returned', NULL),
(2, 2, 3, 'Economics Textbook',      'Library table',                             'Blue cover',                           '2026-06-06', 'Found', NULL),
(3, 3, 2, 'Baseball Cap',            'Cafeteria',                                 'NY Yankees',                           '2026-06-10', 'Found', NULL),
(4, 1, 1, 'USB-C Hub',               'Front desk',                                '7-in-1',                               '2026-06-14', 'Found', NULL),
(1, 4, 5, 'Gym Card',                'Registrar',                                 'Key tag broken',                       '2026-06-17', 'Returned', NULL),
(2, 1, 6, 'Samsung SSD',             'Parking lot',                               'T7 1TB',                               '2026-06-21', 'Found', NULL),

-- July 2026
(3, 1, 1, 'Bose Headphones',         'Lobby sofa',                                'QC45 black',                           '2026-07-02', 'Returned', NULL),
(4, 2, 3, 'Psychology Book',         'Reading area',                              'Yellow cover',                         '2026-07-05', 'Found', NULL),
(1, 3, 2, 'Uniqlo Jacket',           'Cafeteria rack',                            'Packable, black',                      '2026-07-09', 'Found', NULL),
(2, 1, 1, 'Cable Set',               'Front desk',                                '3 cables',                             '2026-07-12', 'Found', NULL),
(3, 5, 6, 'Honda Key Fob',           'Parking entrance',                          '3 buttons',                            '2026-07-16', 'Returned', NULL),
(4, 2, 3, 'Poetry Book',             'Library shelf',                             'Dog-eared',                            '2026-07-19', 'Found', NULL),

-- August 2026
(1, 1, 1, 'Kindle',                  'Main lobby',                                'Paperwhite, scratched',                '2026-08-03', 'Returned', NULL),
(2, 2, 3, 'Chemistry Book',          'Library',                                   'White cover',                          '2026-08-06', 'Found', NULL),
(3, 3, 2, 'Trench Coat',             'Cafeteria',                                 'Beige, no belt',                       '2026-08-10', 'Found', NULL),
(4, 1, 1, 'Mechanical Keyboard',     'Front desk',                                'Keychron K2',                          '2026-08-13', 'Found', NULL),
(1, 4, 7, 'Access Card',             'Others bench',                              'RFID',                                 '2026-08-17', 'Returned', NULL),
(2, 1, 3, 'Razer Mouse',             'Library entrance',                          'Green lights',                         '2026-08-20', 'Found', NULL),

-- September 2026
(3, 1, 1, 'iPhone 13 Mini',          'Lobby',                                     'Pink case',                            '2026-09-02', 'Returned', NULL),
(4, 2, 1, 'Anatomy Atlas',           'Main lobby table',                          'Netter',                               '2026-09-05', 'Found', NULL),
(1, 3, 2, 'Patagonia Vest',          'Cafeteria',                                 'Navy, size S',                         '2026-09-09', 'Found', NULL),
(2, 1, 3, 'Wacom Tablet',            'Library desk',                              'Pen included',                         '2026-09-12', 'Found', NULL),
(3, 5, 6, 'Mailbox Key',             'Parking lot',                               'Brass #12',                            '2026-09-16', 'Returned', NULL),
(4, 6, 4, 'Oakley Sunglasses',       'Gym',                                       'Polarized',                            '2026-09-19', 'Found', NULL),

-- October 2026
(1, 1, 1, 'Apple Watch',             'Front desk',                                'Series 8, silver',                     '2026-10-03', 'Returned', NULL),
(2, 2, 3, 'Literature Anthology',    'Library',                                   'Norton',                               '2026-10-07', 'Found', NULL),
(3, 3, 2, 'Columbia Rain Jacket',    'Cafeteria',                                 'Red',                                  '2026-10-10', 'Found', NULL),
(4, 1, 1, 'Laptop Stand',            'Lobby',                                     'Aluminium',                            '2026-10-13', 'Found', NULL),
(1, 4, 5, 'Parking Permit',          'Registrar',                                 'Sticker',                              '2026-10-17', 'Returned', NULL),
(2, 1, 6, 'DJI Drone',               'Parking lot',                               'Mini 3',                               '2026-10-20', 'Found', NULL);




