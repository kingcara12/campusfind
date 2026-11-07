const pool = require('../config/db');

const STOP_WORDS = new Set("the and with for has have near left lost found item items my your our their this that these those a an in on at to from by or but is was were are be been being it its as if so then than when where what which who whom whose why how all any some no not only own same such very just now here there out up down off over under again once more most less least much many few several one two three first second last new old black white red blue green yellow brown pink purple orange gray grey silver gold large small big little long short wide narrow thick thin heavy light soft hard round square flat sharp smooth rough clean dirty wet dry hot cold warm cool free busy full empty open closed broken fixed working missing gone stolen".split(' '));

function extractKeywords(itemName, description) {
    const nameText = (itemName || '').toLowerCase();
    const descText = (description || '').toLowerCase();
    const nameWords = new Set(nameText.split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !STOP_WORDS.has(w)));
    const descWords = new Set(descText.split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !STOP_WORDS.has(w)));
    const allWords = new Set([...nameWords, ...descWords]);
    return { nameWords, descWords, allWords };
}

function scoreKeywords(lostKeywords, foundKeywords) {
    const lostAll = lostKeywords.allWords;
    const foundAll = foundKeywords.allWords;
    if (lostAll.size === 0 || foundAll.size === 0) return 0;
    let sharedCount = 0;
    for (const word of lostAll) {
        if (foundAll.has(word)) sharedCount++;
    }
    const smallerSetSize = Math.min(lostAll.size, foundAll.size);
    let score = 25 * (sharedCount / smallerSetSize);
    let nameSharedCount = 0;
    for (const word of lostKeywords.nameWords) {
        if (foundAll.has(word)) nameSharedCount++;
    }
    for (const word of foundKeywords.nameWords) {
        if (lostAll.has(word)) nameSharedCount++;
    }
    const bonus = Math.min(5, nameSharedCount);
    return Math.min(25, Math.round(score + bonus));
}

function scoreDate(dateLost, dateFound) {
    const lost = new Date(dateLost);
    const found = new Date(dateFound);
    if (found < lost) return 0;
    const diffMs = found - lost;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);
    if (diffDays <= 0) return 20;
    if (diffDays >= 7) return 0;
    return Math.round(20 * (1 - diffDays / 7));
}

function scoreLocation(lost, found) {
    if (lost.location_id && lost.location_id === found.location_id) return 25;
    if (lost.building && found.building && lost.building.trim() !== '' && found.building.trim() !== '' && lost.building === found.building) return 12;
    return 0;
}

function scoreCategory(lost, found) {
    if (lost.category_id && lost.category_id === found.category_id) return 30;
    return 0;
}

function scoreMatch(lost, found) {
    const categoryScore = scoreCategory(lost, found);
    const locationScore = scoreLocation(lost, found);
    const dateScore = scoreDate(lost.date_lost, found.date_found);
    const lostKeywords = extractKeywords(lost.item_name, lost.description);
    const foundKeywords = extractKeywords(found.item_name, found.description);
    const keywordScore = scoreKeywords(lostKeywords, foundKeywords);
    const total = categoryScore + locationScore + dateScore + keywordScore;
    return Math.min(100, Math.max(0, total));
}


async function findMatchesForLost(lostId) {
    const [lostRows] = await pool.query(
        `SELECT
            li.lost_id,
            li.user_id,
            li.category_id,
            li.location_id,
            li.item_name,
            li.description,
            li.date_lost,
            l.building
        FROM Lost_Items li
        LEFT JOIN Locations l ON li.location_id = l.location_id
        WHERE li.lost_id = ? AND li.status = 'Lost'`,
        [lostId]
    );

    if (lostRows.length === 0) return [];
    const lost = lostRows[0];

    const [foundRows] = await pool.query(
        `SELECT
            fi.found_id,
            fi.user_id,
            fi.category_id,
            fi.location_id,
            fi.item_name,
            fi.description,
            fi.date_found,
            l.building
        FROM Found_Items fi
        LEFT JOIN Locations l ON fi.location_id = l.location_id
        WHERE fi.status = 'Found'`
    );

    const newMatches = [];
    for (const found of foundRows) {
        if (lost.user_id === found.user_id) continue;
        const score = scoreMatch(lost, found);
        if (score >= 50) {
            const [result] = await pool.query(
                `INSERT IGNORE INTO Item_Matches (lost_id, found_id, match_score, status)
                 VALUES (?, ?, ?, 'Pending')`,
                [lost.lost_id, found.found_id, score]
            );
            if (result.affectedRows > 0) {
                const matchId = result.insertId;
                await pool.query(
                    `INSERT INTO Notifications (user_id, type, related_id, message)
                     VALUES (?, 'match', ?, ?)`,
                    [
                        lost.user_id,
                        matchId,
                        `Possible match found for your lost item: ${lost.item_name} (${score}% match)`
                    ]
                );
                newMatches.push({
                    match_id: matchId,
                    lost_id: lost.lost_id,
                    found_id: found.found_id,
                    match_score: score,
                    status: 'Pending'
                });
            }
        }
    }
    return newMatches;
}

async function findMatchesForFound(foundId) {
    const [foundRows] = await pool.query(
        `SELECT
            fi.found_id,
            fi.user_id,
            fi.category_id,
            fi.location_id,
            fi.item_name,
            fi.description,
            fi.date_found,
            l.building
        FROM Found_Items fi
        LEFT JOIN Locations l ON fi.location_id = l.location_id
        WHERE fi.found_id = ? AND fi.status = 'Found'`,
        [foundId]
    );

    if (foundRows.length === 0) return [];
    const found = foundRows[0];

    const [lostRows] = await pool.query(
        `SELECT
            li.lost_id,
            li.user_id,
            li.category_id,
            li.location_id,
            li.item_name,
            li.description,
            li.date_lost,
            l.building
        FROM Lost_Items li
        LEFT JOIN Locations l ON li.location_id = l.location_id
        WHERE li.status = 'Lost'`
    );

    const newMatches = [];
    for (const lost of lostRows) {
        if (lost.user_id === found.user_id) continue;
        const score = scoreMatch(lost, found);
        if (score >= 50) {
            const [result] = await pool.query(
                `INSERT IGNORE INTO Item_Matches (lost_id, found_id, match_score, status)
                 VALUES (?, ?, ?, 'Pending')`,
                [lost.lost_id, found.found_id, score]
            );
            if (result.affectedRows > 0) {
                const matchId = result.insertId;
                await pool.query(
                    `INSERT INTO Notifications (user_id, type, related_id, message)
                     VALUES (?, 'match', ?, ?)`,
                    [
                        lost.user_id,
                        matchId,
                        `Possible match found for your lost item: ${lost.item_name} (${score}% match)`
                    ]
                );
                newMatches.push({
                    match_id: matchId,
                    lost_id: lost.lost_id,
                    found_id: found.found_id,
                    match_score: score,
                    status: 'Pending'
                });
            }
        }
    }
    return newMatches;
}

module.exports = {
    scoreMatch,
    findMatchesForLost,
    findMatchesForFound
};
