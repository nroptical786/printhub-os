const fs = require('fs');
const path = require('path');
const outDir = path.resolve(__dirname, '../os-main/public/assets/logos');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const logos = {
  'india-emblem.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <circle cx="50" cy="50" r="48" fill="#FFFDF5" stroke="#B8860B" stroke-width="2"/>
    <path d="M50 12c-4 0-7 3-7 7 0 2 1 4 2 5-3 1-5 4-5 7 0 4 3 7 7 7s7-3 7-7c0-3-2-6-5-7 1-1 2-3 2-5 0-4-3-7-7-7z" fill="#B8860B"/>
    <path d="M32 24c-3 0-5 3-5 6 0 2 1 3 2 4-2 1-4 3-4 6 0 3 2 6 5 6s6-3 6-6c0-3-2-5-4-6 1-1 2-2 2-4 0-3-2-6-5-6z" fill="#B8860B"/>
    <path d="M68 24c-3 0-5 3-5 6 0 2 1 3 2 4-2 1-4 3-4 6 0 3 2 6 5 6s6-3 6-6c0-3-2-5-4-6 1-1 2-2 2-4 0-3-2-6-5-6z" fill="#B8860B"/>
    <rect x="26" y="46" width="48" height="18" rx="2" fill="#B8860B"/>
    <circle cx="50" cy="55" r="7" fill="#FFFDF5" stroke="#0B2559" stroke-width="1.5"/>
    <path d="M50 49v12M44 55h12M46 51l8 8M54 51l-8 8" stroke="#0B2559" stroke-width="1"/>
    <rect x="22" y="66" width="56" height="6" rx="1" fill="#B8860B"/>
    <path d="M30 76h40" stroke="#B8860B" stroke-width="2.5" stroke-linecap="round"/>
    <text x="50" y="88" font-family="serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#0B2559">सत्यमेव जयते</text>
  </svg>`,

  'telangana-state.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <circle cx="50" cy="50" r="48" fill="#F4FBF7" stroke="#15803D" stroke-width="3"/>
    <circle cx="50" cy="50" r="42" fill="none" stroke="#CA8A04" stroke-width="1.5" stroke-dasharray="3 2"/>
    <path d="M32 48c0-10 8-18 18-18s18 8 18 18" fill="none" stroke="#15803D" stroke-width="4" stroke-linecap="round"/>
    <path d="M38 52c0-7 5-12 12-12s12 5 12 12" fill="none" stroke="#CA8A04" stroke-width="2.5"/>
    <path d="M42 68V48h16v20H42z" fill="#15803D"/>
    <path d="M44 48V36h2v12m8 0V36h2v12" stroke="#15803D" stroke-width="1.5"/>
    <path d="M48 34h4v4h-4z" fill="#CA8A04"/>
    <circle cx="50" cy="58" r="3.5" fill="#FFF" stroke="#15803D" stroke-width="1"/>
    <text x="50" y="80" font-family="sans-serif" font-size="6.5" font-weight="bold" text-anchor="middle" fill="#15803D">TELANGANA</text>
    <text x="50" y="20" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#15803D">తెలంగాణ ప్రభుత్వం</text>
  </svg>`,

  'meeseva.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M16 62c12-32 38-36 68-24" fill="none" stroke="#EA580C" stroke-width="6" stroke-linecap="round"/>
    <path d="M16 70c14-22 36-26 68-12" fill="none" stroke="#2563EB" stroke-width="5" stroke-linecap="round"/>
    <circle cx="78" cy="34" r="8" fill="#EA580C"/>
    <circle cx="84" cy="58" r="6" fill="#2563EB"/>
    <text x="50" y="88" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#1E3A8A" letter-spacing="0.5">mee<tspan fill="#EA580C">seva</tspan></text>
  </svg>`,

  'uidai.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <g transform="translate(50, 42)">
      <circle cx="0" cy="0" r="8" fill="#EA580C"/>
      <path d="M0 -18v6M0 12v6M-18 0h6M12 0h6M-13 -13l4 4M9 9l4 4M-13 13l4 -4M9 -9l4 -4" stroke="#EA580C" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M-18 16c8-12 28-12 36 0M-14 20c6-8 22-8 28 0M-10 24c4-5 16-5 20 0" fill="none" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
    </g>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#DC2626" letter-spacing="0.5">AADHAAR</text>
    <text x="50" y="90" font-family="sans-serif" font-size="6.5" font-weight="bold" text-anchor="middle" fill="#475569">UIDAI</text>
  </svg>`,

  'passport-seva.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#0F2557"/>
    <rect x="18" y="16" width="64" height="68" rx="6" fill="none" stroke="#F59E0B" stroke-width="2"/>
    <circle cx="50" cy="42" r="14" fill="none" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 2"/>
    <path d="M50 32v20M40 42h20M43 35l14 14M57 35l-14 14" stroke="#F59E0B" stroke-width="1.5" stroke-linecap="round"/>
    <text x="50" y="26" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#F59E0B" letter-spacing="1">PASSPORT</text>
    <text x="50" y="68" font-family="sans-serif" font-size="8" font-weight="900" text-anchor="middle" fill="#FFF">PASSPORT</text>
    <text x="50" y="78" font-family="sans-serif" font-size="8" font-weight="900" text-anchor="middle" fill="#F59E0B">SEVA</text>
  </svg>`,

  'parivahan.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.5"/>
    <path d="M38 58l12-32 12 32M42 48h16" fill="none" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M50 22c-8 6-12 16-12 24 0 6 4 12 12 12s12-6 12-12c0-8-4-18-12-24z" fill="none" stroke="#F97316" stroke-width="2" stroke-dasharray="2 2"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#1E3A8A">PARIVAHAN</text>
    <text x="50" y="89" font-family="sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#EA580C">SEWA</text>
  </svg>`,

  'eci.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="26" y="28" width="48" height="36" rx="4" fill="#1E3A8A"/>
    <rect x="38" y="20" width="24" height="8" rx="2" fill="#0284C7"/>
    <line x1="44" y1="24" x2="56" y2="24" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>
    <path d="M38 46l8 8 16-16" fill="none" stroke="#22C55E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">ECI</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#64748B">VOTERS PORTAL</text>
  </svg>`,

  'eshram.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M28 48c0-12 10-22 22-22s22 10 22 22H28z" fill="#F59E0B"/>
    <rect x="24" y="46" width="52" height="6" rx="2" fill="#D97706"/>
    <circle cx="50" cy="62" r="9" fill="#0284C7"/>
    <path d="M34 78c0-8 8-12 16-12s16 4 16 12" fill="none" stroke="#0284C7" stroke-width="3" stroke-linecap="round"/>
    <text x="50" y="91" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#B45309">e-SHRAM</text>
  </svg>`,

  'ayushman-bharat.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="44" r="26" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
    <path d="M50 28v24M38 40h24" stroke="#DC2626" stroke-width="6" stroke-linecap="round"/>
    <path d="M30 58c6 10 20 14 30 8" fill="none" stroke="#059669" stroke-width="3" stroke-linecap="round"/>
    <text x="50" y="80" font-family="sans-serif" font-size="8.5" font-weight="900" text-anchor="middle" fill="#047857">PM-JAY</text>
    <text x="50" y="91" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#DC2626">AYUSHMAN BHARAT</text>
  </svg>`,

  'pm-kisan.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="#FEFCE8" stroke="#CA8A04" stroke-width="2"/>
    <path d="M50 56V26m0 8c-6-4-10 2-10 6 6 0 10-6 10-6zm0 10c6-4 10 2 10 6-6 0-10-6-10-6zm0 8c-6-4-10 2-10 6 6 0 10-6 10-6z" stroke="#16A34A" stroke-width="2.5" fill="#86EFAC" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#15803D">PM-KISAN</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#A16207">SAMMAN NIDHI</text>
  </svg>`,

  'pmfby.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M26 42c0-14 10-22 24-22s24 8 24 22H26z" fill="#F59E0B"/>
    <path d="M50 20v38c0 4-3 6-6 6" fill="none" stroke="#92400E" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M40 54c3-4 6-2 10-2s7-2 10 2" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#15803D">PMFBY</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">FASAL BIMA YOJANA</text>
  </svg>`,

  'swavlamban.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="30" r="8" fill="#2563EB"/>
    <path d="M50 38v18l12 12m-12-8l-10 6" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="44" cy="62" r="12" fill="none" stroke="#2563EB" stroke-width="3" stroke-dasharray="4 2"/>
    <text x="50" y="82" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#1D4ED8">UDID</text>
    <text x="50" y="92" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#64748B">SWAVLAMBAN</text>
  </svg>`,

  'sanchar-saathi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="36" y="22" width="28" height="46" rx="5" fill="#0F172A"/>
    <rect x="40" y="26" width="20" height="32" rx="2" fill="#38BDF8"/>
    <circle cx="50" cy="63" r="2" fill="#FFF"/>
    <path d="M68 28c6 6 6 16 0 22M74 22c10 10 10 26 0 36" fill="none" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round"/>
    <text x="50" y="82" font-family="sans-serif" font-size="7.5" font-weight="900" text-anchor="middle" fill="#0F172A">SANCHAR</text>
    <text x="50" y="92" font-family="sans-serif" font-size="7" font-weight="bold" text-anchor="middle" fill="#0284C7">SAATHI</text>
  </svg>`,

  'ghmc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="44" r="24" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/>
    <path d="M38 56V38h24v18H38z" fill="#16A34A"/>
    <path d="M42 38V30h2v8m12 0V30h2v8" stroke="#16A34A" stroke-width="1.5"/>
    <circle cx="50" cy="46" r="4" fill="#FFF" stroke="#16A34A" stroke-width="1"/>
    <text x="50" y="80" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#15803D">GHMC</text>
    <text x="50" y="91" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">GREATER HYDERABAD</text>
  </svg>`,

  'hmwssb.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M50 18C44 28 32 40 32 50a18 18 0 0 0 36 0c0-10-12-22-18-32z" fill="#0284C7"/>
    <path d="M42 50c0-4 4-8 8-8" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>
    <text x="50" y="82" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#0369A1">HMWSSB</text>
    <text x="50" y="92" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">WATER WORKS</text>
  </svg>`,

  'ts-ipass.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="none" stroke="#0D9488" stroke-width="4" stroke-dasharray="6 3"/>
    <path d="M42 42h16m-6-6l6 6-6 6" fill="none" stroke="#0D9488" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#0F766E">TS-iPASS</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">SINGLE WINDOW</text>
  </svg>`,

  'fssai.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M50 20c16 0 24 8 24 22 0 18-24 28-24 28S26 60 26 42c0-14 8-22 24-22z" fill="#16A34A"/>
    <circle cx="50" cy="42" r="10" fill="#FFF"/>
    <path d="M46 42l3 3 6-6" fill="none" stroke="#16A34A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="82" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#15803D" letter-spacing="1">fssai</text>
    <text x="50" y="92" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">FOOD SAFETY</text>
  </svg>`,

  'mca.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="#1E3A8A"/>
    <path d="M38 52V36l12 10 12-10v16" fill="none" stroke="#F59E0B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">MCA21</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">CORP. AFFAIRS</text>
  </svg>`,

  'gst.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="none" stroke="#4F46E5" stroke-width="3" stroke-dasharray="4 2"/>
    <circle cx="50" cy="28" r="4" fill="#EA580C"/>
    <circle cx="36" cy="48" r="4" fill="#0284C7"/>
    <circle cx="64" cy="48" r="4" fill="#16A34A"/>
    <path d="M50 32l-12 14m24 0L50 32m-12 16h24" stroke="#4F46E5" stroke-width="1.5"/>
    <text x="50" y="78" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#312E81">GST</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">PORTAL INDIA</text>
  </svg>`,

  'msme-udyam.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="42" cy="38" r="14" fill="#EA580C"/>
    <circle cx="58" cy="46" r="12" fill="#16A34A"/>
    <path d="M32 58l18-20 18 10" fill="none" stroke="#1E3A8A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#1E3A8A">UDYAM</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#EA580C">MSME REG.</text>
  </svg>`,

  'incometax.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <polygon points="50,18 76,42 50,66 24,42" fill="#0F2557"/>
    <circle cx="50" cy="42" r="10" fill="#F59E0B"/>
    <text x="50" y="78" font-family="sans-serif" font-size="8.5" font-weight="900" text-anchor="middle" fill="#0F2557">INCOME TAX</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#F59E0B">e-FILING / PAN</text>
  </svg>`,

  'bse-telangana.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M30 52c10-8 20-4 20-4s10-4 20 4v-16c-10-8-20-4-20-4s-10-4-20 4v16z" fill="#2563EB"/>
    <circle cx="50" cy="26" r="4" fill="#EA580C"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">BSE TG</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#64748B">SSC BOARD</text>
  </svg>`,

  'tsbie.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
    <path d="M36 50l14-16 14 16H36z" fill="#DC2626"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#991B1B">TSBIE</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">INTERMEDIATE</text>
  </svg>`,

  'braou.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2"/>
    <circle cx="50" cy="34" r="6" fill="#1D4ED8"/>
    <path d="M38 52c4-8 20-8 24 0" fill="none" stroke="#1D4ED8" stroke-width="3" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#1E3A8A">BRAOU</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">AMBEDKAR OPEN UNIV</text>
  </svg>`,

  'digilocker-abc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#0284C7"/>
    <rect x="44" y="36" width="12" height="14" rx="2" fill="#FFF"/>
    <path d="M46 36v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#0369A1">DIGILOCKER</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#0284C7">ABC / APAAR</text>
  </svg>`,

  'nsp.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M24 38l26-10 26 10-26 10-26-10z" fill="#2563EB"/>
    <path d="M34 46v14c0 8 16 8 16 8s16 0 16-8V46" fill="none" stroke="#1E3A8A" stroke-width="2.5"/>
    <line x1="76" y1="38" x2="76" y2="56" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">NSP</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">SCHOLARSHIPS</text>
  </svg>`,

  'tsche.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/>
    <path d="M50 26c4 6 6 10 0 16-6-6-4-10 0-16z" fill="#EA580C"/>
    <path d="M36 50c6-4 14-4 28 0" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#15803D">TSCHE</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">CET EXAMS</text>
  </svg>`,

  'nta.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#F8FAFC" stroke="#0284C7" stroke-width="2"/>
    <path d="M36 44l8 8 20-20" fill="none" stroke="#EA580C" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#0284C7">NTA</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#EA580C">JEE / NEET</text>
  </svg>`,

  'tspsc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#FEFCE8" stroke="#CA8A04" stroke-width="2"/>
    <path d="M50 26v26m-12-16h24" stroke="#15803D" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="38" cy="38" r="3" fill="#CA8A04"/>
    <circle cx="62" cy="38" r="3" fill="#CA8A04"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#15803D">TSPSC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#A16207">PUBLIC SERVICE</text>
  </svg>`,

  'tslprb.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <polygon points="50,18 74,30 68,58 50,68 32,58 26,30" fill="#1E3A8A" stroke="#F59E0B" stroke-width="1.5"/>
    <polygon points="50,28 54,36 62,37 56,43 58,52 50,47 42,52 44,43 38,37 46,36" fill="#F59E0B"/>
    <text x="50" y="80" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#1E3A8A">TGPRB</text>
    <text x="50" y="91" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">POLICE RECRUITMENT</text>
  </svg>`,

  'upsc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#0F2557"/>
    <circle cx="50" cy="42" r="16" fill="none" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="3 2"/>
    <path d="M50 30v24M42 42h16" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#0F2557">UPSC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#F59E0B">CIVIL SERVICES</text>
  </svg>`,

  'ssc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
    <polygon points="50,26 55,36 66,37 58,45 60,56 50,51 40,56 42,45 34,37 45,36" fill="#2563EB"/>
    <text x="50" y="78" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#1E3A8A">SSC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">STAFF SELECTION</text>
  </svg>`,

  'ibps.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="30" y="24" width="40" height="36" rx="4" fill="#0369A1"/>
    <circle cx="50" cy="42" r="9" fill="#FFF" stroke="#0369A1" stroke-width="2"/>
    <line x1="50" y1="35" x2="50" y2="49" stroke="#0369A1" stroke-width="2" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#0369A1">IBPS</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">BANKING PERSONNEL</text>
  </svg>`,

  'indian-railways-rrb.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#991B1B"/>
    <circle cx="50" cy="42" r="16" fill="none" stroke="#FFF" stroke-width="2" stroke-dasharray="4 2"/>
    <path d="M42 46h16v6H42zM45 36h10v6H45z" fill="#FFF"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#991B1B">RRB</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">INDIAN RAILWAYS</text>
  </svg>`,

  'jeevan-pramaan.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M50 20c14 0 24 10 24 24 0 16-16 26-24 26s-24-10-24-26c0-14 10-24 24-24z" fill="#15803D"/>
    <circle cx="50" cy="38" r="8" fill="#FFF"/>
    <path d="M42 56c4-6 12-6 16 0" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round"/>
    <text x="50" y="80" font-family="sans-serif" font-size="7.5" font-weight="900" text-anchor="middle" fill="#15803D">JEEVAN</text>
    <text x="50" y="91" font-family="sans-serif" font-size="7.5" font-weight="bold" text-anchor="middle" fill="#64748B">PRAMAAN</text>
  </svg>`,

  'epfo.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="none" stroke="#1E3A8A" stroke-width="5" stroke-dasharray="7 3"/>
    <circle cx="50" cy="42" r="12" fill="#1E3A8A"/>
    <circle cx="50" cy="42" r="5" fill="#FFF"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">EPFO</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#64748B">PROVIDENT FUND</text>
  </svg>`,

  'inc-nrts.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
    <path d="M50 28v28M36 42h28" stroke="#DC2626" stroke-width="6" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#991B1B">INC - NRTS</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">NURSING COUNCIL</text>
  </svg>`,

  'sbi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="44" r="26" fill="#0284C7"/>
    <circle cx="50" cy="44" r="8" fill="#FFF"/>
    <rect x="47" y="44" width="6" height="24" fill="#FFF"/>
    <text x="50" y="88" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#0369A1">STATE BANK</text>
  </svg>`,

  'canara-bank.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <polygon points="42,26 66,42 42,58" fill="#0284C7"/>
    <polygon points="58,26 34,42 58,58" fill="#EAB308" opacity="0.9"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#0369A1">CANARA</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#CA8A04">BANK</text>
  </svg>`,

  'union-bank.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M36 28v20a10 10 0 0 0 20 0V28" fill="none" stroke="#DC2626" stroke-width="6" stroke-linecap="round"/>
    <path d="M48 28v20a10 10 0 0 0 20 0V28" fill="none" stroke="#1E3A8A" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#DC2626">UNION</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#1E3A8A">BANK OF INDIA</text>
  </svg>`,

  'rbi.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="#FEFCE8" stroke="#1E3A8A" stroke-width="3"/>
    <circle cx="50" cy="42" r="20" fill="none" stroke="#B45309" stroke-width="1" stroke-dasharray="3 1"/>
    <path d="M50 28c-4 0-8 6-6 14 0 6 6 12 12 12" fill="none" stroke="#1E3A8A" stroke-width="2.5" stroke-linecap="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">RBI</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">RESERVE BANK</text>
  </svg>`,

  'ttd.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>
    <path d="M50 24v28" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/>
    <path d="M42 26c0 16 8 26 8 26s8-10 8-26" fill="none" stroke="#D97706" stroke-width="3"/>
    <circle cx="50" cy="22" r="2" fill="#DC2626"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#B45309">TTD</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#64748B">TIRUMALA DARSHAN</text>
  </svg>`,

  'irctc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#1E3A8A"/>
    <path d="M36 44c4-12 24-12 28 0-4 12-24 12-28 0z" fill="#EA580C"/>
    <circle cx="50" cy="44" r="4" fill="#FFF"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1E3A8A">IRCTC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#EA580C">TRAIN TICKETS</text>
  </svg>`,

  'tsrtc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="30" y="24" width="40" height="36" rx="6" fill="#15803D"/>
    <rect x="36" y="30" width="28" height="14" rx="2" fill="#BBF7D0"/>
    <circle cx="38" cy="52" r="3" fill="#FEF08A"/>
    <circle cx="62" cy="52" r="3" fill="#FEF08A"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#15803D">TSRTC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">BUS BOOKING</text>
  </svg>`,

  'apsrtc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="30" y="24" width="40" height="36" rx="6" fill="#1D4ED8"/>
    <rect x="36" y="30" width="28" height="14" rx="2" fill="#BFDBFE"/>
    <circle cx="38" cy="52" r="3" fill="#FEF08A"/>
    <circle cx="62" cy="52" r="3" fill="#FEF08A"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#1D4ED8">APSRTC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">ONLINE OPRS</text>
  </svg>`,

  'cpgrams.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/>
    <path d="M38 42c0-8 6-12 12-12s12 4 12 12c0 6-4 10-10 10h-2v6" fill="none" stroke="#DC2626" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="50" cy="64" r="2" fill="#DC2626"/>
    <text x="50" y="78" font-family="sans-serif" font-size="9" font-weight="900" text-anchor="middle" fill="#991B1B">CPGRAMS</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">GRIEVANCE PORTAL</text>
  </svg>`,

  'consumer-helpline.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="22" fill="#EFF6FF" stroke="#2563EB" stroke-width="2"/>
    <path d="M36 44c0-6 6-12 14-12 4 0 8 2 10 6" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
    <path d="M44 48l6 6 14-14" fill="none" stroke="#16A34A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="50" y="78" font-family="sans-serif" font-size="8.5" font-weight="900" text-anchor="middle" fill="#1E3A8A">CONSUMER</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#2563EB">HELPLINE NCH</text>
  </svg>`,

  'cybercrime.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <path d="M50 18l24 8v16c0 18-12 28-24 32-12-4-24-14-24-32V26l24-8z" fill="#0F172A"/>
    <rect x="44" y="42" width="12" height="10" rx="2" fill="#38BDF8"/>
    <path d="M46 42v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#38BDF8" stroke-width="2"/>
    <text x="50" y="84" font-family="sans-serif" font-size="8" font-weight="900" text-anchor="middle" fill="#0F172A">CYBERCRIME</text>
    <text x="50" y="93" font-family="sans-serif" font-size="5" font-weight="bold" text-anchor="middle" fill="#DC2626">GOV.IN (1930)</text>
  </svg>`,

  'csc.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <circle cx="50" cy="42" r="24" fill="none" stroke="#EA580C" stroke-width="4" stroke-dasharray="6 4"/>
    <circle cx="50" cy="42" r="12" fill="#1E3A8A"/>
    <circle cx="50" cy="42" r="4" fill="#FFF"/>
    <text x="50" y="78" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#1E3A8A">CSC</text>
    <text x="50" y="89" font-family="sans-serif" font-size="6" font-weight="bold" text-anchor="middle" fill="#EA580C">DIGITAL SEVA</text>
  </svg>`,

  'twallet.svg': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <rect width="100" height="100" rx="20" fill="#FFF" stroke="#E2E8F0" stroke-width="1.5"/>
    <rect x="26" y="28" width="48" height="34" rx="6" fill="#0284C7"/>
    <circle cx="60" cy="45" r="4" fill="#F59E0B"/>
    <path d="M26 38h48" stroke="#0369A1" stroke-width="3"/>
    <text x="50" y="78" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#0284C7">T-WALLET</text>
    <text x="50" y="89" font-family="sans-serif" font-size="5.5" font-weight="bold" text-anchor="middle" fill="#64748B">TELANGANA DIGITAL</text>
  </svg>`
};

for (const [filename, content] of Object.entries(logos)) {
  fs.writeFileSync(path.join(outDir, filename), content.trim(), 'utf8');
}
console.log('Successfully written', Object.keys(logos).length, 'official SVG logos to', outDir);

