// ==============================================
// MIGRATION SCRIPT - ADD SLUGS TO EXISTING DATA
// ==============================================

import { ref, get, update } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';
import { generateSlug, generateUniqueSlug } from './utils.js';

/**
 * Migrate all existing data to add slugs
 * Run this ONCE after deployment to add slugs to all old posts
 */
export async function migrateAllData() {
    console.log('🔄 Starting migration...');
    
    const categories = ['news', 'jobs', 'results', 'answerKeys', 'admitCards'];
    let totalMigrated = 0;
    let totalSkipped = 0;
    
    for (const category of categories) {
        const result = await migrateCategory(category);
        totalMigrated += result.migrated;
        totalSkipped += result.skipped;
    }
    
    console.log(`✅ Migration complete!`);
    console.log(`   - Migrated: ${totalMigrated} items`);
    console.log(`   - Skipped: ${totalSkipped} items (already had slugs)`);
    
    return { totalMigrated, totalSkipped };
}

/**
 * Migrate a single category
 */
async function migrateCategory(category) {
    console.log(`\n📦 Migrating category: ${category}`);
    
    try {
        const db = window.firebaseDatabase;
        const categoryRef = ref(db, category);
        const snapshot = await get(categoryRef);
        
        if (!snapshot.exists()) {
            console.log(`   ⚠️ No data found in ${category}`);
            return { migrated: 0, skipped: 0 };
        }
        
        const existingSlugs = [];
        const itemsToMigrate = [];
        
        // First pass: collect existing slugs and items needing migration
        snapshot.forEach(child => {
            const data = child.val();
            const key = child.key;
            
            if (data.slug) {
                // Already has slug
                existingSlugs.push(data.slug);
            } else if (data.title) {
                // Needs migration
                itemsToMigrate.push({ key, data });
            }
        });
        
        console.log(`   Found ${itemsToMigrate.length} items to migrate`);
        console.log(`   Found ${existingSlugs.length} items with existing slugs`);
        
        // Second pass: generate and save slugs
        let migrated = 0;
        for (const item of itemsToMigrate) {
            const baseSlug = generateSlug(item.data.title);
            const uniqueSlug = generateUniqueSlug(baseSlug, existingSlugs);
            
            // Update Firebase
            await update(ref(db, `${category}/${item.key}`), {
                slug: uniqueSlug
            });
            
            // Add to existing slugs to prevent duplicates
            existingSlugs.push(uniqueSlug);
            migrated++;
            
            console.log(`   ✓ ${item.data.title} → ${uniqueSlug}`);
        }
        
        return { 
            migrated, 
            skipped: existingSlugs.length - migrated 
        };
        
    } catch (error) {
        console.error(`   ❌ Error migrating ${category}:`, error);
        return { migrated: 0, skipped: 0 };
    }
}

/**
 * Verify migration - check if all items have slugs
 */
export async function verifyMigration() {
    console.log('🔍 Verifying migration...');
    
    const categories = ['news', 'jobs', 'results', 'answerKeys', 'admitCards'];
    let totalItems = 0;
    let itemsWithSlugs = 0;
    let itemsWithoutSlugs = 0;
    
    for (const category of categories) {
        const db = window.firebaseDatabase;
        const categoryRef = ref(db, category);
        const snapshot = await get(categoryRef);
        
        if (!snapshot.exists()) continue;
        
        snapshot.forEach(child => {
            const data = child.val();
            totalItems++;
            
            if (data.slug) {
                itemsWithSlugs++;
            } else {
                itemsWithoutSlugs++;
                console.log(`   ⚠️ Missing slug: ${category}/${child.key} - "${data.title}"`);
            }
        });
    }
    
    console.log(`\n📊 Verification Results:`);
    console.log(`   Total items: ${totalItems}`);
    console.log(`   Items with slugs: ${itemsWithSlugs}`);
    console.log(`   Items without slugs: ${itemsWithoutSlugs}`);
    
    if (itemsWithoutSlugs === 0) {
        console.log(`   ✅ All items have slugs!`);
    } else {
        console.log(`   ⚠️ ${itemsWithoutSlugs} items need migration`);
    }
    
    return { totalItems, itemsWithSlugs, itemsWithoutSlugs };
}

/**
 * Fix duplicate slugs (if any)
 */
export async function fixDuplicateSlugs() {
    console.log('🔧 Checking for duplicate slugs...');
    
    const categories = ['news', 'jobs', 'results', 'answerKeys', 'admitCards'];
    let totalFixed = 0;
    
    for (const category of categories) {
        const db = window.firebaseDatabase;
        const categoryRef = ref(db, category);
        const snapshot = await get(categoryRef);
        
        if (!snapshot.exists()) continue;
        
        const slugMap = new Map(); // slug -> [keys]
        
        // Collect all slugs
        snapshot.forEach(child => {
            const data = child.val();
            if (data.slug) {
                if (!slugMap.has(data.slug)) {
                    slugMap.set(data.slug, []);
                }
                slugMap.get(data.slug).push({ key: child.key, title: data.title });
            }
        });
        
        // Find duplicates
        for (const [slug, items] of slugMap.entries()) {
            if (items.length > 1) {
                console.log(`   ⚠️ Duplicate slug found: ${slug} (${items.length} items)`);
                
                // Keep first item, rename others
                for (let i = 1; i < items.length; i++) {
                    const item = items[i];
                    const newSlug = `${slug}-${i}`;
                    
                    await update(ref(db, `${category}/${item.key}`), {
                        slug: newSlug
                    });
                    
                    console.log(`      → Renamed to: ${newSlug}`);
                    totalFixed++;
                }
            }
        }
    }
    
    if (totalFixed === 0) {
        console.log('   ✅ No duplicate slugs found!');
    } else {
        console.log(`   ✅ Fixed ${totalFixed} duplicate slugs`);
    }
    
    return totalFixed;
}

/**
 * Run full migration check and fix
 */
export async function runFullMigration() {
    console.log('🚀 Running full migration process...\n');
    
    // Step 1: Migrate missing slugs
    await migrateAllData();
    
    // Step 2: Fix duplicates
    await fixDuplicateSlugs();
    
    // Step 3: Verify everything
    await verifyMigration();
    
    console.log('\n✅ Migration process complete!');
}

// Make functions available in browser console for manual execution
if (typeof window !== 'undefined') {
    window.migrateAllData = migrateAllData;
    window.verifyMigration = verifyMigration;
    window.fixDuplicateSlugs = fixDuplicateSlugs;
    window.runFullMigration = runFullMigration;
}

// Auto-run migration on page load if URL has ?migrate=true
if (typeof window !== 'undefined' && window.location.search.includes('migrate=true')) {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('🔄 Auto-migration triggered...');
        setTimeout(runFullMigration, 2000); // Wait for Firebase to initialize
    });
}
