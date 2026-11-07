/**
 * Run matching for all lost items with status 'Lost'.
 * Loads .env, connects to the database, and runs findMatchesForLost on each lost item.
 * Prints summary of matches created and each pair's score.
 * Safe to run more than once (uses INSERT IGNORE to prevent duplicates).
 */

require('dotenv').config();
const pool = require('../config/db');
const { findMatchesForLost } = require('../services/matching');

async function runMatching() {
    console.log('=== CampusFind Matching Runner ===');
    console.log('Loading lost items with status "Lost"...');

    try {
        const [lostItems] = await pool.query(
            `SELECT lost_id, item_name FROM Lost_Items WHERE status = 'Lost'`
        );

        if (lostItems.length === 0) {
            console.log('No lost items found with status "Lost".');
            return;
        }

        console.log(`Found ${lostItems.length} lost item(s). Running matching...\n`);

        let totalNewMatches = 0;
        const allMatchDetails = [];

        for (const item of lostItems) {
            const newMatches = await findMatchesForLost(item.lost_id);

            if (newMatches.length > 0) {
                console.log(`  Lost item #${item.lost_id} "${item.item_name}": ${newMatches.length} new match(es)`);
                for (const match of newMatches) {
                    console.log(`    -> Match #${match.match_id}: found_id=${match.found_id}, score=${match.match_score}%`);
                    allMatchDetails.push({
                        lost_id: match.lost_id,
                        found_id: match.found_id,
                        score: match.match_score
                    });
                }
                totalNewMatches += newMatches.length;
            } else {
                console.log(`  Lost item #${item.lost_id} "${item.item_name}": no new matches`);
            }
        }

        console.log('\n=== Summary ===');
        console.log(`Total lost items processed: ${lostItems.length}`);
        console.log(`Total new matches created: ${totalNewMatches}`);

        if (allMatchDetails.length > 0) {
            console.log('\nMatch Details:');
            for (const m of allMatchDetails) {
                console.log(`  lost_id=${m.lost_id}, found_id=${m.found_id}, score=${m.score}%`);
            }
        }

    } catch (err) {
        console.error('Error running matching:', err);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

runMatching();
