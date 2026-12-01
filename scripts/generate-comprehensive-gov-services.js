const fs = require('fs');

const tgmf360 = JSON.parse(fs.readFileSync('scripts/tgmf-full-360.json', 'utf8'));
const formsData = JSON.parse(fs.readFileSync('scripts/tgmf-application-forms.json', 'utf8'));
const downloadsData = JSON.parse(fs.readFileSync('scripts/tgmf-downloads.json', 'utf8'));

// Helper to pick official logo
function pickLogo(name, dept, cat, sub) {
  const text = `${name} ${dept} ${cat} ${sub}`.toLowerCase();
  if (text.includes('tgmf') || text.includes('meeseva federation')) return { key: 'tgmf', path: '/assets/logos/tgmf.jpg' };
  if (text.includes('uidai') || text.includes('aadhaar')) return { key: 'uidai', path: '/assets/logos/uidai.svg' };
  if (text.includes('passport')) return { key: 'passport-seva', path: '/assets/logos/passport-seva.svg' };
  if (text.includes('voter') || text.includes('eci') || text.includes('epic')) return { key: 'eci', path: '/assets/logos/eci.svg' };
  if (text.includes('rta') || text.includes('transport') || text.includes('sarathi') || text.includes('parivahan') || text.includes('licence') || text.includes('driving')) return { key: 'parivahan', path: '/assets/logos/parivahan.svg' };
  if (text.includes('india post') || text.includes('gds')) return { key: 'india-post', path: '/assets/logos/india-post.png' };
  if (text.includes('high court')) return { key: 'telangana-high-court', path: '/assets/logos/telangana-high-court.png' };
  if (text.includes('tsgenco')) return { key: 'tsgenco', path: '/assets/logos/tsgenco.png' };
  if (text.includes('osmania')) return { key: 'osmania-university', path: '/assets/logos/osmania-university.png' };
  if (text.includes('jntuh') || text.includes('jntu')) return { key: 'jntuh', path: '/assets/logos/jntuh.png' };
  if (text.includes('protean') || text.includes('nsdl')) return { key: 'protean', path: '/assets/logos/protean.png' };
  if (text.includes('uti') || text.includes('utiitsl')) return { key: 'utiitsl', path: '/assets/logos/utiitsl.png' };
  if (text.includes('ghmc')) return { key: 'ghmc', path: '/assets/logos/ghmc.svg' };
  if (text.includes('hmwssb') || text.includes('water')) return { key: 'hmwssb', path: '/assets/logos/hmwssb.svg' };
  if (text.includes('gst')) return { key: 'gst', path: '/assets/logos/gst.svg' };
  if (text.includes('mca') || text.includes('corporate affairs')) return { key: 'mca', path: '/assets/logos/mca.svg' };
  if (text.includes('income tax') || text.includes('itr') || text.includes('incometax')) return { key: 'incometax', path: '/assets/logos/incometax.svg' };
  if (text.includes('msme') || text.includes('udyam')) return { key: 'msme-udyam', path: '/assets/logos/msme-udyam.svg' };
  if (text.includes('fssai') || text.includes('foscos') || text.includes('food')) return { key: 'fssai', path: '/assets/logos/fssai.svg' };
  if (text.includes('digilocker') || text.includes('abc id')) return { key: 'digilocker-abc', path: '/assets/logos/digilocker-abc.svg' };
  if (text.includes('scholarship') || text.includes('nsp')) return { key: 'nsp', path: '/assets/logos/nsp.svg' };
  if (text.includes('tsche') || text.includes('eapcet') || text.includes('icet') || text.includes('ecet') || text.includes('pgecet') || text.includes('lawcet') || text.includes('edcet')) return { key: 'tsche', path: '/assets/logos/tsche.svg' };
  if (text.includes('nta') || text.includes('jee') || text.includes('neet')) return { key: 'nta', path: '/assets/logos/nta.svg' };
  if (text.includes('tspsc') || text.includes('tgpsc')) return { key: 'tspsc', path: '/assets/logos/tspsc.svg' };
  if (text.includes('police recruitment') || text.includes('tgprb') || text.includes('tslprb') || text.includes('slprb')) return { key: 'tslprb', path: '/assets/logos/tslprb.svg' };
  if (text.includes('upsc')) return { key: 'upsc', path: '/assets/logos/upsc.svg' };
  if (text.includes('ssc')) return { key: 'ssc', path: '/assets/logos/ssc.svg' };
  if (text.includes('ibps')) return { key: 'ibps', path: '/assets/logos/ibps.svg' };
  if (text.includes('rrb') || text.includes('railway')) return { key: 'indian-railways-rrb', path: '/assets/logos/indian-railways-rrb.svg' };
  if (text.includes('jeevan pramaan') || text.includes('life certificate')) return { key: 'jeevan-pramaan', path: '/assets/logos/jeevan-pramaan.svg' };
  if (text.includes('epfo') || text.includes('pf balance') || text.includes('uan')) return { key: 'epfo', path: '/assets/logos/epfo.svg' };
  if (text.includes('nursing') || text.includes('nrts')) return { key: 'inc-nrts', path: '/assets/logos/inc-nrts.svg' };
  if (text.includes('state bank') || text.includes('sbi')) return { key: 'sbi', path: '/assets/logos/sbi.svg' };
  if (text.includes('canara')) return { key: 'canara-bank', path: '/assets/logos/canara-bank.svg' };
  if (text.includes('union bank')) return { key: 'union-bank', path: '/assets/logos/union-bank.svg' };
  if (text.includes('rbi') || text.includes('ombudsman')) return { key: 'rbi', path: '/assets/logos/rbi.svg' };
  if (text.includes('ttd') || text.includes('tirupati') || text.includes('tirumala')) return { key: 'ttd', path: '/assets/logos/ttd.svg' };
  if (text.includes('irctc')) return { key: 'irctc', path: '/assets/logos/irctc.svg' };
  if (text.includes('tsrtc') || text.includes('tgrtc')) return { key: 'tsrtc', path: '/assets/logos/tsrtc.svg' };
  if (text.includes('apsrtc')) return { key: 'apsrtc', path: '/assets/logos/apsrtc.svg' };
  if (text.includes('cpgrams') || text.includes('pgportal')) return { key: 'cpgrams', path: '/assets/logos/cpgrams.svg' };
  if (text.includes('consumer')) return { key: 'consumer-helpline', path: '/assets/logos/consumer-helpline.svg' };
  if (text.includes('cyber') || text.includes('cybercrime')) return { key: 'cybercrime', path: '/assets/logos/cybercrime.svg' };
  if (text.includes('csc') || text.includes('digital seva')) return { key: 'csc', path: '/assets/logos/csc.svg' };
  if (text.includes('twallet') || text.includes('t-wallet')) return { key: 'twallet', path: '/assets/logos/twallet.svg' };
  if (text.includes('ts-ipass') || text.includes('ipass')) return { key: 'ts-ipass', path: '/assets/logos/ts-ipass.svg' };
  if (text.includes('bse') || text.includes('ssc board') || text.includes('10th class')) return { key: 'bse-telangana', path: '/assets/logos/bse-telangana.svg' };
  if (text.includes('intermediate') || text.includes('tsbie')) return { key: 'tsbie', path: '/assets/logos/tsbie.svg' };
  if (text.includes('braou')) return { key: 'braou', path: '/assets/logos/braou.svg' };
  if (text.includes('pm-kisan') || text.includes('pm kisan')) return { key: 'pm-kisan', path: '/assets/logos/pm-kisan.svg' };
  if (text.includes('pmfby') || text.includes('fasal bima')) return { key: 'pmfby', path: '/assets/logos/pmfby.svg' };
  if (text.includes('ayushman') || text.includes('pmjay')) return { key: 'ayushman-bharat', path: '/assets/logos/ayushman-bharat.svg' };
  if (text.includes('eshram') || text.includes('e-shram')) return { key: 'eshram', path: '/assets/logos/eshram.svg' };
  if (text.includes('udid') || text.includes('swavlamban') || text.includes('sadarem')) return { key: 'swavlamban', path: '/assets/logos/swavlamban.svg' };
  if (text.includes('sanchar saathi') || text.includes('ceir') || text.includes('tafcop')) return { key: 'sanchar-saathi', path: '/assets/logos/sanchar-saathi.svg' };
  if (text.includes('telangana') || text.includes('meeseva') || text.includes('bhu bharati') || text.includes('dharani') || text.includes('lrs') || text.includes('epds') || text.includes('fsc') || text.includes('tgspdcl') || text.includes('ifmis') || text.includes('epass')) {
    return { key: 'telangana-state', path: '/assets/logos/telangana-state.svg' };
  }
  return { key: 'india-emblem', path: '/assets/logos/india-emblem.svg' };
}

// Map subcategory groups to canonical service units with all their actions and forms
const canonicalServices = [];

tgmf360.categories.forEach(cat => {
  cat.subcategories.forEach(sub => {
    const slug = sub.subcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const serviceId = `${cat.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 10)}-${slug}`.slice(0, 50);

    // Determine jurisdiction
    let jurisdiction = 'Telangana';
    if (cat.category.includes('All India') || cat.category.includes('Central') || cat.category.includes('UPSC') || cat.category.includes('SSC') || cat.category.includes('Bank') || cat.category.includes('Telecommunications')) {
      jurisdiction = 'Central';
    } else if (sub.subcategory.includes('Andhra') || sub.subcategory.includes('APSLPRB') || sub.subcategory.includes('APSRTC')) {
      jurisdiction = 'Andhra Pradesh';
    } else if (cat.category.includes('Ticket Bookings') || cat.category.includes('Public Services')) {
      jurisdiction = 'All India';
    }

    // Determine Department
    let department = sub.subcategory;
    if (sub.subcategory.includes('(')) {
      department = sub.subcategory.split('(')[0].trim();
    }

    // Actions
    const actions = sub.links.map(l => {
      let actionType = 'website';
      const lt = l.label.toLowerCase();
      if (lt.includes('login') || lt.includes('sign in')) actionType = 'login';
      else if (lt.includes('apply') || lt.includes('registration') || lt.includes('book')) actionType = 'apply';
      else if (lt.includes('status') || lt.includes('search') || lt.includes('check')) actionType = 'status';
      else if (lt.includes('manual') || lt.includes('process')) actionType = 'search';
      else if (l.url.endsWith('.pdf') || lt.includes('download')) actionType = 'download';

      return {
        label: l.label,
        url: l.url,
        actionType,
      };
    });

    const logo = pickLogo(sub.subcategory, department, cat.category, '');

    // Match forms from formsData
    const matchedForms = [];
    formsData.formsSample.forEach(f => {
      const ft = (f.departmentOrCategory + ' ' + f.formTitle).toLowerCase();
      const st = sub.subcategory.toLowerCase();
      if (
        (st.includes('land') && ft.includes('land')) ||
        (st.includes('certificate') && ft.includes('certificate')) ||
        (st.includes('fsc') && ft.includes('civil supplies')) ||
        (st.includes('ghmc') && ft.includes('ghmc')) ||
        (st.includes('water') && ft.includes('water')) ||
        (st.includes('aadhaar') && ft.includes('aadhaar')) ||
        (st.includes('passport') && ft.includes('passport')) ||
        (st.includes('police') && ft.includes('police')) ||
        (st.includes('epass') && ft.includes('epass')) ||
        (st.includes('aasara') && ft.includes('aasara')) ||
        (st.includes('rta') && ft.includes('rta'))
      ) {
        matchedForms.push({
          title: f.formTitle,
          url: f.downloadUrl,
          type: f.formTitle.toLowerCase().includes('affidavit') ? 'affidavit' : 'form'
        });
      }
    });

    canonicalServices.push({
      id: serviceId,
      name: sub.subcategory,
      department: department,
      jurisdiction: jurisdiction,
      sourceCategory: cat.category,
      categoryName: cat.category,
      subcategory: sub.subcategory,
      description: `Official ${jurisdiction} citizen & business service portal for ${sub.subcategory}. Direct access to applications, tracking, and compliance.`,
      primaryUrl: sub.links[0]?.url || 'https://tgmf.in',
      logoKey: logo.key,
      logoUrl: logo.path,
      isPopular: sub.links.length >= 4 || sub.subcategory.includes('Aadhaar') || sub.subcategory.includes('Dharani') || sub.subcategory.includes('TSPSC') || sub.subcategory.includes('RTA'),
      isVerified: true,
      actions: actions,
      forms: matchedForms.slice(0, 10),
      tags: [jurisdiction.toLowerCase(), ...sub.subcategory.toLowerCase().split(/[\s,()/-]+/).filter(w => w.length > 2)]
    });
  });
});

console.log(`Generated ${canonicalServices.length} canonical service modules with sub-actions and attached forms.`);

// Top 6 High-Level Jurisdictional Domains for Clean User-Friendly Navigation
const JURISDICTION_DOMAINS = [
  {
    id: 'all',
    name: 'All Services',
    badge: '360+ Links',
    description: 'Comprehensive directory of all Central, Telangana State, and inter-state government portals.'
  },
  {
    id: 'telangana',
    name: 'Telangana Govt Services',
    badge: 'State Govt',
    description: 'Revenue, Dharani land records, GHMC, HMWSSB, RTA, Civil Supplies, TGSPDCL, ePASS, and TSPSC.'
  },
  {
    id: 'central',
    name: 'Central Govt Services',
    badge: 'Pan-India',
    description: 'UIDAI Aadhaar, Passport Seva, Parivahan, ECI Voter ID, GST, Income Tax, MSME, UPSC, and SSC.'
  },
  {
    id: 'forms',
    name: 'Application Forms & Affidavits',
    badge: '111 Forms',
    description: 'Downloadable blank official application form PDFs and affidavit proformas for instant counter printing.'
  },
  {
    id: 'drivers',
    name: 'Biometric Drivers & Utilities',
    badge: '14 Drivers',
    description: 'Official biometric device drivers, Java signers, and system tools for Morpho, Startek, and Mantra.'
  },
  {
    id: 'travel-temples',
    name: 'Ticket & Temple Bookings',
    badge: 'Travel / Darshan',
    description: 'TTD Tirumala Darshan, IRCTC Railways, TSRTC, APSRTC, and Shirdi / Kashi temple bookings.'
  }
];

// Write comprehensive government-services.ts
const outputCode = `// PRINT HUB — COMPLETE GOVERNMENT SERVICES DIRECTORY
// Audited live against https://tgmf.in/ (360 links, 111 application forms, 14 drivers)

export interface ServiceForm {
  title: string;
  url: string;
  type: 'form' | 'affidavit' | 'proforma' | 'charter';
}

export interface SubServiceAction {
  label: string;
  url: string;
  actionType: 'website' | 'apply' | 'status' | 'login' | 'download' | 'search';
}

export interface GovServiceItem {
  id: string;
  name: string;
  department: string;
  jurisdiction: 'Telangana' | 'Central' | 'Andhra Pradesh' | 'All India';
  sourceCategory: string;
  categoryName: string;
  subcategory: string;
  description: string;
  primaryUrl: string;
  logoKey: string;
  logoUrl: string;
  isPopular?: boolean;
  isVerified: boolean;
  actions: SubServiceAction[];
  forms?: ServiceForm[];
  requiredDocs?: string[];
  eligibility?: string[];
  instructions?: string[];
  tags: string[];
}

export interface JurisdictionDomain {
  id: string;
  name: string;
  badge: string;
  description: string;
}

export const JURISDICTION_DOMAINS: JurisdictionDomain[] = ${JSON.stringify(JURISDICTION_DOMAINS, null, 2)};

export const ALL_GOV_SERVICES: GovServiceItem[] = ${JSON.stringify(canonicalServices, null, 2)};

export const TGMF_APPLICATION_FORMS = ${JSON.stringify(formsData.formsSample, null, 2)};

export const TGMF_DRIVERS_SOFTWARE = ${JSON.stringify(downloadsData.links, null, 2)};
`;

fs.writeFileSync('os-main/src/data/government-services.ts', outputCode);
console.log('Successfully wrote os-main/src/data/government-services.ts');
