const fs = require('fs');

const data = JSON.parse(fs.readFileSync('scripts/tgmf-extracted-raw.json', 'utf8'));
console.log('=== TGMF USEFUL LINKS REVERSE AUDIT ===');
console.log('Total categories:', data.totalCategories);
console.log('Total subcategories:', data.totalSubcategories);
console.log('Total links:', data.totalLinks);
console.log('');
data.categories.forEach((c, i) => {
  const linkCount = c.subcategories.reduce((acc, s) => acc + (s.linksCount || s.links.length), 0);
  console.log(`${i+1}. ${c.category} [${c.subcategories.length} subcategories, ${linkCount} links]`);
  c.subcategories.forEach((s, j) => {
    console.log(`   - ${s.subcategory} (${s.links ? s.links.length : s.linksCount} links)`);
  });
});

console.log('');
console.log('=== APPLICATION FORMS ===');
const forms = JSON.parse(fs.readFileSync('scripts/tgmf-application-forms.json', 'utf8'));
console.log('Total Forms:', forms.totalForms);
console.log('Forms by Category:', forms.byCategory);

console.log('');
console.log('=== DOWNLOADS (DRIVERS / TOOLS) ===');
const downloads = JSON.parse(fs.readFileSync('scripts/tgmf-downloads.json', 'utf8'));
console.log('Total Drivers/Software:', downloads.driversCount);
downloads.links.forEach(l => console.log(`   - ${l.label}: ${l.url}`));
