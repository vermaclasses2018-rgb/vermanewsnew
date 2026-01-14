// ==============================================
// DYNAMIC SITEMAP GENERATOR
// ==============================================

import { ref, get } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

/**
 * Generate complete sitemap with all URLs
 */
export async function generateSitemap() {
    console.log('🗺️ Generating sitemap...');
    
    const baseUrl = window.location.origin;
    const currentDate = new Date().toISOString().split('T')[0];
    
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">

  <!-- Homepage -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <!-- Static Pages -->
  <url>
    <loc>${baseUrl}/index.html</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

  <url>
    <loc>${baseUrl}/view-more-news.html</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <url>
    <loc>${baseUrl}/view-more-jobs.html</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <url>
    <loc>${baseUrl}/view-more-results.html</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

  <url>
    <loc>${baseUrl}/view-more-answer-keys.html</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>

`;

    // Add dynamic content URLs
    const categories = [
        { path: 'news', urlPath: 'news', priority: '0.8' },
        { path: 'jobs', urlPath: 'job', priority: '0.8' },
        { path: 'results', urlPath: 'result', priority: '0.8' },
        { path: 'answerKeys', urlPath: 'answer-key', priority: '0.8' },
        { path: 'admitCards', urlPath: 'admit-card', priority: '0.8' }
    ];

    for (const category of categories) {
        const urls = await generateCategoryUrls(category, baseUrl);
        sitemap += urls;
    }

    sitemap += `</urlset>`;

    return sitemap;
}

/**
 * Generate URLs for a specific category
 */
async function generateCategoryUrls(category, baseUrl) {
    try {
        const db = window.firebaseDatabase;
        const categoryRef = ref(db, category.path);
        const snapshot = await get(categoryRef);

        if (!snapshot.exists()) {
            return '';
        }

        let urls = `  <!-- ${category.path.toUpperCase()} URLs -->\n`;

        snapshot.forEach(child => {
            const data = child.val();
            
            // Only include items with slugs
            if (data.slug && data.title) {
                const lastmod = data.timestamp 
                    ? new Date(data.timestamp).toISOString().split('T')[0]
                    : new Date().toISOString().split('T')[0];
                
                urls += `  <url>\n`;
                urls += `    <loc>${baseUrl}/${category.urlPath}/${data.slug}</loc>\n`;
                urls += `    <lastmod>${lastmod}</lastmod>\n`;
                urls += `    <changefreq>weekly</changefreq>\n`;
                urls += `    <priority>${category.priority}</priority>\n`;
                
                // Add image if available
                if (data.imageUrl) {
                    urls += `    <image:image>\n`;
                    urls += `      <image:loc>${data.imageUrl}</image:loc>\n`;
                    urls += `      <image:title>${escapeXml(data.title)}</image:title>\n`;
                    urls += `    </image:image>\n`;
                }
                
                // Add news-specific tags for news category
                if (category.path === 'news') {
                    const pubDate = data.timestamp 
                        ? new Date(data.timestamp).toISOString()
                        : new Date().toISOString();
                    
                    urls += `    <news:news>\n`;
                    urls += `      <news:publication>\n`;
                    urls += `        <news:name>VERMA NEWS</news:name>\n`;
                    urls += `        <news:language>en</news:language>\n`;
                    urls += `      </news:publication>\n`;
                    urls += `      <news:publication_date>${pubDate}</news:publication_date>\n`;
                    urls += `      <news:title>${escapeXml(data.title)}</news:title>\n`;
                    urls += `    </news:news>\n`;
                }
                
                urls += `  </url>\n\n`;
            }
        });

        return urls;

    } catch (error) {
        console.error(`Error generating URLs for ${category.path}:`, error);
        return '';
    }
}

/**
 * Escape XML special characters
 */
function escapeXml(text) {
    if (!text) return '';
    
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

/**
 * Download sitemap as XML file
 */
export async function downloadSitemap() {
    const sitemap = await generateSitemap();
    
    const blob = new Blob([sitemap], { type: 'application/xml' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sitemap.xml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    console.log('✅ Sitemap downloaded!');
}

/**
 * Display sitemap in console
 */
export async function showSitemap() {
    const sitemap = await generateSitemap();
    console.log(sitemap);
    return sitemap;
}

/**
 * Count URLs in sitemap
 */
export async function countSitemapUrls() {
    const sitemap = await generateSitemap();
    const urlCount = (sitemap.match(/<url>/g) || []).length;
    
    console.log(`📊 Total URLs in sitemap: ${urlCount}`);
    
    return urlCount;
}

/**
 * Validate sitemap
 */
export async function validateSitemap() {
    console.log('🔍 Validating sitemap...');
    
    const sitemap = await generateSitemap();
    const issues = [];
    
    // Check for valid XML
    try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(sitemap, 'application/xml');
        const parseError = xmlDoc.querySelector('parsererror');
        
        if (parseError) {
            issues.push('Invalid XML format');
        }
    } catch (error) {
        issues.push(`XML parsing error: ${error.message}`);
    }
    
    // Check for required elements
    if (!sitemap.includes('<urlset')) {
        issues.push('Missing <urlset> tag');
    }
    
    // Check URL count
    const urlCount = (sitemap.match(/<url>/g) || []).length;
    if (urlCount === 0) {
        issues.push('No URLs found in sitemap');
    }
    
    // Check for duplicate URLs
    const urls = sitemap.match(/<loc>(.*?)<\/loc>/g) || [];
    const uniqueUrls = new Set(urls);
    if (urls.length !== uniqueUrls.size) {
        issues.push(`Duplicate URLs found: ${urls.length - uniqueUrls.size} duplicates`);
    }
    
    if (issues.length === 0) {
        console.log('✅ Sitemap is valid!');
        console.log(`   Total URLs: ${urlCount}`);
    } else {
        console.log('⚠️ Sitemap has issues:');
        issues.forEach(issue => console.log(`   - ${issue}`));
    }
    
    return { valid: issues.length === 0, issues, urlCount };
}

// Make functions available globally for console access
if (typeof window !== 'undefined') {
    window.generateSitemap = generateSitemap;
    window.downloadSitemap = downloadSitemap;
    window.showSitemap = showSitemap;
    window.countSitemapUrls = countSitemapUrls;
    window.validateSitemap = validateSitemap;
}

// Instructions for usage
console.log(`
📚 Sitemap Generator Commands:
   generateSitemap()     - Generate sitemap XML
   downloadSitemap()     - Download sitemap.xml file
   showSitemap()         - Display sitemap in console
   countSitemapUrls()    - Count total URLs
   validateSitemap()     - Check for issues
`);
