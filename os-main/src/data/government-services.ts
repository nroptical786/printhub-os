// PRINT HUB — COMPLETE GOVERNMENT SERVICES DIRECTORY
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

export const JURISDICTION_DOMAINS: JurisdictionDomain[] = [
  {
    "id": "all",
    "name": "GOIT Services",
    "badge": "Directory",
    "description": "Comprehensive directory of all Central, Telangana State, and inter-state government portals."
  },
  {
    "id": "telangana",
    "name": "Telangana Govt Services",
    "badge": "State Govt",
    "description": "Revenue, Dharani land records, GHMC, HMWSSB, RTA, Civil Supplies, TGSPDCL, ePASS, and TSPSC."
  },
  {
    "id": "central",
    "name": "Central Govt Services",
    "badge": "Pan-India",
    "description": "UIDAI Aadhaar, Passport Seva, Parivahan, ECI Voter ID, GST, Income Tax, MSME, UPSC, and SSC."
  },
  {
    "id": "forms",
    "name": "Application Forms & Affidavits",
    "badge": "111 Forms",
    "description": "Downloadable blank official application form PDFs and affidavit proformas for instant counter printing."
  },
  {
    "id": "drivers",
    "name": "Biometric Drivers & Utilities",
    "badge": "14 Drivers",
    "description": "Official biometric device drivers, Java signers, and system tools for Morpho, Startek, and Mantra."
  },
  {
    "id": "travel-temples",
    "name": "Ticket & Temple Bookings",
    "badge": "Travel / Darshan",
    "description": "TTD Tirumala Darshan, IRCTC Railways, TSRTC, APSRTC, and Shirdi / Kashi temple bookings."
  }
];

export const ALL_GOV_SERVICES: GovServiceItem[] = [
  {
    "id": "meeseva-fr-meeseva-franchise-links",
    "name": "MeeSeva Franchise Links",
    "department": "MeeSeva Franchise Links",
    "jurisdiction": "Telangana",
    "sourceCategory": "MeeSeva Franchise Links",
    "categoryName": "MeeSeva Franchise Links",
    "subcategory": "MeeSeva Franchise Links",
    "description": "Official Telangana citizen & business service portal for MeeSeva Franchise Links. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://ts.meeseva.telangana.gov.in/meeseva/home.htm",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "MeeSeva 2.0 - Home",
        "url": "https://ts.meeseva.telangana.gov.in/meeseva/home.htm",
        "actionType": "website"
      },
      {
        "label": "TGTS SCA - Franchise Login",
        "url": "https://tstssca.telangana.gov.in/TSTSPORTAL/userinterface/DeliveryChannel/UserLogin.aspx",
        "actionType": "login"
      },
      {
        "label": "TGOnline - Franchise Login",
        "url": "https://securetsonline.in/apportal/userinterface/DeliveryChannel/Login.aspx",
        "actionType": "login"
      },
      {
        "label": "Twallet - Home",
        "url": "https://twallet.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "CSC Digital Seva - VLE Services",
        "url": "https://digitalseva.csc.gov.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "meeseva",
      "franchise",
      "links"
    ]
  },
  {
    "id": "public-ser-centralized-public-grievance-redressal-",
    "name": "Centralized Public Grievance Redressal And Monitoring System",
    "department": "Centralized Public Grievance Redressal And Monitoring System",
    "jurisdiction": "All India",
    "sourceCategory": "Public Services - Grievance Redressal",
    "categoryName": "Public Services - Grievance Redressal",
    "subcategory": "Centralized Public Grievance Redressal And Monitoring System",
    "description": "Official All India citizen & business service portal for Centralized Public Grievance Redressal And Monitoring System. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://pgportal.gov.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "CPGRAMS - Home",
        "url": "https://pgportal.gov.in/",
        "actionType": "website"
      },
      {
        "label": "CPGRAMS - Sign In / Register Grievance",
        "url": "https://pgportal.gov.in/Signin",
        "actionType": "login"
      },
      {
        "label": "CPGRAMS - Grievance Status",
        "url": "https://pgportal.gov.in/Status",
        "actionType": "status"
      },
      {
        "label": "CPGRAMS - Appeal Status",
        "url": "https://pgportal.gov.in/Appeal/Status",
        "actionType": "status"
      },
      {
        "label": "CPGRAMS - Process Flow",
        "url": "https://pgportal.gov.in/Home/ProcessFlow",
        "actionType": "search"
      }
    ],
    "forms": [],
    "tags": [
      "all india",
      "centralized",
      "public",
      "grievance",
      "redressal",
      "and",
      "monitoring",
      "system"
    ]
  },
  {
    "id": "g2c-servic-land-services-bhu-bharati-igrs-telangan",
    "name": "Land Services (Bhu Bharati & IGRS Telangana)",
    "department": "Land Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Land Services (Bhu Bharati & IGRS Telangana)",
    "description": "Official Telangana citizen & business service portal for Land Services (Bhu Bharati & IGRS Telangana). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://bhubharati.telangana.gov.in/homePage?lang=en",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Bhu Bharati - Home",
        "url": "https://bhubharati.telangana.gov.in/homePage?lang=en",
        "actionType": "website"
      },
      {
        "label": "Bhu Bharati - User Manuals",
        "url": "https://bhubharati.telangana.gov.in/Bhubharati_userManuals",
        "actionType": "search"
      },
      {
        "label": "Bhu Bharati - Citizen Login>",
        "url": "https://bhubharati.telangana.gov.in/Citizen",
        "actionType": "login"
      },
      {
        "label": "Bhu Bharati - Check Application Status",
        "url": "https://bhubharati.telangana.gov.in/ApplicationStatus",
        "actionType": "status"
      },
      {
        "label": "IGRS Telangana - Home",
        "url": "https://registration.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "IGRS Telangana - Know Your SRO",
        "url": "https://registration.telangana.gov.in/knowYourSro.htm",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "land",
      "services",
      "bhu",
      "bharati",
      "igrs",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-land-regularization-scheme-lrs-2020",
    "name": "Land Regularization Scheme (LRS) - 2020",
    "department": "Land Regularization Scheme",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Land Regularization Scheme (LRS) - 2020",
    "description": "Official Telangana citizen & business service portal for Land Regularization Scheme (LRS) - 2020. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://lrs.telangana.gov.in/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "LRS 2020 - Home",
        "url": "https://lrs.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "LRS 2020 - Citizen Login",
        "url": "https://lrs.telangana.gov.in/layouts/Citizenlogin.aspx",
        "actionType": "login"
      },
      {
        "label": "LRS 2020 - Change Mobile Number",
        "url": "https://lrs.telangana.gov.in/layouts/BDEx5UpN9wWT",
        "actionType": "website"
      },
      {
        "label": "LRS 2020 - Application Search",
        "url": "https://lrs.telangana.gov.in/layouts/0revU5XZO4JF",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "land",
      "regularization",
      "scheme",
      "lrs",
      "2020"
    ]
  },
  {
    "id": "g2c-servic-rta-services-telangana",
    "name": "RTA Services - Telangana",
    "department": "RTA Services - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "RTA Services - Telangana",
    "description": "Official Telangana citizen & business service portal for RTA Services - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.transport.telangana.gov.in/",
    "logoKey": "parivahan",
    "logoUrl": "/assets/logos/parivahan.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "RTA Telangana - Home",
        "url": "https://www.transport.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Online Services",
        "url": "https://www.tgtransport.net/tgcfstonline/",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Green Tax Payment",
        "url": "https://tgtransport.net/TGCFSTONLINE/OnlineTransactions/GreenTaxOnline.aspx",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Quarterly Tax Payment",
        "url": "https://tgtransport.net/TGCFSTONLINE/OnlineFeeCollection/TAxPayOnline.aspx",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Green Tax Receipt",
        "url": "https://tgtransport.net/TGCFSTONLINE/OnlineTransactions/OnlineGreenTaxRecieptReprint.aspx",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Quarterly Tax Receipt",
        "url": "https://tgtransport.net/TGCFSTONLINE/OnlineFeeCollection/OnlineTaxReceiptReprint.aspx",
        "actionType": "website"
      },
      {
        "label": "RTA Telangana - Vehicle Registration Search",
        "url": "https://tgtransport.net/TGCFSTONLINE/Reports/VehicleRegistrationSearch.aspx",
        "actionType": "apply"
      },
      {
        "label": "RTA Telangana - Driving Licence Search",
        "url": "https://tgtransport.net/TGCFSTONLINE/Reports/OnlineLicenceSearch.aspx",
        "actionType": "status"
      },
      {
        "label": "RTA Telangana - Licence / RC Postal Delivery Status",
        "url": "https://tgtransport.net/TGCFSTONLINE/reports/applicationstatussearch.aspx",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "rta",
      "services",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-food-security-card-services-telangana",
    "name": "Food Security Card Services - Telangana",
    "department": "Food Security Card Services - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Food Security Card Services - Telangana",
    "description": "Official Telangana citizen & business service portal for Food Security Card Services - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://epds.telangana.gov.in/",
    "logoKey": "fssai",
    "logoUrl": "/assets/logos/fssai.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "FSC Home",
        "url": "https://epds.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "FSC Search - With Aadhaar",
        "url": "https://epds.telangana.gov.in/FoodSecurityAct/?wicket:bookmarkablePage=:nic.fsc.reports.SearchAadhaarNoDetails",
        "actionType": "status"
      },
      {
        "label": "FSC Print",
        "url": "https://epds.telangana.gov.in/FoodSecurityAct/?wicket:bookmarkablePage=:nic.fsc.foodsecurity.FscSearch",
        "actionType": "website"
      },
      {
        "label": "FSC Application Status Search",
        "url": "https://epds.telangana.gov.in/FoodSecurityAct/?wicket:bookmarkablePage=:nic.fsc.foodsecurity.FscApplicationSearch",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "food",
      "security",
      "card",
      "services",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-ghmc-services",
    "name": "GHMC Services",
    "department": "GHMC Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "GHMC Services",
    "description": "Official Telangana citizen & business service portal for GHMC Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.ghmc.gov.in/",
    "logoKey": "ghmc",
    "logoUrl": "/assets/logos/ghmc.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "GHMC - Home",
        "url": "https://www.ghmc.gov.in/",
        "actionType": "website"
      },
      {
        "label": "GHMC Building Permission - Citizen Search",
        "url": "http://dpms.ghmc.telangana.gov.in/AutoDCR.Common2/CitizenSearch/publicsearch.aspx?sName=GHMC&edFlag=0&iVal=1",
        "actionType": "status"
      },
      {
        "label": "Property Tax Payment",
        "url": "https://onlinepayments.ghmc.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Trade License Payment",
        "url": "https://onlinepayments.ghmc.gov.in/TLTax/TLPayment",
        "actionType": "website"
      },
      {
        "label": "Vacant Land Tax Payment",
        "url": "https://onlinepayments.ghmc.gov.in/VLT/ShowVLT_Main",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "ghmc",
      "services"
    ]
  },
  {
    "id": "g2c-servic-hmwssb-services",
    "name": "HMWSSB Services",
    "department": "HMWSSB Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "HMWSSB Services",
    "description": "Official Telangana citizen & business service portal for HMWSSB Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.hyderabadwater.gov.in/en/",
    "logoKey": "hmwssb",
    "logoUrl": "/assets/logos/hmwssb.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "HMWSSB - Home",
        "url": "https://www.hyderabadwater.gov.in/en/",
        "actionType": "website"
      },
      {
        "label": "20KL Free Water Supply - Registration",
        "url": "https://bms.hyderabadwater.gov.in/20kl/FreeWaterSupplyRegistration",
        "actionType": "apply"
      },
      {
        "label": "Search CAN No",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/search-your-account-nocan",
        "actionType": "status"
      },
      {
        "label": "Apply for New Connection",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/apply-water-and-sewerage-connection",
        "actionType": "apply"
      },
      {
        "label": "Enhance Existing Water Connection",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/enhance-your-water-connection",
        "actionType": "website"
      },
      {
        "label": "Apply for Second Connection",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/apply-second-connection",
        "actionType": "apply"
      },
      {
        "label": "Upload SHORTFALL Documents for Feasibility",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/upload-shortfall-documents-feasibility-swc-file",
        "actionType": "website"
      },
      {
        "label": "Upload Documents for Feasibility",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/upload-shortfall-documents-feasibility-connection",
        "actionType": "website"
      },
      {
        "label": "Know Connection/Application Status",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/know-your-connection-status",
        "actionType": "status"
      },
      {
        "label": "Download Documents related to Connection/Application",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/download-document-related-your-connection",
        "actionType": "download"
      },
      {
        "label": "Pay Connection Charges",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/pay-your-connection-charges",
        "actionType": "website"
      },
      {
        "label": "Register Mobile Number",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/register-mobile-number",
        "actionType": "website"
      },
      {
        "label": "Register Email Id",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/customers-services/register-email-address",
        "actionType": "website"
      },
      {
        "label": "Documents required for New Connection",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/documents-submit-new-connection",
        "actionType": "website"
      },
      {
        "label": "Indemnity Bond Formats",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/prospective-consumer-services/indemnity-bond-format",
        "actionType": "website"
      },
      {
        "label": "Guidelines for New Connection",
        "url": "https://www.hyderabadwater.gov.in/en/index.php/services/information-services/guidelines-new-connections",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "hmwssb",
      "services"
    ]
  },
  {
    "id": "g2c-servic-labour-department-telangana",
    "name": "Labour Department - Telangana",
    "department": "Labour Department - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Labour Department - Telangana",
    "description": "Official Telangana citizen & business service portal for Labour Department - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://labour.telangana.gov.in/home.do",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Home",
        "url": "https://labour.telangana.gov.in/home.do",
        "actionType": "website"
      },
      {
        "label": "Login",
        "url": "https://labour.telangana.gov.in/Entrepreneur.do",
        "actionType": "login"
      },
      {
        "label": "Edit Incomplete MeeSeva Application",
        "url": "https://labour.telangana.gov.in/meesevaEdit.do",
        "actionType": "website"
      },
      {
        "label": "Track Application Status",
        "url": "https://labour.telangana.gov.in/TrackApplicationStatus.do",
        "actionType": "status"
      },
      {
        "label": "Verify Certificate/License",
        "url": "https://labour.telangana.gov.in/VerifyApplicationStatus.do",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "labour",
      "department",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-police-department-services-telangana",
    "name": "Police Department Services - Telangana",
    "department": "Police Department Services - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Police Department Services - Telangana",
    "description": "Official Telangana citizen & business service portal for Police Department Services - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://rachakondapolice.telangana.gov.in/information/how-to-obtain.html",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Know - How To Obtain",
        "url": "https://rachakondapolice.telangana.gov.in/information/how-to-obtain.html",
        "actionType": "website"
      },
      {
        "label": "Automated PVC & PCC System - User Guide",
        "url": "https://pvc.tspolice.gov.in/User-Guide.pdf",
        "actionType": "download"
      },
      {
        "label": "Automated PVC & PCC System - Help Line Numbers",
        "url": "https://pvc.tspolice.gov.in/HelpLineNumbers.pdf",
        "actionType": "download"
      },
      {
        "label": "Automated PVC & PCC System - Home Page",
        "url": "https://pvc.tspolice.gov.in/policeverificationandclearence",
        "actionType": "website"
      },
      {
        "label": "Police Verification Certificate (PVC) - Apply (For Individual)",
        "url": "https://pvc.tspolice.gov.in/police-verification-form",
        "actionType": "apply"
      },
      {
        "label": "Police Verification Certificate (PVC) - Required Documents List",
        "url": "https://pvc.tspolice.gov.in/documents_individual_pvc.pdf",
        "actionType": "download"
      },
      {
        "label": "Police Clearance Certificate (PCC) - Apply (For Individual)",
        "url": "https://pvc.tspolice.gov.in/police-clearence-form",
        "actionType": "apply"
      },
      {
        "label": "Police Clearance Certificate (PCC) - Required Documents List",
        "url": "https://pvc.tspolice.gov.in/documents_individual_pcc.pdf",
        "actionType": "download"
      },
      {
        "label": "Telangana State Police Portal - Home",
        "url": "https://policeportal.tspolice.gov.in/index.htm",
        "actionType": "website"
      },
      {
        "label": "Installation of GANESH IDOLS 2025 - Intimation to Police",
        "url": "https://policeportal.tspolice.gov.in/indxNew1.htm?",
        "actionType": "website"
      },
      {
        "label": "Installation of GANESH IDOLS 2025 - Print Acknowledgement",
        "url": "https://policeportal.tspolice.gov.in/printApplication.htm?",
        "actionType": "website"
      },
      {
        "label": "Traffic eChallan - Public View",
        "url": "https://echallan.tspolice.gov.in/publicview/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "police",
      "department",
      "services",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-tgspdcl-services",
    "name": "TGSPDCL Services",
    "department": "TGSPDCL Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "TGSPDCL Services",
    "description": "Official Telangana citizen & business service portal for TGSPDCL Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.tgsouthernpower.org/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TGSPDCL - Home",
        "url": "https://www.tgsouthernpower.org/",
        "actionType": "website"
      },
      {
        "label": "New Connection & Title Transfer Application",
        "url": "https://webportal.tgsouthernpower.org/onlinecsc/",
        "actionType": "website"
      },
      {
        "label": "Payment Against Estimation",
        "url": "https://webportal.tgsouthernpower.org/TGSPDCL/PaymentPending.jsp",
        "actionType": "website"
      },
      {
        "label": "Application Status",
        "url": "https://www.tgsouthernpower.org/serviceconnectionstatus",
        "actionType": "status"
      },
      {
        "label": "Know USC Number with SC Number",
        "url": "https://www.tgsouthernpower.org/knowyourusn",
        "actionType": "website"
      },
      {
        "label": "Bill Enquiry LT",
        "url": "https://www.tgsouthernpower.org/onlinebillenquiry",
        "actionType": "website"
      },
      {
        "label": "Know Cases against USKC",
        "url": "https://webportal.tgsouthernpower.org/TGSPDCL/MATS_ONLINE/Uniqscno_pay.jsp",
        "actionType": "website"
      },
      {
        "label": "Mobile No Update",
        "url": "https://www.tgsouthernpower.org/updatemobilenumber",
        "actionType": "website"
      },
      {
        "label": "Download Forms, Document Proforma, etc",
        "url": "https://www.tgsouthernpower.org/downloads",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "tgspdcl",
      "services"
    ]
  },
  {
    "id": "g2c-servic-social-welfare-loans-tgobmms-telangana",
    "name": "Social Welfare Loans - TGOBMMS - Telangana",
    "department": "Social Welfare Loans - TGOBMMS - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Social Welfare Loans - TGOBMMS - Telangana",
    "description": "Official Telangana citizen & business service portal for Social Welfare Loans - TGOBMMS - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tgobmms.cgg.gov.in/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "TGOBMMS - Home",
        "url": "https://tgobmms.cgg.gov.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "social",
      "welfare",
      "loans",
      "tgobmms",
      "telangana"
    ]
  },
  {
    "id": "g2c-servic-directorate-of-employment-training-tela",
    "name": "Directorate of Employment & Training - Telangana",
    "department": "Directorate of Employment & Training - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "G2C Services - Telangana Govt.",
    "categoryName": "G2C Services - Telangana Govt.",
    "subcategory": "Directorate of Employment & Training - Telangana",
    "description": "Official Telangana citizen & business service portal for Directorate of Employment & Training - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://employment.telangana.gov.in/LoginPage.aspx",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Login",
        "url": "https://employment.telangana.gov.in/LoginPage.aspx",
        "actionType": "login"
      },
      {
        "label": "Sign Up",
        "url": "https://www.employment.telangana.gov.in/NewSignup.aspx",
        "actionType": "website"
      },
      {
        "label": "ITI (Industrial Training Institute) - Home",
        "url": "https://iti.telangana.gov.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "directorate",
      "employment",
      "training",
      "telangana"
    ]
  },
  {
    "id": "govt-emplo-tg-treasury-employee-pensioner-info",
    "name": "TG Treasury - Employee / Pensioner Info",
    "department": "TG Treasury - Employee / Pensioner Info",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt. Employee / Pensioner Services",
    "categoryName": "Govt. Employee / Pensioner Services",
    "subcategory": "TG Treasury - Employee / Pensioner Info",
    "description": "Official Telangana citizen & business service portal for TG Treasury - Employee / Pensioner Info. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://treasury.telangana.gov.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Telangana Treasury - Home",
        "url": "https://treasury.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Telangana Treasury - Pensioner Info (IFMIS)",
        "url": "https://ifmis.telangana.gov.in/pension/#/pensionerinfopublic",
        "actionType": "website"
      },
      {
        "label": "Telangana Treasury - Pensioner Info (Old Link)",
        "url": "https://treasury.telangana.gov.in/pensions/index.php?service=PPOEDITLS",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "treasury",
      "employee",
      "pensioner",
      "info"
    ]
  },
  {
    "id": "govt-emplo-ehs-health-card-services",
    "name": "EHS Health Card Services",
    "department": "EHS Health Card Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt. Employee / Pensioner Services",
    "categoryName": "Govt. Employee / Pensioner Services",
    "subcategory": "EHS Health Card Services",
    "description": "Official Telangana citizen & business service portal for EHS Health Card Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://ehf.telangana.gov.in/HomePage/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "EHS (Employee/Pensioner Health Card) - Home",
        "url": "https://ehf.telangana.gov.in/HomePage/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "ehs",
      "health",
      "card",
      "services"
    ]
  },
  {
    "id": "govt-emplo-cghs-health-card-services",
    "name": "CGHS Health Card Services",
    "department": "CGHS Health Card Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt. Employee / Pensioner Services",
    "categoryName": "Govt. Employee / Pensioner Services",
    "subcategory": "CGHS Health Card Services",
    "description": "Official Telangana citizen & business service portal for CGHS Health Card Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.cghs.mohfw.gov.in/AHIMSG5/hissso/Login",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "CGHS - Home",
        "url": "https://www.cghs.mohfw.gov.in/AHIMSG5/hissso/Login",
        "actionType": "website"
      },
      {
        "label": "Beneficiary Login",
        "url": "https://www.cghs.mohfw.gov.in/AHIMSG5/hissso/benLogin",
        "actionType": "login"
      },
      {
        "label": "Beneficiary Login - Reset Password",
        "url": "https://www.cghs.mohfw.gov.in/AHIMSG5/hissso/registerPasswordBenLogin",
        "actionType": "login"
      },
      {
        "label": "Unlock Beneficiary",
        "url": "https://www.cghs.mohfw.gov.in/AHIMSG5/hissso/unlockbenLogin",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "cghs",
      "health",
      "card",
      "services"
    ]
  },
  {
    "id": "govt-emplo-unique-medical-identity-card-indian-rai",
    "name": "Unique Medical Identity Card - Indian Railways",
    "department": "Unique Medical Identity Card - Indian Railways",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt. Employee / Pensioner Services",
    "categoryName": "Govt. Employee / Pensioner Services",
    "subcategory": "Unique Medical Identity Card - Indian Railways",
    "description": "Official Telangana citizen & business service portal for Unique Medical Identity Card - Indian Railways. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://umid.digitalir.in/",
    "logoKey": "indian-railways-rrb",
    "logoUrl": "/assets/logos/indian-railways-rrb.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "UMID - Home",
        "url": "https://umid.digitalir.in/",
        "actionType": "website"
      },
      {
        "label": "UMID - Register",
        "url": "https://umid.digitalir.in/1_modules_dashboard/0_register",
        "actionType": "website"
      },
      {
        "label": "UMID - Login",
        "url": "https://umid.digitalir.in/1_modules_dashboard/0_login",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "unique",
      "medical",
      "identity",
      "card",
      "indian",
      "railways"
    ]
  },
  {
    "id": "govt-emplo-jeevan-pramaan-services",
    "name": "Jeevan Pramaan Services",
    "department": "Jeevan Pramaan Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt. Employee / Pensioner Services",
    "categoryName": "Govt. Employee / Pensioner Services",
    "subcategory": "Jeevan Pramaan Services",
    "description": "Official Telangana citizen & business service portal for Jeevan Pramaan Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://jeevanpramaan.gov.in/ppouser/login",
    "logoKey": "nta",
    "logoUrl": "/assets/logos/nta.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Jeevan Pramaan - Certificate Download",
        "url": "https://jeevanpramaan.gov.in/ppouser/login",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "jeevan",
      "pramaan",
      "services"
    ]
  },
  {
    "id": "pmjay-aasa-ayushman-bharat-pmjay",
    "name": "Ayushman Bharat (PMJAY)",
    "department": "Ayushman Bharat",
    "jurisdiction": "Telangana",
    "sourceCategory": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "categoryName": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "subcategory": "Ayushman Bharat (PMJAY)",
    "description": "Official Telangana citizen & business service portal for Ayushman Bharat (PMJAY). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://nha.gov.in/PM-JAY",
    "logoKey": "ayushman-bharat",
    "logoUrl": "/assets/logos/ayushman-bharat.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "PMJAY - About Scheme",
        "url": "https://nha.gov.in/PM-JAY",
        "actionType": "website"
      },
      {
        "label": "PMJAY - eKYC Service - CSC VLE Login",
        "url": "https://setu.pmjay.gov.in/setu/index",
        "actionType": "login"
      },
      {
        "label": "PMJAY - BIS - Self Print Card",
        "url": "https://bis.pmjay.gov.in/BIS/selfprintCard",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "ayushman",
      "bharat",
      "pmjay"
    ]
  },
  {
    "id": "pmjay-aasa-aasara-pension-services",
    "name": "Aasara Pension Services",
    "department": "Aasara Pension Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "categoryName": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "subcategory": "Aasara Pension Services",
    "description": "Official Telangana citizen & business service portal for Aasara Pension Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.aasara.telangana.gov.in/SSPTG/UserInterface/Portal/GeneralSearch.aspx",
    "logoKey": "ayushman-bharat",
    "logoUrl": "/assets/logos/ayushman-bharat.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Aasara - Search Pensioners",
        "url": "https://www.aasara.telangana.gov.in/SSPTG/UserInterface/Portal/GeneralSearch.aspx",
        "actionType": "status"
      }
    ],
    "forms": [
      {
        "title": "Aasara Old Age Pension - Telugu",
        "url": "https://tgmf.in/assets/appl-forms/meeseva/social-welfare/OldAgePensionTelugu.pdf",
        "type": "form"
      },
      {
        "title": "Aasara Old Age Pension - English",
        "url": "https://tgmf.in/assets/appl-forms/meeseva/social-welfare/OldAgePensionEnglish.pdf",
        "type": "form"
      }
    ],
    "tags": [
      "telangana",
      "aasara",
      "pension",
      "services"
    ]
  },
  {
    "id": "pmjay-aasa-udid-sadarem-services",
    "name": "UDID / Sadarem Services",
    "department": "UDID / Sadarem Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "categoryName": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "subcategory": "UDID / Sadarem Services",
    "description": "Official Telangana citizen & business service portal for UDID / Sadarem Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.swavlambancard.gov.in/",
    "logoKey": "ayushman-bharat",
    "logoUrl": "/assets/logos/ayushman-bharat.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "UDID - Home",
        "url": "https://www.swavlambancard.gov.in/",
        "actionType": "website"
      },
      {
        "label": "UDID - Apply for UDID",
        "url": "https://www.swavlambancard.gov.in/Applyforudid",
        "actionType": "apply"
      },
      {
        "label": "UDID - Track Application",
        "url": "https://www.swavlambancard.gov.in/track-your-application",
        "actionType": "website"
      },
      {
        "label": "Sadarem - Quick Search",
        "url": "https://www.sadarem.telangana.gov.in/loadsearchsadaremdtls.do",
        "actionType": "status"
      },
      {
        "label": "Sadarem - Grievances",
        "url": "https://www.sadarem.telangana.gov.in/openIsuueTrackinghome.do",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "udid",
      "sadarem",
      "services"
    ]
  },
  {
    "id": "pmjay-aasa-tbocwwb-building-otr-constr-workers",
    "name": "TBOCWWB Building & Otr Constr. Workers",
    "department": "TBOCWWB Building & Otr Constr. Workers",
    "jurisdiction": "Telangana",
    "sourceCategory": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "categoryName": "PMJAY/Aasara/Sadarem/ TBOCWWB Services",
    "subcategory": "TBOCWWB Building & Otr Constr. Workers",
    "description": "Official Telangana citizen & business service portal for TBOCWWB Building & Otr Constr. Workers. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tbocwwb.telangana.gov.in/index.html",
    "logoKey": "ayushman-bharat",
    "logoUrl": "/assets/logos/ayushman-bharat.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "TBOCWWB - Home",
        "url": "https://tbocwwb.telangana.gov.in/index.html",
        "actionType": "website"
      },
      {
        "label": "TBOCWWB - Workers Registration Search",
        "url": "https://tbocwwb.telangana.gov.in/searchRegisteredOSOTP",
        "actionType": "apply"
      },
      {
        "label": "TBOCWWB - Workers Claim Status Search",
        "url": "https://tbocwwb.telangana.gov.in/searchClaimOSOTP",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "tbocwwb",
      "building",
      "otr",
      "constr.",
      "workers"
    ]
  },
  {
    "id": "student-se-ssc-board-of-secondary-education-tg",
    "name": "SSC - Board of Secondary Education - TG",
    "department": "SSC - Board of Secondary Education - TG",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "SSC - Board of Secondary Education - TG",
    "description": "Official Telangana citizen & business service portal for SSC - Board of Secondary Education - TG. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://bse.telangana.gov.in/Index.aspx",
    "logoKey": "ssc",
    "logoUrl": "/assets/logos/ssc.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "BSE TG - Home",
        "url": "https://bse.telangana.gov.in/Index.aspx",
        "actionType": "website"
      },
      {
        "label": "SSC 2026 - Hall Ticket Download",
        "url": "https://bse.telangana.gov.in/TGHTT26/HallTicketsSel.aspx",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "ssc",
      "board",
      "secondary",
      "education"
    ]
  },
  {
    "id": "student-se-student-scholarship-services",
    "name": "Student Scholarship Services",
    "department": "Student Scholarship Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Student Scholarship Services",
    "description": "Official Telangana citizen & business service portal for Student Scholarship Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://telanganaepass.cgg.gov.in/",
    "logoKey": "nsp",
    "logoUrl": "/assets/logos/nsp.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "ePass Telangana - Home",
        "url": "https://telanganaepass.cgg.gov.in/",
        "actionType": "website"
      },
      {
        "label": "National Scholarships Portal - Home",
        "url": "https://scholarships.gov.in/",
        "actionType": "website"
      },
      {
        "label": "National Scholarships Portal - Change Mobile No",
        "url": "https://scholarships.gov.in/otrapplication/#/changemobile",
        "actionType": "website"
      },
      {
        "label": "National Scholarships Portal - One Time Registration (OTR)",
        "url": "https://scholarships.gov.in/otrapplication/#/registration-page",
        "actionType": "apply"
      },
      {
        "label": "National Scholarships Portal - OTR Login",
        "url": "https://scholarships.gov.in/otrapplication/#/login-page",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "student",
      "scholarship",
      "services"
    ]
  },
  {
    "id": "student-se-student-cert-services-ssc-inter-ou-jntu",
    "name": "Student Cert Services (SSC/Inter/OU/JNTUH/BRAOU)",
    "department": "Student Cert Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Student Cert Services (SSC/Inter/OU/JNTUH/BRAOU)",
    "description": "Official Telangana citizen & business service portal for Student Cert Services (SSC/Inter/OU/JNTUH/BRAOU). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tgbie.cgg.gov.in/",
    "logoKey": "jntuh",
    "logoUrl": "/assets/logos/jntuh.png",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Board of Intermediate Education - Hall Tkts/Results/Memos",
        "url": "https://tgbie.cgg.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Board of Intermediate Education - Student Services",
        "url": "https://tgbie.cgg.gov.in/studentServices.do",
        "actionType": "website"
      },
      {
        "label": "Osmania University - Apply Certificates (Upto 2021)",
        "url": "http://www.ouexams.in/ouexbapp/userlogin",
        "actionType": "apply"
      },
      {
        "label": "Osmania University - Apply Certificates (from 24-09-2021)",
        "url": "https://online.osmaniaerp.com/AFC/Info/Registration",
        "actionType": "apply"
      },
      {
        "label": "JNTU Hyderabad - Student Exam Services",
        "url": "https://jntuh.ac.in/content/student-services/85/701a4596e708b557cd79a4a4adaf2d69",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "student",
      "cert",
      "services",
      "ssc",
      "inter",
      "jntuh",
      "braou"
    ]
  },
  {
    "id": "student-se-dr-b-r-ambedkar-open-univ-services-brao",
    "name": "Dr B R Ambedkar Open Univ Services (BRAOU)",
    "department": "Dr B R Ambedkar Open Univ Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Dr B R Ambedkar Open Univ Services (BRAOU)",
    "description": "Official Telangana citizen & business service portal for Dr B R Ambedkar Open Univ Services (BRAOU). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://online.braou.ac.in/login",
    "logoKey": "braou",
    "logoUrl": "/assets/logos/braou.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "BRAOU - Online",
        "url": "https://online.braou.ac.in/login",
        "actionType": "website"
      },
      {
        "label": "BRAOU - Home",
        "url": "https://www.braouonline.in/Home.aspx",
        "actionType": "website"
      },
      {
        "label": "BRAOU - Quick Links",
        "url": "https://www.braouonline.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "ambedkar",
      "open",
      "univ",
      "services",
      "braou"
    ]
  },
  {
    "id": "student-se-abc-deb-ids-braou",
    "name": "ABC & DEB IDs (BRAOU)",
    "department": "ABC & DEB IDs",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "ABC & DEB IDs (BRAOU)",
    "description": "Official Telangana citizen & business service portal for ABC & DEB IDs (BRAOU). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.abc.gov.in/",
    "logoKey": "braou",
    "logoUrl": "/assets/logos/braou.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "ABC  ID - Home",
        "url": "https://www.abc.gov.in/",
        "actionType": "website"
      },
      {
        "label": "DEB Id - Home",
        "url": "https://deb.ugc.ac.in/StudentDeBID",
        "actionType": "website"
      },
      {
        "label": "Create ABC ID & DEB ID - User Manual",
        "url": "https://online.braou.ac.in/resources/Prospectus/HowToPrepareDeb-ID.pdf",
        "actionType": "search"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "abc",
      "deb",
      "ids",
      "braou"
    ]
  },
  {
    "id": "student-se-student-cets-other-exam-services",
    "name": "Student CETs & Other Exam Services",
    "department": "Student CETs & Other Exam Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Student CETs & Other Exam Services",
    "description": "Official Telangana citizen & business service portal for Student CETs & Other Exam Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.tgche.ac.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TGCHE - Home",
        "url": "https://www.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG CPGET - Common Post Graduate Entrance Test",
        "url": "https://cpget.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG EAPCET 2026",
        "url": "https://eapcet.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG ICET 2026 - Integrated Common Entrance Test",
        "url": "https://icet.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG POLYCET 2026",
        "url": "https://polycet.sbtet.telangana.gov.in/#!/index",
        "actionType": "website"
      },
      {
        "label": "TG LAWCET & PGLCET 2026",
        "url": "https://lawcet.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG EdCET 2026 - Education Common Entrance Test",
        "url": "https://edcet.tgche.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG DEECET 2026 - Diploma in Elementary Education",
        "url": "http://deecet.cdse.telangana.gov.in/TSDEECET/TSDEECET_HomePage.aspx",
        "actionType": "website"
      },
      {
        "label": "NEET (UG) - National Eligibility Cum Entrance Test",
        "url": "https://neet.nta.nic.in/",
        "actionType": "website"
      },
      {
        "label": "JEE (Main)",
        "url": "https://jeemain.nta.ac.in/",
        "actionType": "website"
      },
      {
        "label": "TG DOST - Degree Online Services",
        "url": "https://dost.cgg.gov.in/",
        "actionType": "website"
      },
      {
        "label": "NTA Home- National Testing Agency",
        "url": "https://nta.ac.in/",
        "actionType": "website"
      },
      {
        "label": "CTET - Home",
        "url": "https://ctet.nic.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "student",
      "cets",
      "other",
      "exam",
      "services"
    ]
  },
  {
    "id": "student-se-telangana-open-school-society-toss-serv",
    "name": "Telangana Open School Society (TOSS) Services",
    "department": "Telangana Open School Society",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Telangana Open School Society (TOSS) Services",
    "description": "Official Telangana citizen & business service portal for Telangana Open School Society (TOSS) Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.telanganaopenschool.org/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "TOSS - Home",
        "url": "https://www.telanganaopenschool.org/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "telangana",
      "open",
      "school",
      "society",
      "toss",
      "services"
    ]
  },
  {
    "id": "student-se-iiit-basara-services",
    "name": "IIIT Basara Services",
    "department": "IIIT Basara Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "IIIT Basara Services",
    "description": "Official Telangana citizen & business service portal for IIIT Basara Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.rgukt.ac.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "IIIT Basara (RGUKT) - Home",
        "url": "https://www.rgukt.ac.in/",
        "actionType": "website"
      },
      {
        "label": "UG Admissions - Home",
        "url": "https://www.rgukt.ac.in/admissions2025.html",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "iiit",
      "basara",
      "services"
    ]
  },
  {
    "id": "student-se-forest-college-research-institute-mulug",
    "name": "Forest College & Research Institute - Mulug",
    "department": "Forest College & Research Institute - Mulug",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Forest College & Research Institute - Mulug",
    "description": "Official Telangana citizen & business service portal for Forest College & Research Institute - Mulug. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "http://www.fcrits.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "FCRITS - Home",
        "url": "http://www.fcrits.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "forest",
      "college",
      "research",
      "institute",
      "mulug"
    ]
  },
  {
    "id": "student-se-kendriya-vidyalaya-sangathan-kvs-servic",
    "name": "Kendriya Vidyalaya Sangathan (KVS) Services",
    "department": "Kendriya Vidyalaya Sangathan",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Kendriya Vidyalaya Sangathan (KVS) Services",
    "description": "Official Telangana citizen & business service portal for Kendriya Vidyalaya Sangathan (KVS) Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://kvsonlineadmission.kvs.gov.in/index.html",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "KVS Admissions - Home",
        "url": "https://kvsonlineadmission.kvs.gov.in/index.html",
        "actionType": "website"
      },
      {
        "label": "KVS Fee Payment",
        "url": "https://epay.unionbankofindia.co.in/kvfee/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "kendriya",
      "vidyalaya",
      "sangathan",
      "kvs",
      "services"
    ]
  },
  {
    "id": "student-se-sbtet-services-telangana",
    "name": "SBTET Services - Telangana",
    "department": "SBTET Services - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "SBTET Services - Telangana",
    "description": "Official Telangana citizen & business service portal for SBTET Services - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://sbtet.telangana.gov.in/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "SBTET - Home",
        "url": "https://sbtet.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Student Online Portal - Home",
        "url": "https://exams.sbtet.telangana.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Diploma - Exam Fee Payments",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/DiplomaFeePayment",
        "actionType": "website"
      },
      {
        "label": "Diploma - Download Hall Tickets",
        "url": "https://sbtet.telangana.gov.in/index.html#!/index/DiplomaHallticket",
        "actionType": "download"
      },
      {
        "label": "Diploma - Diploma Results",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/StudentResult",
        "actionType": "website"
      },
      {
        "label": "Diploma - Student Attendance",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/StudentAttendance",
        "actionType": "website"
      },
      {
        "label": "Diploma - Consolidated Result",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/StudentConsolidatedResult",
        "actionType": "website"
      },
      {
        "label": "Diploma - Apply for Certificates",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/StudentRequestForm",
        "actionType": "apply"
      },
      {
        "label": "Diploma - Certificate Application with 3 Backlogs",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/StudentOnlineRequest",
        "actionType": "website"
      },
      {
        "label": "Diploma - Genuineness Check Application",
        "url": "https://exams.sbtet.telangana.gov.in/index.html#/Dashboard/Diploma/GenuinenessCheckForm",
        "actionType": "status"
      },
      {
        "label": "Diploma - 2 Yr Engg. Certificate Application",
        "url": "https://sbtet.telangana.gov.in/index.html#!/index/TwoYearsCertificateRequest",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "sbtet",
      "services",
      "telangana"
    ]
  },
  {
    "id": "student-se-prof-jayashankar-telangana-state-agri-u",
    "name": "Prof. Jayashankar Telangana State Agri Univ",
    "department": "Prof. Jayashankar Telangana State Agri Univ",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Prof. Jayashankar Telangana State Agri Univ",
    "description": "Official Telangana citizen & business service portal for Prof. Jayashankar Telangana State Agri Univ. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.pjtsau.edu.in/index.html",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Home",
        "url": "https://www.pjtsau.edu.in/index.html",
        "actionType": "website"
      },
      {
        "label": "Admissions",
        "url": "https://www.pjtsau.edu.in/admission.html",
        "actionType": "website"
      },
      {
        "label": "Results",
        "url": "https://www.pjtsau.edu.in/result.html",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "prof.",
      "jayashankar",
      "telangana",
      "state",
      "agri",
      "univ"
    ]
  },
  {
    "id": "student-se-student-bus-pass-tgrtc-telangana",
    "name": "Student Bus Pass - TGRTC - Telangana",
    "department": "Student Bus Pass - TGRTC - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Student Bus Pass - TGRTC - Telangana",
    "description": "Official Telangana citizen & business service portal for Student Bus Pass - TGRTC - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tgsrtcpass.com/",
    "logoKey": "tsrtc",
    "logoUrl": "/assets/logos/tsrtc.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Student Bus Pass Registration - Home",
        "url": "https://tgsrtcpass.com/",
        "actionType": "apply"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "student",
      "bus",
      "pass",
      "tgrtc",
      "telangana"
    ]
  },
  {
    "id": "student-se-exam-results-ou-jntuh",
    "name": "Exam Results (OU/JNTUH)",
    "department": "Exam Results",
    "jurisdiction": "Telangana",
    "sourceCategory": "Student Services",
    "categoryName": "Student Services",
    "subcategory": "Exam Results (OU/JNTUH)",
    "description": "Official Telangana citizen & business service portal for Exam Results (OU/JNTUH). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.osmania.ac.in/examination-results.php",
    "logoKey": "jntuh",
    "logoUrl": "/assets/logos/jntuh.png",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "OU Results",
        "url": "https://www.osmania.ac.in/examination-results.php",
        "actionType": "website"
      },
      {
        "label": "JNTUH Results",
        "url": "https://jntuhresults.in/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "exam",
      "results",
      "jntuh"
    ]
  },
  {
    "id": "g2c-servic-sarathi-parivahan-rta-services",
    "name": "Sarathi / Parivahan (RTA) Services",
    "department": "Sarathi / Parivahan",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "Sarathi / Parivahan (RTA) Services",
    "description": "Official Central citizen & business service portal for Sarathi / Parivahan (RTA) Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://sarathi.parivahan.gov.in/sarathiservice/stateSelection.do",
    "logoKey": "parivahan",
    "logoUrl": "/assets/logos/parivahan.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Sarathi / Parivahan - Home",
        "url": "https://sarathi.parivahan.gov.in/sarathiservice/stateSelection.do",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "sarathi",
      "parivahan",
      "rta",
      "services"
    ]
  },
  {
    "id": "g2c-servic-secunderabad-cantonment-board",
    "name": "Secunderabad Cantonment Board",
    "department": "Secunderabad Cantonment Board",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "Secunderabad Cantonment Board",
    "description": "Official Central citizen & business service portal for Secunderabad Cantonment Board. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://secunderabad.cantt.gov.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "SCB - Home",
        "url": "https://secunderabad.cantt.gov.in/",
        "actionType": "website"
      },
      {
        "label": "SCB - eChhawani (Citizen Services) - Login",
        "url": "https://echhawani.gov.in/citizen/language-selection",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "secunderabad",
      "cantonment",
      "board"
    ]
  },
  {
    "id": "g2c-servic-epic-voter-services",
    "name": "EPIC (Voter) Services",
    "department": "EPIC",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "EPIC (Voter) Services",
    "description": "Official Central citizen & business service portal for EPIC (Voter) Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://voters.eci.gov.in/",
    "logoKey": "eci",
    "logoUrl": "/assets/logos/eci.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Voters Service Portal - Home",
        "url": "https://voters.eci.gov.in/",
        "actionType": "website"
      },
      {
        "label": "CEO Telangana - Home",
        "url": "https://ceotelangana.nic.in/",
        "actionType": "website"
      },
      {
        "label": "CEO Telangana - Search New EPIC No of 14 Char Old EPIC No",
        "url": "https://ceotserms2.telangana.gov.in/ts_search/Non_Standard_Epic.aspx",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "epic",
      "voter",
      "services"
    ]
  },
  {
    "id": "g2c-servic-aadhaar-services",
    "name": "Aadhaar Services",
    "department": "Aadhaar Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "Aadhaar Services",
    "description": "Official Central citizen & business service portal for Aadhaar Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://appointments.uidai.gov.in/bookappointment.aspx",
    "logoKey": "uidai",
    "logoUrl": "/assets/logos/uidai.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Get Aadhaar - Book an Appointment",
        "url": "https://appointments.uidai.gov.in/bookappointment.aspx",
        "actionType": "apply"
      },
      {
        "label": "Get Aadhaar - Check Aadhaar Status",
        "url": "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
        "actionType": "status"
      },
      {
        "label": "Get Aadhaar - Retrieve Lost UID/EID",
        "url": "https://myaadhaar.uidai.gov.in/retrieve-eid-uid",
        "actionType": "website"
      },
      {
        "label": "My Aadhaar - Login",
        "url": "https://myaadhaar.uidai.gov.in/",
        "actionType": "login"
      },
      {
        "label": "Get Aadhaar - Download e-Aadhaar",
        "url": "https://myaadhaar.uidai.gov.in/genricDownloadAadhaar/en",
        "actionType": "download"
      },
      {
        "label": "Get Aadhaar - Order Aadhaar PVC Card",
        "url": "https://myaadhaar.uidai.gov.in/genricPVC",
        "actionType": "website"
      },
      {
        "label": "Aadhaar - Demographic Details - Update/Check Status Online",
        "url": "https://myaadhaar.uidai.gov.in/",
        "actionType": "status"
      },
      {
        "label": "Aadhaar Services - Verify Aadhaar Number",
        "url": "https://myaadhaar.uidai.gov.in/verifyAadhaar",
        "actionType": "website"
      },
      {
        "label": "Aadhaar - Lock / Unlock Biometrics - Update History",
        "url": "https://myaadhaar.uidai.gov.in/",
        "actionType": "website"
      },
      {
        "label": "Aadhaar Services - Verify Email / Mobile Number",
        "url": "https://myaadhaar.uidai.gov.in/verify-email-mobile",
        "actionType": "website"
      },
      {
        "label": "Aadhaar Operator Exam",
        "url": "https://uidai.nseitexams.com/UIDAI/LoginAction_input.action",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "aadhaar",
      "services"
    ]
  },
  {
    "id": "g2c-servic-aadhaar-enrolment-update-forms",
    "name": "Aadhaar Enrolment & Update Forms",
    "department": "Aadhaar Enrolment & Update Forms",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "Aadhaar Enrolment & Update Forms",
    "description": "Official Central citizen & business service portal for Aadhaar Enrolment & Update Forms. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://uidai.gov.in/images/Form_1_Eng.pdf",
    "logoKey": "uidai",
    "logoUrl": "/assets/logos/uidai.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "E/U Form - 18 Yrs+ - Resi / Non-Resi with Local Addr Proof",
        "url": "https://uidai.gov.in/images/Form_1_Eng.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - 5-18 Yrs - Resi / Non-Resi with Local Addr Proof",
        "url": "https://uidai.gov.in/images/Form_3_Eng.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - < 5 Yrs - Resi / Non-Resi with Local Addr Proof",
        "url": "https://uidai.gov.in/images/Form_5_Eng.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - 18 Yrs+ - Resi / Non-Resi with PoA Outside India",
        "url": "https://uidai.gov.in/images/Form-2-English.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - 5-18 Yrs - Resi / Non-Resi with PoA Outside India",
        "url": "https://uidai.gov.in/images/Form-4-English.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - < 5 Yrs - Resi / Non-Resi with PoA Outside India",
        "url": "https://uidai.gov.in/images/Form-6-English.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - 18 Yrs+ - Resident Foreign National",
        "url": "https://uidai.gov.in/images/Form_7_Eng.pdf",
        "actionType": "download"
      },
      {
        "label": "E/U Form - < 18 Yrs - Resident Foreign National",
        "url": "https://uidai.gov.in/images/Form_8_Eng.pdf",
        "actionType": "download"
      },
      {
        "label": "Aadhaar - Valid Doc List/Gazetted/HoF Proforma",
        "url": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf",
        "actionType": "download"
      },
      {
        "label": "Aadhaar - eAadhaar Validity Letter",
        "url": "https://tgmf.in/assets/appl-forms/aadhaar/uidai_om_on_e_aadhaar_validity.pdf",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "aadhaar",
      "enrolment",
      "update",
      "forms"
    ]
  },
  {
    "id": "g2c-servic-passport-services",
    "name": "Passport Services",
    "department": "Passport Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "Passport Services",
    "description": "Official Central citizen & business service portal for Passport Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.passportindia.gov.in/psp",
    "logoKey": "passport-seva",
    "logoUrl": "/assets/logos/passport-seva.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Passport Seva - Official Portal - Home",
        "url": "https://www.passportindia.gov.in/psp",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Tatkal Appointment Slot Release Time",
        "url": "https://portal2.passportindia.gov.in/AppOnlineProject/online/appointment",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Appointment Availability Status",
        "url": "https://www.passportindia.gov.in/psp/checkAppointmentAvailibility",
        "actionType": "status"
      },
      {
        "label": "Passport Seva - Fee Calculator",
        "url": "https://www.passportindia.gov.in/psp/FeeCalculator",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Document Advisor for Fresh Passport",
        "url": "https://www.passportindia.gov.in/AppOnlineProject/docAdvisor/attachmentAdvFresh",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Document Advisor for Re-issue of Passport",
        "url": "https://www.passportindia.gov.in/AppOnlineProject/docAdvisor/reissuePassport",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Document Advisor for Police Clearance Certificate (PCC) & Misc. Services",
        "url": "https://www.passportindia.gov.in/AppOnlineProject/docAdvisor/pccPassport",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Track Application Status",
        "url": "https://www.passportindia.gov.in/psp/trackApplicationService",
        "actionType": "status"
      },
      {
        "label": "Passport Seva - Locate Your Police Station",
        "url": "https://www.passportindia.gov.in/AppOnlineProject/online/LocatePoliceStation",
        "actionType": "website"
      },
      {
        "label": "Passport Seva - Anenxurers / Affidavits",
        "url": "https://www.passportindia.gov.in/psp/Annexures",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "passport",
      "services"
    ]
  },
  {
    "id": "g2c-servic-pm-employment-generation-programme-pmeg",
    "name": "PM Employment Generation Programme (PMEGP)",
    "department": "PM Employment Generation Programme",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "PM Employment Generation Programme (PMEGP)",
    "description": "Official Central citizen & business service portal for PM Employment Generation Programme (PMEGP). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "PMEGP Online Application - Home",
        "url": "https://www.kviconline.gov.in/pmegpeportal/pmegphome/index.jsp",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "employment",
      "generation",
      "programme",
      "pmegp"
    ]
  },
  {
    "id": "g2c-servic-pm-eshram-services",
    "name": "PM eShram Services",
    "department": "PM eShram Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "PM eShram Services",
    "description": "Official Central citizen & business service portal for PM eShram Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://eshram.gov.in/",
    "logoKey": "eshram",
    "logoUrl": "/assets/logos/eshram.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "PM eShram - Home",
        "url": "https://eshram.gov.in/",
        "actionType": "website"
      },
      {
        "label": "PM eShram - Registration",
        "url": "https://register.eshram.gov.in/#/user/self",
        "actionType": "apply"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "eshram",
      "services"
    ]
  },
  {
    "id": "g2c-servic-esic-epf-services",
    "name": "ESIC & EPF Services",
    "department": "ESIC & EPF Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "ESIC & EPF Services",
    "description": "Official Central citizen & business service portal for ESIC & EPF Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://portal.esic.gov.in/EmployeePortal/login.aspx",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "ESIC - Insured Person Login",
        "url": "https://portal.esic.gov.in/EmployeePortal/login.aspx",
        "actionType": "login"
      },
      {
        "label": "ESIC - Insured Person - Reset Password",
        "url": "https://portal.esic.gov.in/EmployeePortal/ForgotPassword.aspx",
        "actionType": "website"
      },
      {
        "label": "EPF - Member Login",
        "url": "https://unifiedportal-mem.epfindia.gov.in/memberinterface/",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "esic",
      "epf",
      "services"
    ]
  },
  {
    "id": "g2c-servic-umang-web-portal",
    "name": "UMANG Web Portal",
    "department": "UMANG Web Portal",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "UMANG Web Portal",
    "description": "Official Central citizen & business service portal for UMANG Web Portal. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://web.umang.gov.in/web_new/login",
    "logoKey": "parivahan",
    "logoUrl": "/assets/logos/parivahan.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "UMANG - Login",
        "url": "https://web.umang.gov.in/web_new/login",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "umang",
      "web",
      "portal"
    ]
  },
  {
    "id": "g2c-servic-covid-vaccination-services",
    "name": "COVID Vaccination Services",
    "department": "COVID Vaccination Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2C Services - All India Services",
    "categoryName": "G2C Services - All India Services",
    "subcategory": "COVID Vaccination Services",
    "description": "Official Central citizen & business service portal for COVID Vaccination Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.cowin.gov.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "COWIN Portal - Home",
        "url": "https://www.cowin.gov.in/",
        "actionType": "website"
      },
      {
        "label": "COWIN Portal - Self Registration",
        "url": "https://selfregistration.cowin.gov.in/",
        "actionType": "apply"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "covid",
      "vaccination",
      "services"
    ]
  },
  {
    "id": "g2b-centra-food-license-fssai-services",
    "name": "Food License (FSSAI) Services",
    "department": "Food License",
    "jurisdiction": "Central",
    "sourceCategory": "G2B - Central Govt - PAN India Services",
    "categoryName": "G2B - Central Govt - PAN India Services",
    "subcategory": "Food License (FSSAI) Services",
    "description": "Official Central citizen & business service portal for Food License (FSSAI) Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://foscos.fssai.gov.in/",
    "logoKey": "fssai",
    "logoUrl": "/assets/logos/fssai.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "FSSAI - Home",
        "url": "https://foscos.fssai.gov.in/",
        "actionType": "website"
      },
      {
        "label": "User Manuals",
        "url": "https://foscos.fssai.gov.in/user-manual",
        "actionType": "search"
      },
      {
        "label": "Business Owner - Login",
        "url": "https://foscos.fssai.gov.in/public/",
        "actionType": "login"
      },
      {
        "label": "New License Registration",
        "url": "https://foscos.fssai.gov.in/apply-for-lic-and-reg",
        "actionType": "apply"
      },
      {
        "label": "Track Application",
        "url": "https://foscos.fssai.gov.in/view-application",
        "actionType": "website"
      },
      {
        "label": "Renew License",
        "url": "https://foscos.fssai.gov.in/public/validate-license-for-renewal",
        "actionType": "website"
      },
      {
        "label": "Annual Return Filing",
        "url": "https://foscos.fssai.gov.in/annualreturn/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "food",
      "license",
      "fssai",
      "services"
    ]
  },
  {
    "id": "g2b-centra-shram-suvidha-services",
    "name": "Shram Suvidha Services",
    "department": "Shram Suvidha Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2B - Central Govt - PAN India Services",
    "categoryName": "G2B - Central Govt - PAN India Services",
    "subcategory": "Shram Suvidha Services",
    "description": "Official Central citizen & business service portal for Shram Suvidha Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://shramsuvidha.gov.in/home",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Shram Suvidha - Home",
        "url": "https://shramsuvidha.gov.in/home",
        "actionType": "website"
      },
      {
        "label": "Shram Suvidha - Register Agency",
        "url": "https://shramsuvidha.gov.in/registerAgency",
        "actionType": "website"
      },
      {
        "label": "Know Your Labour Identification Number (LIN)",
        "url": "https://shramsuvidha.gov.in/knowyourlin.action",
        "actionType": "website"
      },
      {
        "label": "Shram Suvidha - Create Account (Establishment Owner)",
        "url": "https://shramsuvidha.gov.in/signupUser",
        "actionType": "website"
      },
      {
        "label": "Shram Suvidha - Retrieve Password",
        "url": "https://shramsuvidha.gov.in/forgotPassword",
        "actionType": "website"
      },
      {
        "label": "Shram Suvidha - Retrieve User Id",
        "url": "https://shramsuvidha.gov.in/forgotUserid",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "shram",
      "suvidha",
      "services"
    ]
  },
  {
    "id": "g2b-centra-gst-services",
    "name": "GST Services",
    "department": "GST Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2B - Central Govt - PAN India Services",
    "categoryName": "G2B - Central Govt - PAN India Services",
    "subcategory": "GST Services",
    "description": "Official Central citizen & business service portal for GST Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://services.gst.gov.in/services/login",
    "logoKey": "gst",
    "logoUrl": "/assets/logos/gst.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Login",
        "url": "https://services.gst.gov.in/services/login",
        "actionType": "login"
      },
      {
        "label": "New Registration",
        "url": "https://reg.gst.gov.in/registration/",
        "actionType": "apply"
      },
      {
        "label": "Track Application Status",
        "url": "https://services.gst.gov.in/services/arnstatus",
        "actionType": "status"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "gst",
      "services"
    ]
  },
  {
    "id": "g2b-centra-khadi-village-industries-commission-kvi",
    "name": "Khadi Village Industries Commission (KVIC)",
    "department": "Khadi Village Industries Commission",
    "jurisdiction": "Central",
    "sourceCategory": "G2B - Central Govt - PAN India Services",
    "categoryName": "G2B - Central Govt - PAN India Services",
    "subcategory": "Khadi Village Industries Commission (KVIC)",
    "description": "Official Central citizen & business service portal for Khadi Village Industries Commission (KVIC). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.kviconline.gov.in/index.jsp",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "KVIC - Home",
        "url": "https://www.kviconline.gov.in/index.jsp",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "khadi",
      "village",
      "industries",
      "commission",
      "kvic"
    ]
  },
  {
    "id": "g2b-centra-msme-udyam-udyog-aadhaar-services",
    "name": "MSME UDYAM / UDYOG Aadhaar Services",
    "department": "MSME UDYAM / UDYOG Aadhaar Services",
    "jurisdiction": "Central",
    "sourceCategory": "G2B - Central Govt - PAN India Services",
    "categoryName": "G2B - Central Govt - PAN India Services",
    "subcategory": "MSME UDYAM / UDYOG Aadhaar Services",
    "description": "Official Central citizen & business service portal for MSME UDYAM / UDYOG Aadhaar Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://udyamregistration.gov.in/Government-India/Ministry-MSME-registration.htm",
    "logoKey": "uidai",
    "logoUrl": "/assets/logos/uidai.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Udyam Home/Registration",
        "url": "https://udyamregistration.gov.in/Government-India/Ministry-MSME-registration.htm",
        "actionType": "apply"
      },
      {
        "label": "LOGIN or Update/Cancel Udyam Registration",
        "url": "https://udyamregistration.gov.in/Udyam_Login.aspx",
        "actionType": "login"
      },
      {
        "label": "Verify Udyam Registration Number",
        "url": "https://udyamregistration.gov.in/Udyam_Verify.aspx",
        "actionType": "apply"
      },
      {
        "label": "Print Udyog Aadhaar Memorandum (UAM) - Application",
        "url": "https://udyamregistration.gov.in/UA/PrintApplication_Pub.aspx",
        "actionType": "website"
      },
      {
        "label": "Print Udyog Aadhaar Memorandum (UAM) - Certificate",
        "url": "https://udyamregistration.gov.in/UA/PrintAcknowledgement_Pub.aspx",
        "actionType": "website"
      },
      {
        "label": "Forgot UDYAM/UAM Registration Number",
        "url": "https://udyamregistration.gov.in/UAM-convert-udyam-msme-free-registration.htm",
        "actionType": "apply"
      },
      {
        "label": "Verify Udyog Aadhaar Memorandum (UAM)",
        "url": "https://udyamregistration.gov.in/UA/UA_VerifyUAM.aspx",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "msme",
      "udyam",
      "udyog",
      "aadhaar",
      "services"
    ]
  },
  {
    "id": "farmer-ser-pm-kisan-samman-nidhi-services",
    "name": "PM Kisan Samman Nidhi Services",
    "department": "PM Kisan Samman Nidhi Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Farmer Services",
    "categoryName": "Farmer Services",
    "subcategory": "PM Kisan Samman Nidhi Services",
    "description": "Official Telangana citizen & business service portal for PM Kisan Samman Nidhi Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://pmkisan.gov.in/",
    "logoKey": "pm-kisan",
    "logoUrl": "/assets/logos/pm-kisan.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "PM Kisan - Home",
        "url": "https://pmkisan.gov.in/",
        "actionType": "website"
      },
      {
        "label": "PM Kisan - eKYC",
        "url": "https://exlink.pmkisan.gov.in/aadharekyc.aspx",
        "actionType": "website"
      },
      {
        "label": "PM Kisan - New Farmer Registration",
        "url": "https://pmkisan.gov.in/RegistrationFormNew.aspx",
        "actionType": "apply"
      },
      {
        "label": "PM Kisan - Know Your Registration Number",
        "url": "https://pmkisan.gov.in/KnowYour_Registration.aspx",
        "actionType": "apply"
      },
      {
        "label": "PM Kisan - Registration Status",
        "url": "https://pmkisan.gov.in/FarmerStatus.aspx",
        "actionType": "apply"
      },
      {
        "label": "PM Kisan - Edit Self Registered Farmer",
        "url": "https://pmkisan.gov.in/SearchSelfRegisterfarmerDetailsnew.aspx",
        "actionType": "website"
      },
      {
        "label": "PM Kisan - Edit Aadhaar Details",
        "url": "https://pmkisan.gov.in/UpdateAadharNoByFarmer.aspx",
        "actionType": "website"
      },
      {
        "label": "PM Kisan - Beneficiary Status",
        "url": "https://pmkisan.gov.in/BeneficiaryStatus.aspx",
        "actionType": "status"
      },
      {
        "label": "PM Kisan - Beneficiary List",
        "url": "https://pmkisan.gov.in/Rpt_BeneficiaryStatus_pub.aspx",
        "actionType": "website"
      },
      {
        "label": "PM Kisan - Download KCC Form",
        "url": "https://pmkisan.gov.in/Documents/Kcc.pdf",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "kisan",
      "samman",
      "nidhi",
      "services"
    ]
  },
  {
    "id": "farmer-ser-pm-fasal-bima-yojana-services",
    "name": "PM Fasal Bima Yojana Services",
    "department": "PM Fasal Bima Yojana Services",
    "jurisdiction": "Telangana",
    "sourceCategory": "Farmer Services",
    "categoryName": "Farmer Services",
    "subcategory": "PM Fasal Bima Yojana Services",
    "description": "Official Telangana citizen & business service portal for PM Fasal Bima Yojana Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://pmfby.gov.in/",
    "logoKey": "pmfby",
    "logoUrl": "/assets/logos/pmfby.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Home",
        "url": "https://pmfby.gov.in/",
        "actionType": "website"
      },
      {
        "label": "New Farmer Registration",
        "url": "https://pmfby.gov.in/farmerRegistrationForm",
        "actionType": "apply"
      },
      {
        "label": "Farmer Login",
        "url": "https://pmfby.gov.in/farmerLogin",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "fasal",
      "bima",
      "yojana",
      "services"
    ]
  },
  {
    "id": "department-dept-of-telecom-goi-sanchar-saathi-serv",
    "name": "Dept of Telecom - GoI - Sanchar Saathi Services",
    "department": "Dept of Telecom - GoI - Sanchar Saathi Services",
    "jurisdiction": "Central",
    "sourceCategory": "Department of Telecommunications - Govt of India",
    "categoryName": "Department of Telecommunications - Govt of India",
    "subcategory": "Dept of Telecom - GoI - Sanchar Saathi Services",
    "description": "Official Central citizen & business service portal for Dept of Telecom - GoI - Sanchar Saathi Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://sancharsaathi.gov.in/Home/index.jsp#",
    "logoKey": "sanchar-saathi",
    "logoUrl": "/assets/logos/sanchar-saathi.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "Sanchar Saathi - Home",
        "url": "https://sancharsaathi.gov.in/Home/index.jsp#",
        "actionType": "website"
      },
      {
        "label": "Report Suspected Fraud / Commercial Communication",
        "url": "https://sancharsaathi.gov.in/sfc/",
        "actionType": "website"
      },
      {
        "label": "Block / Unblock Mobile Handset - Lost / Stolen / Found Cases",
        "url": "https://sancharsaathi.gov.in/Home/ceir-services.jsp",
        "actionType": "website"
      },
      {
        "label": "Know Mobile Connections In Your Name",
        "url": "https://tafcop.sancharsaathi.gov.in/telecomUser/",
        "actionType": "website"
      },
      {
        "label": "Know Genuineness of Mobile Handset",
        "url": "https://ceir.sancharsaathi.gov.in/Device/SancharSaathiKym.jsp",
        "actionType": "website"
      },
      {
        "label": "IMEI Verification",
        "url": "https://ceir.sancharsaathi.gov.in/Device/CeirImeiVerification.jsp",
        "actionType": "website"
      },
      {
        "label": "Report Incoming Internation Call With Indian Number",
        "url": "https://sancharsaathi.gov.in/InternationalCall/ReportIntCall.jsp",
        "actionType": "website"
      },
      {
        "label": "Find Internet Service Providers In Your Area",
        "url": "https://sancharsaathi.gov.in/KnowYourIsp/display-isps.jsp",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "dept",
      "telecom",
      "goi",
      "sanchar",
      "saathi",
      "services"
    ]
  },
  {
    "id": "pan-bankin-pan-services",
    "name": "PAN Services",
    "department": "PAN Services",
    "jurisdiction": "Central",
    "sourceCategory": "PAN / Banking Services",
    "categoryName": "PAN / Banking Services",
    "subcategory": "PAN Services",
    "description": "Official Central citizen & business service portal for PAN Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/bl-link-aadhaar",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "PAN - Aadhaar - Link / Status Check",
        "url": "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/bl-link-aadhaar",
        "actionType": "status"
      },
      {
        "label": "PAN - Aadhaar - Link - Help Video",
        "url": "https://www.youtube.com/watch?v=9WmcHvhWt40",
        "actionType": "website"
      },
      {
        "label": "PAN - Aadhaar - Link Status",
        "url": "https://www.pan.utiitsl.com/panaadhaarlink/forms/pan.html/panaadhaar",
        "actionType": "status"
      },
      {
        "label": "PAN - ePayment (Protean - NSDL)",
        "url": "https://onlineservices.tin.egov-nsdl.com/etaxnew/tdsnontds.jsp",
        "actionType": "website"
      },
      {
        "label": "PAN - ePayment Status",
        "url": "https://tin.tin.nsdl.com/oltas/index.html",
        "actionType": "status"
      },
      {
        "label": "Instant ePAN - Apply / Check Status / Download",
        "url": "https://eportal.incometax.gov.in/iec/foservices/#/pre-login/instant-e-pan",
        "actionType": "apply"
      },
      {
        "label": "NSDL - New / Correction Application",
        "url": "https://onlineservices.proteantech.in/paam/endUserRegisterContact.html",
        "actionType": "website"
      },
      {
        "label": "NSDL - Request for Reprint",
        "url": "https://onlineservices.proteantech.in/paam/ReprintEPan.html",
        "actionType": "website"
      },
      {
        "label": "NSDL - Request for Address Update",
        "url": "https://onlineservices.proteantech.in/paam/endUserAddressUpdate.html",
        "actionType": "website"
      },
      {
        "label": "NSDL - Download e-PAN",
        "url": "https://onlineservices.proteantech.in/paam/requestAndDownloadEPAN.html",
        "actionType": "download"
      },
      {
        "label": "NSDL - Track Status",
        "url": "https://tin.tin.proteantech.in/pantan/StatusTrack.html",
        "actionType": "status"
      },
      {
        "label": "UTI - New Application",
        "url": "https://www.pan.utiitsl.com/PAN/newA.html",
        "actionType": "website"
      },
      {
        "label": "UTI - Application for Corrections",
        "url": "https://www.pan.utiitsl.com/PAN/csf.html",
        "actionType": "website"
      },
      {
        "label": "UTI - Request for Reprint",
        "url": "https://www.pan.utiitsl.com/PAN/reprint.html",
        "actionType": "website"
      },
      {
        "label": "UTI - Track Application Status",
        "url": "https://www.trackpan.utiitsl.com/PANONLINE/#forward",
        "actionType": "status"
      },
      {
        "label": "UTI - Download e-PAN",
        "url": "https://www.pan.utiitsl.com/PAN_ONLINE/ePANCard",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "pan",
      "services"
    ]
  },
  {
    "id": "pan-bankin-banking-services",
    "name": "Banking Services",
    "department": "Banking Services",
    "jurisdiction": "Central",
    "sourceCategory": "PAN / Banking Services",
    "categoryName": "PAN / Banking Services",
    "subcategory": "Banking Services",
    "description": "Official Central citizen & business service portal for Banking Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://retail.onlinesbi.sbi/vkyc/vkyclanding.htm",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "SBI - Account Opening thru Video eKYC",
        "url": "https://retail.onlinesbi.sbi/vkyc/vkyclanding.htm",
        "actionType": "website"
      },
      {
        "label": "Bank of Baroda - Account Opening",
        "url": "https://www.bankofbaroda.in/accounts-personal.htm",
        "actionType": "website"
      },
      {
        "label": "Union Bank of India - Account Opening",
        "url": "https://www.unionbankofindia.co.in/english/saving-account.aspx",
        "actionType": "website"
      },
      {
        "label": "Central Bank of India - Account Opening",
        "url": "https://www.centralbank.net.in/#/onlineAccOpening",
        "actionType": "website"
      },
      {
        "label": "Bank of Maharashtra - Account Opening",
        "url": "https://www.bankofmaharashtra.in/apply_online",
        "actionType": "website"
      },
      {
        "label": "Bank of India - Account Opening (Offline Process)",
        "url": "https://www.bankofindia.co.in/Account_Opening_step",
        "actionType": "search"
      },
      {
        "label": "Canara Bank - Account Opening (Offline Process)",
        "url": "https://canarabank.com/User_page.aspx?menulevel=1&menuid=3&CatID=4",
        "actionType": "search"
      },
      {
        "label": "HDFC Bank - Account Opening",
        "url": "https://www.hdfcbank.com/personal/save/accounts/savings-accounts",
        "actionType": "website"
      },
      {
        "label": "ICICI Bank - Account Opening",
        "url": "https://www.icicibank.com/Personal-Banking/account-deposit/savings-account/apply-now.page",
        "actionType": "website"
      },
      {
        "label": "Axis Bank - Account Opening",
        "url": "https://www.axisbank.com/retail/accounts/savings-account",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "banking",
      "services"
    ]
  },
  {
    "id": "indian-nur-nurses-registration-tracking-system-nrt",
    "name": "Nurses Registration & Tracking System (NRTS)",
    "department": "Nurses Registration & Tracking System",
    "jurisdiction": "Telangana",
    "sourceCategory": "Indian Nursing Council",
    "categoryName": "Indian Nursing Council",
    "subcategory": "Nurses Registration & Tracking System (NRTS)",
    "description": "Official Telangana citizen & business service portal for Nurses Registration & Tracking System (NRTS). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://nrts.indiannursingcouncil.gov.in/login.nic",
    "logoKey": "inc-nrts",
    "logoUrl": "/assets/logos/inc-nrts.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "NRTS - Home",
        "url": "https://nrts.indiannursingcouncil.gov.in/login.nic",
        "actionType": "website"
      },
      {
        "label": "NRTS - Registration",
        "url": "https://nrts.indiannursingcouncil.gov.in/registerpage1.nic?mode=REG",
        "actionType": "apply"
      },
      {
        "label": "NRTS - Update Mobile No / Email",
        "url": "https://nrts.indiannursingcouncil.gov.in/getEmailMobileUpdates.nic?mode=emailMobileUpdateVerify&&selectMode=mobilebyemail",
        "actionType": "website"
      },
      {
        "label": "NRTS - Update Service Details",
        "url": "https://nrts.indiannursingcouncil.gov.in/getEmailMobileUpdates.nic?mode=emailMobileUpdateVerify&&selectMode=update_ser",
        "actionType": "website"
      },
      {
        "label": "NRTS - Check NRTS Appl Status",
        "url": "https://nrts.indiannursingcouncil.gov.in/getEmailMobileUpdates.nic?mode=emailMobileUpdateVerify&&selectMode=appl_history",
        "actionType": "status"
      },
      {
        "label": "NRTS - Download Registration Certificate",
        "url": "https://nrts.indiannursingcouncil.gov.in/getEmailMobileUpdates.nic?mode=emailMobileUpdateVerify&&selectMode=download_primary_cert",
        "actionType": "apply"
      },
      {
        "label": "NRTS - Enrolment Registration - User Manual",
        "url": "https://nrts.indiannursingcouncil.gov.in/usermanuals/Nrts_EnrolmentManual_Nurse.pdf",
        "actionType": "apply"
      },
      {
        "label": "NRTS - Addl Qualifications - User Manual",
        "url": "https://nrts.indiannursingcouncil.gov.in/usermanuals/Nrts_Addl_Qualification_Nurse.pdf",
        "actionType": "search"
      },
      {
        "label": "NRTS - All User Manuals",
        "url": "https://nrts.indiannursingcouncil.gov.in/downlaodUsermanuals.nic?mode=getListofUserManuals",
        "actionType": "search"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "nurses",
      "registration",
      "tracking",
      "system",
      "nrts"
    ]
  },
  {
    "id": "upsc-tspsc-union-public-service-commission-upsc",
    "name": "Union Public Service Commission (UPSC)",
    "department": "Union Public Service Commission",
    "jurisdiction": "Central",
    "sourceCategory": "UPSC / TSPSC / SSC Links",
    "categoryName": "UPSC / TSPSC / SSC Links",
    "subcategory": "Union Public Service Commission (UPSC)",
    "description": "Official Central citizen & business service portal for Union Public Service Commission (UPSC). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://upsc.gov.in/index.php",
    "logoKey": "tspsc",
    "logoUrl": "/assets/logos/tspsc.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "UPSC - Home",
        "url": "https://upsc.gov.in/index.php",
        "actionType": "website"
      },
      {
        "label": "UPSC - Exam Calenders",
        "url": "https://upsc.gov.in/examinations/exam-calendar",
        "actionType": "website"
      },
      {
        "label": "UPSC - Exam Notifications - Current",
        "url": "https://upsc.gov.in/examinations/active-exams",
        "actionType": "website"
      },
      {
        "label": "UPSC Online - Home",
        "url": "https://upsconline.nic.in/",
        "actionType": "website"
      },
      {
        "label": "UPSC Online - View Notifications",
        "url": "https://upsconline.nic.in/exam-apply",
        "actionType": "website"
      },
      {
        "label": "UPSC Online - Create Account",
        "url": "https://upsconline.nic.in/instruction",
        "actionType": "website"
      },
      {
        "label": "UPSC Online - Login",
        "url": "https://upsconline.nic.in/login",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "union",
      "public",
      "service",
      "commission",
      "upsc"
    ]
  },
  {
    "id": "upsc-tspsc-telangana-state-public-service-commissi",
    "name": "Telangana State Public Service Commission",
    "department": "Telangana State Public Service Commission",
    "jurisdiction": "Central",
    "sourceCategory": "UPSC / TSPSC / SSC Links",
    "categoryName": "UPSC / TSPSC / SSC Links",
    "subcategory": "Telangana State Public Service Commission",
    "description": "Official Central citizen & business service portal for Telangana State Public Service Commission. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://websitenew.tspsc.gov.in/",
    "logoKey": "tspsc",
    "logoUrl": "/assets/logos/tspsc.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TSPSC - Home",
        "url": "https://websitenew.tspsc.gov.in/",
        "actionType": "website"
      },
      {
        "label": "TSPSC - One Time Registration",
        "url": "https://tspsconetimereg.tspsc.gov.in/oneTimeRegistration.tspsc",
        "actionType": "apply"
      },
      {
        "label": "TSPSC - Edit One Time Registration",
        "url": "https://tspsconetimereg.tspsc.gov.in/editOtr23329598.tspsc",
        "actionType": "apply"
      },
      {
        "label": "TSPSC - Update Mobile Number",
        "url": "https://websitenew.tspsc.gov.in//updateMobileNumberInOTR",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Know your TSPSC ID",
        "url": "https://websitenew.tspsc.gov.in/tspscIdAadharNo",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Download Hall Ticket",
        "url": "https://hallticket.tspsc.gov.in/h11202218aa12b3-2960-49de-9585-a7c929c122aa",
        "actionType": "download"
      },
      {
        "label": "TSPSC - All Notifications",
        "url": "https://websitenew.tspsc.gov.in/directRecruitment",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Group II Application Submission",
        "url": "https://group2appl21416493.tspsc.gov.in/CandidateEntry282022",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Group III Application Submission",
        "url": "https://group3appl2546825.tspsc.gov.in/CandidateEntry292022",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Group IV Application Submission",
        "url": "https://group4appl.tspsc.gov.in/CandidateEntry192022",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Download Submitted Application",
        "url": "https://websitenew.tspsc.gov.in/downloadSubmittedApplication",
        "actionType": "download"
      },
      {
        "label": "TSPSC - Departmental Examinations",
        "url": "https://websitenew.tspsc.gov.in/departmentalTest.jsp",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Search Hall Ticket No",
        "url": "https://websitenew.tspsc.gov.in/searchHallTicket",
        "actionType": "status"
      },
      {
        "label": "TSPSC - Result / Keys / OMRs",
        "url": "https://websitenew.tspsc.gov.in/resukeyomr.jsp",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Syllabus",
        "url": "https://websitenew.tspsc.gov.in/syllabus.jsp",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Certificate Formats for Download",
        "url": "https://websitenew.tspsc.gov.in/certificateformats.jsp",
        "actionType": "download"
      },
      {
        "label": "TSPSC - Certificate Verification",
        "url": "https://websitenew.tspsc.gov.in/varificationofcertificates",
        "actionType": "website"
      },
      {
        "label": "TSPSC - Important Recruitment G.O.s",
        "url": "https://websitenew.tspsc.gov.in/GOS.jsp",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "telangana",
      "state",
      "public",
      "service",
      "commission"
    ]
  },
  {
    "id": "upsc-tspsc-staff-selection-commission-ssc-india",
    "name": "Staff Selection Commission (SSC) - India",
    "department": "Staff Selection Commission",
    "jurisdiction": "Central",
    "sourceCategory": "UPSC / TSPSC / SSC Links",
    "categoryName": "UPSC / TSPSC / SSC Links",
    "subcategory": "Staff Selection Commission (SSC) - India",
    "description": "Official Central citizen & business service portal for Staff Selection Commission (SSC) - India. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://bse.telangana.gov.in/Index.aspx",
    "logoKey": "tspsc",
    "logoUrl": "/assets/logos/tspsc.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "BSE TG - Home",
        "url": "https://bse.telangana.gov.in/Index.aspx",
        "actionType": "website"
      },
      {
        "label": "SSC 2026 - Hall Ticket Download",
        "url": "https://bse.telangana.gov.in/TGHTT26/HallTicketsSel.aspx",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "staff",
      "selection",
      "commission",
      "ssc",
      "india"
    ]
  },
  {
    "id": "upsc-tspsc-railway-recruitment-board-rrb",
    "name": "Railway Recruitment Board (RRB)",
    "department": "Railway Recruitment Board",
    "jurisdiction": "Central",
    "sourceCategory": "UPSC / TSPSC / SSC Links",
    "categoryName": "UPSC / TSPSC / SSC Links",
    "subcategory": "Railway Recruitment Board (RRB)",
    "description": "Official Central citizen & business service portal for Railway Recruitment Board (RRB). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.rrbapply.gov.in/#/auth/home",
    "logoKey": "tspsc",
    "logoUrl": "/assets/logos/tspsc.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "RRB - Login / Create Account",
        "url": "https://www.rrbapply.gov.in/#/auth/home",
        "actionType": "login"
      },
      {
        "label": "RRB Sec'bad - Home",
        "url": "https://rrbsecunderabad.gov.in/",
        "actionType": "website"
      },
      {
        "label": "RRB Sec'bad - Centralized Employment Notifications",
        "url": "https://rrbsecunderabad.gov.in/employment-notice/",
        "actionType": "website"
      },
      {
        "label": "RRB Sec'bad - Result - Computer Based Tests",
        "url": "https://rrbsecunderabad.gov.in/result_category/results-of-computer-based-tests/",
        "actionType": "website"
      },
      {
        "label": "RRB Sec'bad - Final Results",
        "url": "https://rrbsecunderabad.gov.in/result_category/final_results/",
        "actionType": "website"
      },
      {
        "label": "RRB Sec'bad - Download Proformas",
        "url": "https://rrbsecunderabad.gov.in/download/",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "railway",
      "recruitment",
      "board",
      "rrb"
    ]
  },
  {
    "id": "govt-recru-high-court-telangana",
    "name": "High Court - Telangana",
    "department": "High Court - Telangana",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "High Court - Telangana",
    "description": "Official Telangana citizen & business service portal for High Court - Telangana. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tshc.gov.in/showChildDocTypes?id=95",
    "logoKey": "telangana-high-court",
    "logoUrl": "/assets/logos/telangana-high-court.png",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TSHC - Recruitments (2026) - Home",
        "url": "https://tshc.gov.in/showChildDocTypes?id=95",
        "actionType": "website"
      },
      {
        "label": "TSHC - Recruitments (2026) - Subordinate Posts - Home",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/97331/Index.html",
        "actionType": "website"
      },
      {
        "label": "TSHC - Recruitments (2026) - Subordinate Posts - OTPR Register",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/97331/Registration.html",
        "actionType": "website"
      },
      {
        "label": "TSHC - Recruitments (2026) - Subordinate Posts - Login",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/97331/login.html",
        "actionType": "login"
      },
      {
        "label": "TSHC - Recruitments (2026) - Office Subordinate - Home",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/92539/Index.html",
        "actionType": "website"
      },
      {
        "label": "TSHC - Recruitments (2026) - Office Subordinate - OTPR Register",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/92539/Registration.html",
        "actionType": "website"
      },
      {
        "label": "TSHC - Recruitments (2026) - Office Subordinate - Login",
        "url": "https://cdn3.digialm.com/EForms/configuredHtml/2775/92539/login.html",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "high",
      "court",
      "telangana"
    ]
  },
  {
    "id": "govt-recru-india-post",
    "name": "India Post",
    "department": "India Post",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "India Post",
    "description": "Official Telangana citizen & business service portal for India Post. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://indiapost.gov.in/gdsonlineengagement",
    "logoKey": "india-post",
    "logoUrl": "/assets/logos/india-post.png",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "India Post Online - GDS (2026)",
        "url": "https://indiapost.gov.in/gdsonlineengagement",
        "actionType": "website"
      },
      {
        "label": "India Post Online - GDS (2026) - Register",
        "url": "https://app.indiapost.gov.in/gdscandidate/registration",
        "actionType": "website"
      },
      {
        "label": "India Post Online - GDS (2026) - Login",
        "url": "https://app.indiapost.gov.in/gdscandidate",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "india",
      "post"
    ]
  },
  {
    "id": "govt-recru-telangana-police-recruitment-board-tgpr",
    "name": "Telangana Police Recruitment Board (TGPRB)",
    "department": "Telangana Police Recruitment Board",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "Telangana Police Recruitment Board (TGPRB)",
    "description": "Official Telangana citizen & business service portal for Telangana Police Recruitment Board (TGPRB). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.tgprb.in/",
    "logoKey": "tslprb",
    "logoUrl": "/assets/logos/tslprb.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "TGPRB - Home",
        "url": "https://www.tgprb.in/",
        "actionType": "website"
      },
      {
        "label": "TGPRB - Notifications",
        "url": "https://www.tgprb.in/APP_PDF/APP_Notification_2025_dtd_15-08-2025.pdf",
        "actionType": "download"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "telangana",
      "police",
      "recruitment",
      "board",
      "tgprb"
    ]
  },
  {
    "id": "govt-recru-andhra-pradesh-state-level-recruitment-",
    "name": "Andhra Pradesh State Level Recruitment Board (APSLPRB)",
    "department": "Andhra Pradesh State Level Recruitment Board",
    "jurisdiction": "Andhra Pradesh",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "Andhra Pradesh State Level Recruitment Board (APSLPRB)",
    "description": "Official Andhra Pradesh citizen & business service portal for Andhra Pradesh State Level Recruitment Board (APSLPRB). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://slprb.ap.gov.in/UI/index",
    "logoKey": "tslprb",
    "logoUrl": "/assets/logos/tslprb.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "APSLPRB - Home",
        "url": "https://slprb.ap.gov.in/UI/index",
        "actionType": "website"
      },
      {
        "label": "APSLPRB - Recruitments",
        "url": "https://slprb.ap.gov.in/UI/recruitments",
        "actionType": "website"
      },
      {
        "label": "APSLPRB - Appl. for Asst. Public Prosecutor",
        "url": "https://slprb.ap.gov.in/APPRB/Instructions.aspx",
        "actionType": "website"
      },
      {
        "label": "APSLPRB - Pay Fee",
        "url": "https://slprb.ap.gov.in/APPRB/Payments.aspx",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "andhra pradesh",
      "andhra",
      "pradesh",
      "state",
      "level",
      "recruitment",
      "board",
      "apslprb"
    ]
  },
  {
    "id": "govt-recru-telangana-teachers-recruitment-dsc",
    "name": "Telangana Teachers Recruitment (DSC)",
    "department": "Telangana Teachers Recruitment",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "Telangana Teachers Recruitment (DSC)",
    "description": "Official Telangana citizen & business service portal for Telangana Teachers Recruitment (DSC). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tgdsc.aptonline.in/tgdsc/",
    "logoKey": "telangana-state",
    "logoUrl": "/assets/logos/telangana-state.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TSDSC - Home",
        "url": "https://tgdsc.aptonline.in/tgdsc/",
        "actionType": "website"
      },
      {
        "label": "TSDSC - Registration Form",
        "url": "https://tgdsc.aptonline.in/tgdsc/Registration",
        "actionType": "apply"
      },
      {
        "label": "TSDSC - Know Payment Status",
        "url": "https://tgdsc.aptonline.in/tgdsc/PaymentStatus",
        "actionType": "status"
      },
      {
        "label": "TSDSC - Fill Application Form",
        "url": "https://tgdsc.aptonline.in/tgdsc/ApplicationPage",
        "actionType": "website"
      },
      {
        "label": "TSDSC - Print Application Form",
        "url": "https://tgdsc.aptonline.in/tgdsc/printApplicationForm",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "telangana",
      "teachers",
      "recruitment",
      "dsc"
    ]
  },
  {
    "id": "govt-recru-ts-power-generation-corporation",
    "name": "TS Power Generation Corporation",
    "department": "TS Power Generation Corporation",
    "jurisdiction": "Telangana",
    "sourceCategory": "Govt Recruitment Links",
    "categoryName": "Govt Recruitment Links",
    "subcategory": "TS Power Generation Corporation",
    "description": "Official Telangana citizen & business service portal for TS Power Generation Corporation. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tsgenco.onlineportal.org.in/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TSGENCO - Recruitment Home",
        "url": "https://tsgenco.onlineportal.org.in/",
        "actionType": "website"
      },
      {
        "label": "TSGENCO - Online Application - Registration Form",
        "url": "https://tsgenco.onlineportal.org.in/SiteContent/frmPaymentProcedure",
        "actionType": "apply"
      },
      {
        "label": "TSGENCO - Fill Application Form",
        "url": "https://tsgenco.onlineportal.org.in/SiteContent/frmPaymentGateway2",
        "actionType": "website"
      },
      {
        "label": "TSGENCO - Print Application Form",
        "url": "https://tsgenco.onlineportal.org.in/SiteContent/frmViewPrintSubmittedAppForm",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "power",
      "generation",
      "corporation"
    ]
  },
  {
    "id": "ticket-boo-tirumala-ttd-ticket-booking",
    "name": "Tirumala (TTD) Ticket Booking",
    "department": "Tirumala",
    "jurisdiction": "All India",
    "sourceCategory": "Ticket Bookings",
    "categoryName": "Ticket Bookings",
    "subcategory": "Tirumala (TTD) Ticket Booking",
    "description": "Official All India citizen & business service portal for Tirumala (TTD) Ticket Booking. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://tirupatibalaji.ap.gov.in/#/login",
    "logoKey": "ttd",
    "logoUrl": "/assets/logos/ttd.svg",
    "isPopular": true,
    "isVerified": true,
    "actions": [
      {
        "label": "TTD - Booking - Login Home - Quota Release Info",
        "url": "https://tirupatibalaji.ap.gov.in/#/login",
        "actionType": "login"
      },
      {
        "label": "TTD - Book/Print - Sr Citizen / Differently Abled / Medical Cases",
        "url": "https://online.tirupatibalaji.ap.gov.in/pld/login?section=login",
        "actionType": "apply"
      },
      {
        "label": "TTD - Book/Print - Angapradakshinam Tickets",
        "url": "https://online.tirupatibalaji.ap.gov.in/apd/login?section=login",
        "actionType": "apply"
      },
      {
        "label": "TTD - Book/Print - Accomodation",
        "url": "https://online.tirupatibalaji.ap.gov.in/accommodation/login?section=login",
        "actionType": "apply"
      },
      {
        "label": "TTD - Online Services - Login (Print)",
        "url": "https://online.tirupatibalaji.ap.gov.in/login?",
        "actionType": "login"
      }
    ],
    "forms": [],
    "tags": [
      "all india",
      "tirumala",
      "ttd",
      "ticket",
      "booking"
    ]
  },
  {
    "id": "ticket-boo-other-temples-ticket-booking-services",
    "name": "Other Temples - Ticket Booking Services",
    "department": "Other Temples - Ticket Booking Services",
    "jurisdiction": "All India",
    "sourceCategory": "Ticket Bookings",
    "categoryName": "Ticket Bookings",
    "subcategory": "Other Temples - Ticket Booking Services",
    "description": "Official All India citizen & business service portal for Other Temples - Ticket Booking Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://online.sai.org.in/#/login",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Shri Shirdi Saibaba - Booking Services",
        "url": "https://online.sai.org.in/#/login",
        "actionType": "apply"
      },
      {
        "label": "Shri Kashi Viswanatha Swamy - Booking",
        "url": "https://shrikashivishwanath.org/users/registration",
        "actionType": "apply"
      },
      {
        "label": "Sabarimala Online - Virtual Queue Booking",
        "url": "https://sabarimalaonline.org/",
        "actionType": "apply"
      }
    ],
    "forms": [],
    "tags": [
      "all india",
      "other",
      "temples",
      "ticket",
      "booking",
      "services"
    ]
  },
  {
    "id": "ticket-boo-travel-ticket-booking-services",
    "name": "Travel Ticket Booking Services",
    "department": "Travel Ticket Booking Services",
    "jurisdiction": "All India",
    "sourceCategory": "Ticket Bookings",
    "categoryName": "Ticket Bookings",
    "subcategory": "Travel Ticket Booking Services",
    "description": "Official All India citizen & business service portal for Travel Ticket Booking Services. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.irctc.co.in/nget/train-search",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "IRCTC - Train Ticket Booking (Note: Only for CSC Agents)",
        "url": "https://www.irctc.co.in/nget/train-search",
        "actionType": "apply"
      },
      {
        "label": "TSRTC - Bus Ticket Booking",
        "url": "https://www.tsrtconline.in/oprs-web/",
        "actionType": "apply"
      },
      {
        "label": "APSRTC - Bus Ticket Booking",
        "url": "https://www.apsrtconline.in/oprs-web/",
        "actionType": "apply"
      }
    ],
    "forms": [],
    "tags": [
      "all india",
      "travel",
      "ticket",
      "booking",
      "services"
    ]
  },
  {
    "id": "bank-recru-institute-of-banking-personnel-selectio",
    "name": "Institute of Banking Personnel Selection (IBPS)",
    "department": "Institute of Banking Personnel Selection",
    "jurisdiction": "Central",
    "sourceCategory": "Bank Recruitments",
    "categoryName": "Bank Recruitments",
    "subcategory": "Institute of Banking Personnel Selection (IBPS)",
    "description": "Official Central citizen & business service portal for Institute of Banking Personnel Selection (IBPS). Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.ibps.in/",
    "logoKey": "ibps",
    "logoUrl": "/assets/logos/ibps.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "IBPS - Home",
        "url": "https://www.ibps.in/",
        "actionType": "website"
      },
      {
        "label": "IBPS - Ongoing Recruitments",
        "url": "https://www.ibps.in/index.php/recruitment/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "central",
      "institute",
      "banking",
      "personnel",
      "selection",
      "ibps"
    ]
  },
  {
    "id": "other-popu-other-job-website-links",
    "name": "Other Job Website Links",
    "department": "Other Job Website Links",
    "jurisdiction": "Telangana",
    "sourceCategory": "Other Popular Job Websites",
    "categoryName": "Other Popular Job Websites",
    "subcategory": "Other Job Website Links",
    "description": "Official Telangana citizen & business service portal for Other Job Website Links. Direct access to applications, tracking, and compliance.",
    "primaryUrl": "https://www.freejobalert.com/",
    "logoKey": "india-emblem",
    "logoUrl": "/assets/logos/india-emblem.svg",
    "isPopular": false,
    "isVerified": true,
    "actions": [
      {
        "label": "Free Job Alerts",
        "url": "https://www.freejobalert.com/",
        "actionType": "website"
      }
    ],
    "forms": [],
    "tags": [
      "telangana",
      "other",
      "job",
      "website",
      "links"
    ]
  }
];

export const TGMF_APPLICATION_FORMS = [
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Aasara Pensions",
    "formTitle": "Aasara Old Age Pension - Telugu",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/social-welfare/OldAgePensionTelugu.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Aasara Pensions",
    "formTitle": "Aasara Old Age Pension - English",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/social-welfare/OldAgePensionEnglish.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Newly Launched Services",
    "formTitle": "Newly Launched Services - Gap Certificate",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/GapCertificateIssuedByMRO.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Newly Launched Services",
    "formTitle": "Newly Launched Services - Minority Certificate",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/MinorityCertificate.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Newly Launched Services",
    "formTitle": "Newly Launched Services - Local Candidate Certificate",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/LocalCandidateCertificate.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Certificates",
    "formTitle": "Issuance of Certificates - Caste Certificate to Brahmin Community",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/applicationforIssueofcastecertificatetoBrahmincommunity.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Certificates",
    "formTitle": "Issuance of Certificates - Orphanage Integrated Certificate",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/OrphanageIntegratedCertificateApplicationForm.pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Certificates",
    "formTitle": "Issuance of Certificates - Community & Nativity Certificate (SC & BC II-A)",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/CommunityandDateofBirthCertificaterelatingtoScheduledCastesandBackwardClasses(II-A).pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Certificates",
    "formTitle": "Issuance of Certificates - Community & Nativity Certificate (ST I-A)",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/CommunityandDateofBirthCertificaterelatingtoScheduledTribes(1-A).pdf"
  },
  {
    "mainSection": "General",
    "departmentOrCategory": "MeeSeva - Rev Dept - Certificates",
    "formTitle": "Issuance of Certificates - OBC Certificate",
    "downloadUrl": "https://tgmf.in/assets/appl-forms/meeseva/revenue/OBCApplication.pdf"
  }
];

export const TGMF_DRIVERS_SOFTWARE = [
  {
    "label": "Downloads",
    "url": "https://tgmf.in/pages/downloads/downloads.php"
  },
  {
    "label": "TSTS Signer Component",
    "url": "https://ts.meeseva.telangana.gov.in/meeseva/downloadzip.htm?filename=tstssigner.rar"
  },
  {
    "label": "APTOnline Message Board",
    "url": "https://aptonline.in/APTOLMessageBoard/DOWNLOADS/Emudra_Signer_Process.zip"
  },
  {
    "label": "Morpho L1 RD Service",
    "url": "https://cdn.shopify.com/s/files/1/2363/5731/files/Windows_L1RDServiceV2.0.0.13-HTTP_1.zip?v=1745922366"
  },
  {
    "label": "Startek FM 220 L1 - RD Service - Version 1.3.4",
    "url": "https://tgmf.in/pages/downloads/lib/Setup_ACPL_L1_RDservice.msi"
  },
  {
    "label": "Startek FM 220 L1 - Support Tool",
    "url": "https://tgmf.in/pages/downloads/lib/Setup_ACPL_L1_Support.msi"
  },
  {
    "label": "Mantra MFS110 L1 RD Service",
    "url": "https://tgmf.in/pages/downloads/lib/MantraMFS110RDService_1.3.0.zip"
  },
  {
    "label": "Mantra MFS110 L1 Device Drivers",
    "url": "https://tgmf.in/pages/downloads/lib/MFS110Driver_2.0.0.0.zip"
  },
  {
    "label": "Microsoft VC++ Redistributable 2015-22 x86",
    "url": "https://tgmf.in/pages/downloads/lib/VC_redist.x86.zip"
  },
  {
    "label": "Mantra Single IRIS - MIS 100 V2 - Device Drivers",
    "url": "https://tgmf.in/pages/downloads/lib/MIS100V2_Driver_2.1.0.0.exe"
  },
  {
    "label": "Mantra Single IRIS - MIS 100 V2 - RD Service - Version 1.2.0 Release Date - 12 Nov 2025",
    "url": "https://tgmf.in/pages/downloads/lib/MantraRDServiceIris_1.2.0.exe"
  },
  {
    "label": "Iritech",
    "url": "https://www.radiumbox.com/download?keyword=iritech"
  },
  {
    "label": "Mantra Device Drivers (IRIS & Flatbed Scanners)",
    "url": "https://tgmf.in/assets/img/downloads/AadhaarUCKit_Mantra.rar"
  },
  {
    "label": "MeeSeva Citizen Charter Download",
    "url": "https://tgmf.in/assets/img/downloads/CitizenChart.pdf"
  }
];
