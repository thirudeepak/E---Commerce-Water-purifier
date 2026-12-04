import { ensureDatabaseExists, verifyConnection, sequelize } from '../config/database.js';
import {
  initializeSchema,
  Category,
  Brand,
  Product,
  ProductAttribute,
  ProductImage
} from '../models/index.js';

const CATEGORIES_DATA = [
  {
    name: 'Water Purifiers',
    slug: 'water-purifiers',
    description: 'Comprehensive domestic and commercial RO, UV, UF, and Alkaline water purification systems.',
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'Water Dispensers',
    slug: 'water-dispensers',
    description: 'Floor standing and countertop water dispensers with instant hot, cold, and ambient dispensing.',
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'RO Pumps',
    slug: 'ro-pumps',
    description: 'Heavy duty booster pumps for reverse osmosis systems operating at optimal PSI and flow rates.',
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'RO Membranes',
    slug: 'ro-membranes',
    description: 'High rejection thin-film composite (TFC) reverse osmosis membranes for TDS reduction.',
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'Sediment Filters',
    slug: 'sediment-filters',
    description: 'Polypropylene spun and wound depth sediment cartridges for particulate and silt filtration.',
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'Carbon Filters',
    slug: 'carbon-filters',
    description: 'Activated coconut shell carbon blocks and inline cartridges for chlorine and odor removal.',
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'UV Lamps',
    slug: 'uv-lamps',
    description: 'Ultraviolet germicidal lamps and quartz sleeves for chemical-free disinfection.',
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  },
  {
    name: 'Spares & Accessories',
    slug: 'spares-and-accessories',
    description: 'SMPS adapters, solenoid valves, float switches, pressure tanks, fittings, and food-grade tubing.',
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    status: 'ACTIVE'
  }
];

const BRANDS_DATA = [
  { name: 'Kent RO', description: 'Leading healthcare and purification pioneer.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Aquaguard', description: 'Eureka Forbes trusted water technology.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Pureit', description: 'Hindustan Unilever advanced germ protection.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Havells', description: 'Smart electrical and alkaline water solutions.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'AO Smith', description: 'Premium hot & ambient water purification technology.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Livpure', description: 'Smart IoT enabled water purifiers.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Blue Star', description: 'Immunity boosting and commercial cooling solutions.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Filmtec', description: 'World standard reverse osmosis membrane technology.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' },
  { name: 'Aqua Pro Spares', description: 'Certified industrial grade spares and components.', logo_url: 'https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&w=300&q=80' }
];

// 52 Detailed, Realistic Products across all 8 Categories
const PRODUCTS_DATA = [
  // --- Category: Water Purifiers (12 products) ---
  {
    category_slug: 'water-purifiers',
    brand_name: 'Kent RO',
    sku: 'WP-KT-GRND-8L',
    name: 'Kent Grand Plus RO + UV + UF + TDS Control 9L',
    description: 'Wall-mountable RO water purifier with multi-stage purification and in-tank UV disinfection. Keeps essential minerals intact using patented Mineral RO technology.',
    retail_price: 17499.00,
    dealer_price: 13200.00,
    stock_quantity: 45,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + UF + TDS Control' },
      { name: 'Storage Capacity', value: '9 Litres' },
      { name: 'Purification Capacity', value: '20 L/hr' },
      { name: 'Max Operating TDS', value: '2000 ppm' },
      { name: 'Warranty', value: '1 Year Comprehensive + 3 Years Service' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Aquaguard',
    sku: 'WP-AG-RITZ-RO',
    name: 'Aquaguard Ritz RO+UV+Taste Adjuster (Active Copper)',
    description: 'Features patented Active Copper with Zinc Booster technology. Infuses essential micronutrients while removing bacteria, viruses, and toxic chemical pollutants.',
    retail_price: 15999.00,
    dealer_price: 12100.00,
    stock_quantity: 38,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + MTDS + Active Copper' },
      { name: 'Storage Capacity', value: '8.5 Litres' },
      { name: 'Purification Stages', value: '8 Stages' },
      { name: 'Power Consumption', value: '45W' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Pureit',
    sku: 'WP-PI-COP-8L',
    name: 'Pureit Copper+ Mineral RO + UV + MF 8L',
    description: 'Infuses 99.8% pure copper into purified water in real-time. Dual dispensing option allows choice between regular mineral RO water and Copper-charged water.',
    retail_price: 19999.00,
    dealer_price: 15400.00,
    stock_quantity: 25,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + MF + Copper Charge' },
      { name: 'Storage Capacity', value: '8 Litres' },
      { name: 'Dispensing Modes', value: 'Copper & Regular Mineral' },
      { name: 'Filter Life', value: '6000 Litres' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'AO Smith',
    sku: 'WP-AOS-Z9-HOT',
    name: 'AO Smith Z9 Green RO Instant Hot Water Purifier',
    description: 'Advanced 8-stage RO purifier equipped with instant temperature presets (45°C warm for baby food and 80°C hot for tea/coffee). Zero water wastage recovery design.',
    retail_price: 26999.00,
    dealer_price: 21500.00,
    stock_quantity: 18,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + SCMT + Instant Hot' },
      { name: 'Storage Capacity', value: '10 Litres' },
      { name: 'Hot Water Output', value: 'Up to 80°C' },
      { name: 'Water Recovery', value: 'Advanced 55% Recovery' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Havells',
    sku: 'WP-HV-MAX-RO',
    name: 'Havells Max Alkaline RO + UV Water Purifier',
    description: 'Maintains optimal pH levels between 8.0 and 8.5 with an integrated bio-mineralizer cartridge. Features a soft-touch electronic dispensing tap.',
    retail_price: 14499.00,
    dealer_price: 11000.00,
    stock_quantity: 30,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + Alkaline Cartridge' },
      { name: 'Storage Capacity', value: '7 Litres' },
      { name: 'Water pH Level', value: '8.0 - 8.5' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Livpure',
    sku: 'WP-LP-GLO-7L',
    name: 'Livpure Glo Pro RO + UV + Mineralizer 7L',
    description: 'Compact space-saving wall mounted purifier. Six stage purification with antioxidant mineral enhancer cartridge for crystal clear drinking water.',
    retail_price: 11499.00,
    dealer_price: 8800.00,
    stock_quantity: 50,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + Mineralizer' },
      { name: 'Storage Capacity', value: '7 Litres' },
      { name: 'Purification Speed', value: '15 L/hr' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Blue Star',
    sku: 'WP-BS-EXCE-8L',
    name: 'Blue Star Excella RO + UV + UF 8L Purifier',
    description: 'Triple layer protection designed for high TDS municipal and borewell water. Double layer food-grade ABS storage tank with child lock feature.',
    retail_price: 13999.00,
    dealer_price: 10500.00,
    stock_quantity: 28,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Purification Technology', value: 'RO + UV + UF' },
      { name: 'Storage Capacity', value: '8 Litres' },
      { name: 'Tank Material', value: 'Food Grade ABS' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Aquaguard',
    sku: 'WP-AG-UNDER-SINK',
    name: 'Aquaguard UTC Under-the-Counter RO+UV Water Purifier',
    description: 'Under-the-sink concealed RO unit with a dedicated stainless steel swan-neck faucet. Keeps kitchen counters clutter-free while providing 8 Litres of hydrostatic pressurized water.',
    retail_price: 22499.00,
    dealer_price: 17200.00,
    stock_quantity: 15,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Mounting Type', value: 'Under-The-Sink / Concealed' },
      { name: 'Purification Technology', value: 'RO + UV + Taste Enhancer' },
      { name: 'Hydrostatic Tank', value: '8 Litres Pressurized' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Kent RO',
    sku: 'WP-KT-PERL-TDS',
    name: 'Kent Pearl Wall & Table Top RO + UV + UF 8L',
    description: 'Versatile design suitable for both wall mounting and countertop placement. Features a detachable transparent storage tank for easy periodic manual cleaning.',
    retail_price: 18499.00,
    dealer_price: 14100.00,
    stock_quantity: 22,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Mounting', value: 'Countertop or Wall Mount' },
      { name: 'Detachable Tank', value: 'Yes (Easy Cleaning)' },
      { name: 'Purification Stages', value: '7 Stages' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Pureit',
    sku: 'WP-PI-ECO-10L',
    name: 'Pureit Eco Water Saver Mineral RO+UV+MF 10L',
    description: 'Eco-conscious RO purifier with 60% high water recovery technology, saving thousands of litres of water every year compared to ordinary ROs.',
    retail_price: 16999.00,
    dealer_price: 12900.00,
    stock_quantity: 32,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Water Recovery', value: '60% Eco Saver' },
      { name: 'Storage Capacity', value: '10 Litres' },
      { name: 'TDS Reduction', value: 'Up to 90%' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Aqua Pro Spares',
    sku: 'WP-COM-50LPH',
    name: 'Commercial 50 LPH RO Purification Plant (Offices & Cafes)',
    description: 'Heavy duty commercial 50 Litres Per Hour double pump RO system with dual membranes and pressure gauges. Ideal for clinics, restaurants, and educational facilities.',
    retail_price: 28999.00,
    dealer_price: 22000.00,
    stock_quantity: 12,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Flow Rate', value: '50 Litres / Hour' },
      { name: 'Booster Pumps', value: '2 x 150 GPD Heavy Duty' },
      { name: 'Membranes', value: '2 x 100 GPD Vontron' }
    ]
  },
  {
    category_slug: 'water-purifiers',
    brand_name: 'Havells',
    sku: 'WP-HV-DIGI-RO',
    name: 'Havells Digitouch Alkaline & Mineral RO Purifier',
    description: 'Modern digital touch panel with smart filter life indicator, self-diagnostic display, and customized glass-filling presets.',
    retail_price: 21999.00,
    dealer_price: 16800.00,
    stock_quantity: 20,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Control Panel', value: 'Capacitive Touch Screen' },
      { name: 'Storage Capacity', value: '8.5 Litres' },
      { name: 'Auto Self-Diagnostic', value: 'Yes' }
    ]
  },

  // --- Category: Water Dispensers (5 products) ---
  {
    category_slug: 'water-dispensers',
    brand_name: 'Blue Star',
    sku: 'WD-BS-BTHF-FLOOR',
    name: 'Blue Star BWD3FMCGA Floor Standing Dispenser with Refrigerator',
    description: 'Heavy duty 3-tap floor standing dispenser (Hot, Cold, Normal) with a built-in 14 Litre mini cooling cabinet at the bottom.',
    retail_price: 14299.00,
    dealer_price: 11200.00,
    stock_quantity: 24,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Taps', value: '3 (Hot, Cold, Normal)' },
      { name: 'Cooling Cabinet', value: '14 Litres Refrigerator' },
      { name: 'Cooling Capacity', value: '3 L/hr at 10°C' },
      { name: 'Heating Capacity', value: '5 L/hr at 85°C' }
    ]
  },
  {
    category_slug: 'water-dispensers',
    brand_name: 'Blue Star',
    sku: 'WD-BS-TABLE-TOP',
    name: 'Blue Star Table Top Hot & Cold Compact Dispenser',
    description: 'Compact countertop water dispenser suited for conference rooms and kitchen counter installations with durable push faucets.',
    retail_price: 9499.00,
    dealer_price: 7600.00,
    stock_quantity: 35,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Form Factor', value: 'Table Top / Countertop' },
      { name: 'Cooling Technology', value: 'Tropicalized Compressor' },
      { name: 'Power Rating', value: '500W Heating / 80W Cooling' }
    ]
  },
  {
    category_slug: 'water-dispensers',
    brand_name: 'Kent RO',
    sku: 'WD-KT-BOTTOM-LOAD',
    name: 'Kent Bottom Loading Heavy Duty Water Dispenser',
    description: 'Ergonomic bottom bottle loading eliminates heavy bottle lifting. Hidden bottle design with child-safe hot water safety lock.',
    retail_price: 16499.00,
    dealer_price: 13000.00,
    stock_quantity: 19,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Loading Style', value: 'Bottom Loading (Easy Access)' },
      { name: 'Child Lock', value: 'Yes (Hot Tap)' },
      { name: 'Cabinet Finish', value: 'Stainless Steel & ABS' }
    ]
  },
  {
    category_slug: 'water-dispensers',
    brand_name: 'Havells',
    sku: 'WD-HV-CORNER-3T',
    name: 'Havells Aquila Commercial Water Dispenser 3 Tap',
    description: 'Robust silent cooling compressor dispenser with anti-corrosive stainless steel water reservoir and hygienic drip tray.',
    retail_price: 12999.00,
    dealer_price: 10100.00,
    stock_quantity: 26,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Tank Material', value: 'SS304 Food Grade Stainless Steel' },
      { name: 'Refrigerant', value: 'Eco-Friendly R134a' }
    ]
  },
  {
    category_slug: 'water-dispensers',
    brand_name: 'Aqua Pro Spares',
    sku: 'WD-RO-INLINE-DISP',
    name: 'Direct Inline RO Connected Water Dispenser (POU)',
    description: 'Point-of-Use water dispenser connecting directly to water supply pipeline with integrated 4-stage filtration. No bottle replacement needed.',
    retail_price: 18999.00,
    dealer_price: 14800.00,
    stock_quantity: 14,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Type', value: 'Direct POU (Point of Use)' },
      { name: 'Internal Filtration', value: 'Sediment + Pre-Carbon + RO + UV' }
    ]
  },

  // --- Category: RO Pumps (5 products) ---
  {
    category_slug: 'ro-pumps',
    brand_name: 'Aqua Pro Spares',
    sku: 'PMP-BN-75GPD',
    name: 'Aqua Pro 75 GPD Domestic RO Booster Pump 24V DC',
    description: 'High efficiency 24V DC booster pump providing 125 PSI operating pressure. Features pure copper windings with vibration dampening rubber mounts.',
    retail_price: 1699.00,
    dealer_price: 1100.00,
    stock_quantity: 120,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Voltage', value: '24V DC' },
      { name: 'Capacity', value: '75 GPD' },
      { name: 'Working Pressure', value: '125 PSI' },
      { name: 'Current', value: '1.2 Amps' }
    ]
  },
  {
    category_slug: 'ro-pumps',
    brand_name: 'Aqua Pro Spares',
    sku: 'PMP-BN-100GPD',
    name: 'Grand Forest 100 GPD Heavy Pressure RO Booster Pump',
    description: 'Engineered for high-TDS domestic water sources (up to 2500 ppm). Delivers consistent 135 PSI pressure for maximum membrane throughput.',
    retail_price: 1999.00,
    dealer_price: 1280.00,
    stock_quantity: 95,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Capacity', value: '100 GPD' },
      { name: 'Operating Voltage', value: '24V / 36V DC' },
      { name: 'Peak Pressure', value: '135 PSI' }
    ]
  },
  {
    category_slug: 'ro-pumps',
    brand_name: 'Aqua Pro Spares',
    sku: 'PMP-COMM-150GPD',
    name: 'Commercial 150 GPD RO Booster Pump 36V DC',
    description: 'Commercial grade diaphragm pump for 25 LPH to 50 LPH RO installations. High suction lift and continuous operation thermal protection.',
    retail_price: 2899.00,
    dealer_price: 1950.00,
    stock_quantity: 60,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Capacity', value: '150 GPD' },
      { name: 'Voltage', value: '36V DC' },
      { name: 'Current', value: '2.0 Amps' }
    ]
  },
  {
    category_slug: 'ro-pumps',
    brand_name: 'Aqua Pro Spares',
    sku: 'PMP-COMM-300GPD',
    name: 'Industrial 300 GPD High Output RO Booster Pump 48V',
    description: 'Designed for commercial water ATMs, restaurants, and mini industrial water treatment setups requiring constant high throughput.',
    retail_price: 4499.00,
    dealer_price: 3100.00,
    stock_quantity: 40,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Capacity', value: '300 GPD' },
      { name: 'Voltage', value: '48V DC' },
      { name: 'Flow Rate', value: '3.0 L/min' }
    ]
  },
  {
    category_slug: 'ro-pumps',
    brand_name: 'Aqua Pro Spares',
    sku: 'PMP-HEAD-ASSY',
    name: 'Booster Pump Replacement Diaphragm Head Assembly',
    description: 'Modular replacement pump head kit including valves, seals, and diaphragm compatible with all standard 75 and 100 GPD booster pumps.',
    retail_price: 549.00,
    dealer_price: 340.00,
    stock_quantity: 150,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Compatibility', value: '75 GPD & 100 GPD Pumps' },
      { name: 'Includes', value: 'Diaphragm, Valve Plate, Screws' }
    ]
  },

  // --- Category: RO Membranes (6 products) ---
  {
    category_slug: 'ro-membranes',
    brand_name: 'Filmtec',
    sku: 'MEM-FLM-BW60-75',
    name: 'Original Dow Filmtec 75 GPD TFC RO Membrane',
    description: 'Gold standard residential reverse osmosis membrane. Delivers up to 98% stabilized salt rejection with NSF 58 certification.',
    retail_price: 2199.00,
    dealer_price: 1550.00,
    stock_quantity: 110,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Salt Rejection', value: '98% Stabilized' },
      { name: 'Output', value: '75 Gallons/Day (~12 L/hr)' },
      { name: 'Operating TDS', value: 'Up to 2500 ppm' }
    ]
  },
  {
    category_slug: 'ro-membranes',
    brand_name: 'Filmtec',
    sku: 'MEM-FLM-TW30-100',
    name: 'Filmtec 100 GPD High Flow Reverse Osmosis Membrane',
    description: 'High recovery 100 GPD membrane suited for rapid tank refilling in modern domestic RO purifiers and small commercial setups.',
    retail_price: 2699.00,
    dealer_price: 1890.00,
    stock_quantity: 85,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Output', value: '100 Gallons/Day' },
      { name: 'Material', value: 'Polyamide Thin-Film Composite' },
      { name: 'Salt Rejection', value: '97%' }
    ]
  },
  {
    category_slug: 'ro-membranes',
    brand_name: 'Aqua Pro Spares',
    sku: 'MEM-VON-ULP-75',
    name: 'Vontron ULP 75 GPD Ultra Low Pressure RO Membrane',
    description: 'Operates efficiently even under lower line pressures (50-60 PSI) while maintaining over 97% mineral and chemical rejection.',
    retail_price: 1499.00,
    dealer_price: 990.00,
    stock_quantity: 130,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Operating Type', value: 'Ultra Low Pressure (ULP)' },
      { name: 'Capacity', value: '75 GPD' }
    ]
  },
  {
    category_slug: 'ro-membranes',
    brand_name: 'Aqua Pro Spares',
    sku: 'MEM-CSM-80GPD',
    name: 'CSM Toray 80 GPD Dry RO Membrane Cartridge',
    description: 'Dry packed membrane with extended shelf life. High anti-fouling layer prevents bio-clogging in hard borewell water areas.',
    retail_price: 1799.00,
    dealer_price: 1180.00,
    stock_quantity: 75,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Technology', value: 'Anti-Fouling TFC Layer' },
      { name: 'Capacity', value: '80 GPD' }
    ]
  },
  {
    category_slug: 'ro-membranes',
    brand_name: 'Aqua Pro Spares',
    sku: 'MEM-COMM-300GPD',
    name: 'Commercial 300 GPD Heavy Rejection RO Membrane (3012)',
    description: '3012 size membrane cartridge for 50 LPH commercial RO systems. Designed for heavy daily usage with high TDS groundwater.',
    retail_price: 3899.00,
    dealer_price: 2750.00,
    stock_quantity: 35,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Dimension', value: '3012 Size' },
      { name: 'Capacity', value: '300 GPD' },
      { name: 'Salt Rejection', value: '98.5%' }
    ]
  },
  {
    category_slug: 'ro-membranes',
    brand_name: 'Aqua Pro Spares',
    sku: 'MEM-HSG-FOOD-GRADE',
    name: 'Heavy Duty Food-Grade RO Membrane Housing with Connectors',
    description: 'Thick-walled leak-proof injection molded membrane housing tested up to 250 PSI burst pressure. Complete with standard fittings.',
    retail_price: 499.00,
    dealer_price: 290.00,
    stock_quantity: 180,
    image_url: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Pressure Rating', value: 'Up to 250 PSI Burst Proof' },
      { name: 'Fits', value: '50/75/80/100 GPD Standard Membranes' }
    ]
  },

  // --- Category: Sediment Filters (6 products) ---
  {
    category_slug: 'sediment-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'SED-SPUN-10IN-5M',
    name: '10 Inch Spun Polypropylene Sediment Filter Candle (Pack of 3)',
    description: '100% pure food-grade polypropylene microfiber cartridge removing silt, sand, rust, and dirt particles larger than 5 microns.',
    retail_price: 299.00,
    dealer_price: 150.00,
    stock_quantity: 250,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Micron Rating', value: '5 Micron' },
      { name: 'Length', value: '10 Inch Standard Pre-Filter' },
      { name: 'Material', value: '100% Polypropylene' }
    ]
  },
  {
    category_slug: 'sediment-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'SED-WOUND-10IN',
    name: 'String Wound 10-Inch High Dirt-Holding Filter Cartridge',
    description: 'Precision wound polypropylene thread filter with superior depth filtration and minimal pressure drop. Excellent for sandy borewell water.',
    retail_price: 199.00,
    dealer_price: 110.00,
    stock_quantity: 180,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Type', value: 'String Wound Depth Filter' },
      { name: 'Micron Rating', value: '5 Micron' }
    ]
  },
  {
    category_slug: 'sediment-filters',
    brand_name: 'Aquaguard',
    sku: 'SED-AG-INLINE-CLAR',
    name: 'Aquaguard Genuine Clarity Inline Sediment Filter Cartridge',
    description: 'Original inline sediment cartridge fitted with quick-connect push fit ports. Traps microscopic physical impurities inside purifier cabinet.',
    retail_price: 499.00,
    dealer_price: 320.00,
    stock_quantity: 90,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Type', value: 'Inline Sediment Filter' },
      { name: 'Life', value: 'Up to 6000 Litres' }
    ]
  },
  {
    category_slug: 'sediment-filters',
    brand_name: 'Kent RO',
    sku: 'SED-KT-INLINE-SED',
    name: 'Kent Original Inline Sediment Cartridge Replacement',
    description: 'Factory sealed high density sediment filter designed specifically for Kent Grand, Prime, and Pearl models.',
    retail_price: 549.00,
    dealer_price: 360.00,
    stock_quantity: 85,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Compatibility', value: 'All Kent RO Models' },
      { name: 'Filter Media', value: 'Spun Polypropylene' }
    ]
  },
  {
    category_slug: 'sediment-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'SED-JUMBO-20IN',
    name: '20 Inch Commercial Jumbo Big Blue Sediment Filter Cartridge',
    description: 'Large diameter (4.5 inch) 20-inch sediment cartridge for whole-house water filtration systems and commercial RO pre-treatment.',
    retail_price: 999.00,
    dealer_price: 640.00,
    stock_quantity: 50,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Size', value: '20 Inch x 4.5 Inch (Big Blue)' },
      { name: 'Flow Rate', value: 'Up to 30 GPM' }
    ]
  },
  {
    category_slug: 'sediment-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'SED-BOWL-HOUSING',
    name: 'Transparent 10-Inch Pre-Filter Housing Bowl with Spanner',
    description: 'Clear reinforced polycarbonate pre-filter bowl allows visual inspection of accumulated sediment. Includes brass threaded ports and wall mounting bracket.',
    retail_price: 599.00,
    dealer_price: 340.00,
    stock_quantity: 140,
    image_url: 'https://images.unsplash.com/photo-1585837575652-267c041d77d4?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Port Size', value: '1/4 Inch Brass Thread' },
      { name: 'Body', value: 'High Transparency Food Grade Polycarbonate' }
    ]
  },

  // --- Category: Carbon Filters (6 products) ---
  {
    category_slug: 'carbon-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'CRB-BLK-10IN-CTO',
    name: '10 Inch Premium Activated Carbon Block (CTO) Filter',
    description: 'High iodine value (1100 mg/g) coconut shell carbon block. Adsorbs chlorine, volatile organic compounds (VOCs), pesticides, and bad taste.',
    retail_price: 399.00,
    dealer_price: 220.00,
    stock_quantity: 210,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Carbon Source', value: 'Activated Coconut Shell' },
      { name: 'Iodine Value', value: '1100 mg/g' },
      { name: 'Length', value: '10 Inch Standard' }
    ]
  },
  {
    category_slug: 'carbon-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'CRB-GAC-10IN',
    name: 'Granular Activated Carbon (GAC) 10-Inch Cartridge',
    description: 'Loose granular carbon filter for superior chlorine reduction before the water reaches delicate reverse osmosis membranes.',
    retail_price: 349.00,
    dealer_price: 190.00,
    stock_quantity: 160,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Type', value: 'GAC (Granular Activated Carbon)' },
      { name: 'Chlorine Reduction', value: 'Over 95%' }
    ]
  },
  {
    category_slug: 'carbon-filters',
    brand_name: 'Aquaguard',
    sku: 'CRB-AG-INLINE-CHEM',
    name: 'Aquaguard Chemi-Block Activated Inline Carbon Cartridge',
    description: 'Original Eureka Forbes bacteriostatic activated carbon block with silver impregnation to prevent bacterial colonization inside filter.',
    retail_price: 599.00,
    dealer_price: 390.00,
    stock_quantity: 80,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Feature', value: 'Silver Impregnated Bacteriostatic Carbon' },
      { name: 'Life', value: '6000 Litres' }
    ]
  },
  {
    category_slug: 'carbon-filters',
    brand_name: 'Kent RO',
    sku: 'CRB-KT-POST-CARB',
    name: 'Kent Post-Carbon Taste Enhancer Polishing Filter',
    description: 'Final polishing carbon stage installed after the RO membrane. Restores natural sweet taste and eliminates residual odors.',
    retail_price: 499.00,
    dealer_price: 310.00,
    stock_quantity: 95,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Stage', value: 'Post-RO Polishing Filter' },
      { name: 'Connection', value: '1/4 Inch Push Fit' }
    ]
  },
  {
    category_slug: 'carbon-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'CRB-ALK-MIN-INL',
    name: 'Alkaline Bio-Mineral Bio-Ceramic Inline Cartridge',
    description: 'Enriches purified water with Calcium, Magnesium, Potassium, and Sodium minerals while raising pH to a healthy alkaline range (7.5 to 8.5).',
    retail_price: 699.00,
    dealer_price: 420.00,
    stock_quantity: 110,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Mineral Additions', value: 'Ca, Mg, K, Na' },
      { name: 'pH Enhancement', value: '7.5 to 8.5' }
    ]
  },
  {
    category_slug: 'carbon-filters',
    brand_name: 'Aqua Pro Spares',
    sku: 'CRB-COP-ZINC-INL',
    name: 'Active Copper + Zinc Infusion Inline Filter Tube',
    description: 'Infuses therapeutic ions of copper and zinc into purified water as recommended by traditional Ayurvedic wellness practices.',
    retail_price: 749.00,
    dealer_price: 460.00,
    stock_quantity: 70,
    image_url: 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Active Ingredients', value: '99.9% Pure Copper & Zinc' },
      { name: 'Installation', value: 'Final Inline Stage' }
    ]
  },

  // --- Category: UV Lamps & Components (5 products) ---
  {
    category_slug: 'uv-lamps',
    brand_name: 'Aqua Pro Spares',
    sku: 'UV-PHL-11W-4PIN',
    name: 'Philips TUV 11W 4-Pin Single-Ended UV Lamp Tube',
    description: 'Authentic Philips 253.7nm germicidal UV tube. Deactivates bacteria, viruses, and microbial pathogens in under-sink and wall-mounted purifiers.',
    retail_price: 549.00,
    dealer_price: 340.00,
    stock_quantity: 130,
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Power', value: '11 Watts' },
      { name: 'Wavelength', value: '253.7 nm UV-C' },
      { name: 'Base', value: '4-Pin Single Ended' },
      { name: 'Lifespan', value: '9000 Operating Hours' }
    ]
  },
  {
    category_slug: 'uv-lamps',
    brand_name: 'Aqua Pro Spares',
    sku: 'UV-OS-16W-COMM',
    name: 'Osram Puritec 16W Commercial High Intensity UV Lamp',
    description: 'Commercial grade 16W UV-C disinfection lamp designed for 25 to 50 LPH commercial water purification systems.',
    retail_price: 899.00,
    dealer_price: 580.00,
    stock_quantity: 65,
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Power', value: '16 Watts' },
      { name: 'Usage', value: 'Commercial RO & Water Dispensers' }
    ]
  },
  {
    category_slug: 'uv-lamps',
    brand_name: 'Aqua Pro Spares',
    sku: 'UV-CHAM-SS304',
    name: 'Stainless Steel SS304 UV Barrel Chamber with Connectors',
    description: 'Electropolished 304 stainless steel disinfection chamber designed to house standard 11W UV lamps with high reflection efficiency.',
    retail_price: 699.00,
    dealer_price: 410.00,
    stock_quantity: 90,
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Chamber Material', value: 'SS304 Food Grade Stainless Steel' },
      { name: 'Inlet/Outlet', value: '1/4 Inch Push Fit' }
    ]
  },
  {
    category_slug: 'uv-lamps',
    brand_name: 'Aqua Pro Spares',
    sku: 'UV-QUARTZ-SLEEVE',
    name: 'High Transmittance Pure Quartz Glass Sleeve Jacket',
    description: 'High purity fused quartz sleeve providing over 92% UV-C transmission. Thermal shock resistant with silicone O-ring seals.',
    retail_price: 299.00,
    dealer_price: 160.00,
    stock_quantity: 140,
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Material', value: 'Pure Fused Quartz' },
      { name: 'UV Transmittance', value: '> 92%' }
    ]
  },
  {
    category_slug: 'uv-lamps',
    brand_name: 'Aqua Pro Spares',
    sku: 'UV-CHOKE-BALLAST',
    name: 'Electronic UV Lamp Ballast Choke with LED Indicator 11W',
    description: 'High frequency electronic ballast with lamp-failure alarm indicator to protect and power 8W and 11W UV lamps.',
    retail_price: 349.00,
    dealer_price: 200.00,
    stock_quantity: 110,
    image_url: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Voltage Input', value: '220V - 240V AC' },
      { name: 'Failure Alert', value: 'Buzzer & Red Indicator' }
    ]
  },

  // --- Category: Spares & Accessories (7 products) ---
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-SMPS-24V-25A',
    name: 'Pure Copper 24V 2.5A SMPS Power Supply Adapter for RO',
    description: 'Stabilized switched-mode power supply designed to withstand high voltage fluctuations (150V to 300V) common in Indian homes.',
    retail_price: 699.00,
    dealer_price: 420.00,
    stock_quantity: 150,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Output Voltage', value: '24V DC @ 2.5 Amps' },
      { name: 'Surge Protection', value: 'Up to 300V AC' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-SV-24V-AUTO',
    name: '24V DC Brass / ABS Solenoid Valve (Auto Shut-Off)',
    description: 'Electromagnetic shut-off valve that prevents water leakage and continuous drain flow when the storage tank is full.',
    retail_price: 349.00,
    dealer_price: 190.00,
    stock_quantity: 200,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Voltage', value: '24V DC' },
      { name: 'Connection', value: '1/4 Inch Push Fit' },
      { name: 'Body', value: 'Corrosion Proof Virgin ABS' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-TDS-DIGI-MTR',
    name: 'Digital LCD Water Quality TDS Meter with Temperature Sensor',
    description: 'Precision handheld Total Dissolved Solids tester (0 - 9990 ppm) with digital temperature compensation and hold function.',
    retail_price: 499.00,
    dealer_price: 260.00,
    stock_quantity: 175,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Measurement Range', value: '0 - 9990 ppm' },
      { name: 'Accuracy', value: '± 2%' },
      { name: 'Battery', value: '2 x 1.5V Button Cell Included' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-TANK-8L-HYDRO',
    name: '8-Litre Hydrostatic Pressurized Storage Pressure Tank',
    description: 'Food grade virgin polypropylene interior lining with butyl diaphragm. Delivers instant water pressure for under-sink purifiers.',
    retail_price: 1899.00,
    dealer_price: 1250.00,
    stock_quantity: 40,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Capacity', value: '8 Litres (2.2 Gallons)' },
      { name: 'Pre-charge Pressure', value: '7 PSI' },
      { name: 'Diaphragm', value: 'High Grade Butyl' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-FITTINGS-KIT-20',
    name: 'Assorted 20-Piece RO Quick Push-Fit Connector Kit',
    description: 'Comprehensive kit including elbows, union connectors, tee joints, bulkhead fittings, and non-return check valves.',
    retail_price: 399.00,
    dealer_price: 210.00,
    stock_quantity: 180,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Quantity', value: '20 Pieces' },
      { name: 'Size', value: '1/4 Inch Standard Food Grade' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-TUBE-ROLL-10M',
    name: '10-Metre Food Grade 1/4 Inch White RO Water Pipe Roll',
    description: 'Non-toxic, high pressure virgin polyethylene tubing certified for drinking water applications without plastic taste leaching.',
    retail_price: 249.00,
    dealer_price: 120.00,
    stock_quantity: 220,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Length', value: '10 Metres' },
      { name: 'Outer Diameter', value: '1/4 Inch (6.35 mm)' },
      { name: 'Burst Pressure', value: '230 PSI' }
    ]
  },
  {
    category_slug: 'spares-and-accessories',
    brand_name: 'Aqua Pro Spares',
    sku: 'SPR-AUTO-FLUSH-SV',
    name: 'Automatic 18-Second RO Membrane Auto-Flush Flow Restrictor Valve',
    description: 'Automatically flushes the membrane surface with high-speed water for 18 seconds every time the purifier starts, extending membrane life by 2x.',
    retail_price: 499.00,
    dealer_price: 290.00,
    stock_quantity: 95,
    image_url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=800&q=80',
    attributes: [
      { name: 'Flush Duration', value: '18 Seconds on startup' },
      { name: 'Integrated Restrictor', value: 'FR 450 cc' }
    ]
  }
];

export async function seedCatalogData() {
  console.log('====================================================');
  console.log('Starting Complete Product Catalog Seeder (50+ Products)...');
  console.log('====================================================');

  // 1. Seed Categories
  console.log(`Seeding ${CATEGORIES_DATA.length} Categories...`);
  const categoryMap = {};
  for (const catData of CATEGORIES_DATA) {
    let [cat] = await Category.findOrCreate({
      where: { slug: catData.slug },
      defaults: catData
    });
    categoryMap[cat.slug] = cat.id;
  }
  console.log('Categories seeded successfully.');

  // 2. Seed Brands
  console.log(`Seeding ${BRANDS_DATA.length} Brands...`);
  const brandMap = {};
  for (const brandData of BRANDS_DATA) {
    let [brand] = await Brand.findOrCreate({
      where: { name: brandData.name },
      defaults: brandData
    });
    brandMap[brand.name] = brand.id;
  }
  console.log('Brands seeded successfully.');

  // 3. Seed 52 Realistic Products
  console.log(`Seeding ${PRODUCTS_DATA.length} Realistic Products with Attributes...`);
  let createdCount = 0;
  let updatedCount = 0;

  for (const p of PRODUCTS_DATA) {
    const categoryId = categoryMap[p.category_slug];
    const brandId = brandMap[p.brand_name] || null;

    if (!categoryId) {
      console.warn(`Category slug "${p.category_slug}" not found for product "${p.name}". Skipping.`);
      continue;
    }

    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    let [product, created] = await Product.findOrCreate({
      where: { sku: p.sku },
      defaults: {
        category_id: categoryId,
        brand_id: brandId,
        sku: p.sku,
        name: p.name,
        slug,
        description: p.description,
        retail_price: p.retail_price,
        dealer_price: p.dealer_price,
        stock_quantity: p.stock_quantity,
        product_type: 'PHYSICAL',
        status: 'ACTIVE',
        image_url: p.image_url
      }
    });

    if (created) {
      createdCount++;
    } else {
      updatedCount++;
      product.retail_price = p.retail_price;
      product.dealer_price = p.dealer_price;
      product.stock_quantity = p.stock_quantity;
      product.image_url = p.image_url;
      await product.save();
    }

    // Add product attributes
    if (p.attributes && p.attributes.length > 0) {
      for (const attr of p.attributes) {
        await ProductAttribute.findOrCreate({
          where: {
            product_id: product.id,
            attribute_name: attr.name
          },
          defaults: {
            product_id: product.id,
            attribute_name: attr.name,
            attribute_value: attr.value
          }
        });
      }
    }

    // Add default gallery image entry
    await ProductImage.findOrCreate({
      where: {
        product_id: product.id,
        image_url: p.image_url
      },
      defaults: {
        product_id: product.id,
        image_url: p.image_url,
        sort_order: 1
      }
    });
  }

  return {
    totalProducts: PRODUCTS_DATA.length,
    createdCount,
    updatedCount,
    categoriesCount: CATEGORIES_DATA.length,
    brandsCount: BRANDS_DATA.length
  };
}

async function runCatalogCLI() {
  console.log('====================================================');
  console.log('Starting Complete Product Catalog Seeder (50+ Products)...');
  console.log('====================================================');

  try {
    await ensureDatabaseExists();
    await verifyConnection();
    await initializeSchema();

    const stats = await seedCatalogData();

    console.log('====================================================');
    console.log(`Product Catalog Seeding Completed!`);
    console.log(`Total Products in Catalog: ${stats.totalProducts}`);
    console.log(`New Products Created: ${stats.createdCount}`);
    console.log(`Existing Products Updated: ${stats.updatedCount}`);
    console.log('====================================================');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('ERROR during Catalog seeding:', error);
    process.exit(1);
  }
}

// Execute CLI run if script is directly executed
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('src/scripts/seedCatalog.js')) {
  runCatalogCLI();
}
