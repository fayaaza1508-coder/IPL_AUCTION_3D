"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AUCTION_RULES = exports.FRANCHISE_IDS = exports.FRANCHISES = void 0;
exports.getCountryFlagEmoji = getCountryFlagEmoji;
exports.getMinimumBidIncrement = getMinimumBidIncrement;
exports.generateArenaTableLayout = generateArenaTableLayout;
exports.FRANCHISES = {
    CSK: {
        id: 'CSK',
        name: 'Chennai Super Kings',
        shortName: 'Super Kings',
        abbreviation: 'CSK',
        primaryColor: '#FDB913',
        secondaryColor: '#0054A6',
        accentColor: '#FFFFFF',
        textColor: '#1A1A1A',
        trophies: 5,
        homeVenue: 'M. A. Chidambaram Stadium, Chennai',
        logo: '/logos/csk.svg',
        description: 'Five-time IPL champions renowned for tactical calmness, spin supremacy, and legendary leadership.',
        defaultPurseCrores: 120.0
    },
    MI: {
        id: 'MI',
        name: 'Mumbai Indians',
        shortName: 'Indians',
        abbreviation: 'MI',
        primaryColor: '#004BA0',
        secondaryColor: '#D1AB3E',
        accentColor: '#FFFFFF',
        textColor: '#FFFFFF',
        trophies: 5,
        homeVenue: 'Wankhede Stadium, Mumbai',
        logo: '/logos/mi.svg',
        description: 'Powerhouse five-time champions built on relentless pace bowling, scouting dominance, and explosive finishers.',
        defaultPurseCrores: 120.0
    },
    RCB: {
        id: 'RCB',
        name: 'Royal Challengers Bengaluru',
        shortName: 'Challengers',
        abbreviation: 'RCB',
        primaryColor: '#EC1C24',
        secondaryColor: '#000000',
        accentColor: '#C49A45',
        textColor: '#FFFFFF',
        trophies: 0,
        homeVenue: 'M. Chinnaswamy Stadium, Bengaluru',
        logo: '/logos/rcb.svg',
        description: 'High-octane franchise featuring global batting superstars, passionate fanbase, and electrifying aggression.',
        defaultPurseCrores: 120.0
    },
    KKR: {
        id: 'KKR',
        name: 'Kolkata Knight Riders',
        shortName: 'Knight Riders',
        abbreviation: 'KKR',
        primaryColor: '#3A225D',
        secondaryColor: '#ECC542',
        accentColor: '#FFFFFF',
        textColor: '#FFFFFF',
        trophies: 3,
        homeVenue: 'Eden Gardens, Kolkata',
        logo: '/logos/kkr.svg',
        description: 'Three-time IPL champions celebrated for mystery spin arsenals, daring opening combinations, and flair.',
        defaultPurseCrores: 120.0
    },
    SRH: {
        id: 'SRH',
        name: 'Sunrisers Hyderabad',
        shortName: 'Sunrisers',
        abbreviation: 'SRH',
        primaryColor: '#F26522',
        secondaryColor: '#000000',
        accentColor: '#FFD200',
        textColor: '#FFFFFF',
        trophies: 1,
        homeVenue: 'Rajiv Gandhi International Cricket Stadium, Hyderabad',
        logo: '/logos/srh.svg',
        description: 'Known for record-breaking ultra-aggressive batting records and disciplined seam attacks.',
        defaultPurseCrores: 120.0
    },
    RR: {
        id: 'RR',
        name: 'Rajasthan Royals',
        shortName: 'Royals',
        abbreviation: 'RR',
        primaryColor: '#EA1A85',
        secondaryColor: '#254AA5',
        accentColor: '#ECC542',
        textColor: '#FFFFFF',
        trophies: 1,
        homeVenue: 'Sawai Mansingh Stadium, Jaipur',
        logo: '/logos/rr.svg',
        description: 'Inaugural 2008 champions driven by analytics, youthful domestic masterminds, and tactical brilliance.',
        defaultPurseCrores: 120.0
    },
    DC: {
        id: 'DC',
        name: 'Delhi Capitals',
        shortName: 'Capitals',
        abbreviation: 'DC',
        primaryColor: '#0078BC',
        secondaryColor: '#EF1C25',
        accentColor: '#FFFFFF',
        textColor: '#FFFFFF',
        trophies: 0,
        homeVenue: 'Arun Jaitley Stadium, New Delhi',
        logo: '/logos/dc.svg',
        description: 'Energetic franchise focused on explosive top-order fire and fearless young Indian core.',
        defaultPurseCrores: 120.0
    },
    PBKS: {
        id: 'PBKS',
        name: 'Punjab Kings',
        shortName: 'Kings',
        abbreviation: 'PBKS',
        primaryColor: '#ED1B24',
        secondaryColor: '#D1AB3E',
        accentColor: '#FFFFFF',
        textColor: '#FFFFFF',
        trophies: 0,
        homeVenue: 'PCA New Stadium, Mullanpur',
        logo: '/logos/pbks.svg',
        description: 'Always competitive with massive purse aggression, dynamic power-hitters, and relentless pursuit of glory.',
        defaultPurseCrores: 120.0
    },
    GT: {
        id: 'GT',
        name: 'Gujarat Titans',
        shortName: 'Titans',
        abbreviation: 'GT',
        primaryColor: '#1B2133',
        secondaryColor: '#B69A5A',
        accentColor: '#00D2FF',
        textColor: '#FFFFFF',
        trophies: 1,
        homeVenue: 'Narendra Modi Stadium, Ahmedabad',
        logo: '/logos/gt.svg',
        description: '2022 Champions possessing ice-cool composure, championship clutch mentality, and supreme team balance.',
        defaultPurseCrores: 120.0
    },
    LSG: {
        id: 'LSG',
        name: 'Lucknow Super Giants',
        shortName: 'Super Giants',
        abbreviation: 'LSG',
        primaryColor: '#00A9E0',
        secondaryColor: '#A72056',
        accentColor: '#FDB913',
        textColor: '#FFFFFF',
        trophies: 0,
        homeVenue: 'BRSABV Ekana Cricket Stadium, Lucknow',
        logo: '/logos/lsg.svg',
        description: 'Strategic powerhouse boasting multi-skilled all-rounders, pace depth, and sharp analytical auction planning.',
        defaultPurseCrores: 120.0
    }
};
exports.FRANCHISE_IDS = [
    'CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'GT', 'LSG'
];
exports.AUCTION_RULES = {
    MIN_SQUAD_SIZE: 18,
    MAX_SQUAD_SIZE: 25,
    MAX_OVERSEAS_PLAYERS: 8,
    TOTAL_PURSE_CRORES: 120.0,
    DEFAULT_BID_TIMER_SECONDS: 15,
    FINAL_CALL_TIMER_SECONDS: 5
};
function getCountryFlagEmoji(nationality) {
    const n = nationality.toLowerCase();
    if (n.includes('india'))
        return '🇮🇳';
    if (n.includes('australia'))
        return '🇦🇺';
    if (n.includes('england'))
        return '🏴󠁧󠁢󠁥󠁮󠁧󠁿';
    if (n.includes('south africa'))
        return '🇿🇦';
    if (n.includes('new zealand'))
        return '🇳🇿';
    if (n.includes('west indies'))
        return '🌴';
    if (n.includes('afghanistan'))
        return '🇦🇫';
    if (n.includes('sri lanka'))
        return '🇱🇰';
    if (n.includes('bangladesh'))
        return '🇧🇩';
    if (n.includes('zimbabwe'))
        return '🇿🇼';
    if (n.includes('ireland'))
        return '🇮🇪';
    if (n.includes('netherlands'))
        return '🇳🇱';
    return '🏏';
}
// Calculate authoritative IPL minimum bid increment
function getMinimumBidIncrement(currentBidCrores) {
    if (currentBidCrores < 1.0) {
        return 0.05; // 5 Lakhs
    }
    else if (currentBidCrores < 2.0) {
        return 0.10; // 10 Lakhs
    }
    else if (currentBidCrores < 5.0) {
        return 0.20; // 20 Lakhs
    }
    else {
        return 0.25; // 25 Lakhs
    }
}
// Generate 6 evenly spaced chairs around a circular table facing the stage
function createSixCircularSeats() {
    const angles = [-1.7, -1.02, -0.34, 0.34, 1.02, 1.7];
    const radius = 1.85;
    const positions = [];
    const seats = [];
    angles.forEach((angle) => {
        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius;
        // Rotate chair so it faces the center of the table (0, 0)
        const rotationY = Math.atan2(-x, -z) + Math.PI;
        positions.push([x, 0, z]);
        seats.push({ position: [x, 0, z], rotationY });
    });
    return { positions, seats };
}
// Exact 3-4-3 Reference Arena Layout matching uploaded image
function generateArenaTableLayout(_layout) {
    const { positions: chairPositions, seats: chairSeats } = createSixCircularSeats();
    // Exact 3-4-3 staggered placement & team colors matching the reference image:
    // Front row (closest to stage): KKR (Purple), RR (Pink), LSG (Teal Blue)
    // Middle row (4 tables): MI (Blue), RCB (Red), GT (Dark Navy), DC (Sky Blue)
    // Back row (closest to camera): SRH (Orange/Red), PBKS (Red), CSK (Yellow)
    const placements = [
        // Row 1 (Front - 3 tables)
        { id: 'KKR', pos: [-7.2, 0, -2.0] },
        { id: 'RR', pos: [0.0, 0, -2.2] },
        { id: 'LSG', pos: [7.2, 0, -2.0] },
        // Row 2 (Middle - 4 tables)
        { id: 'MI', pos: [-11.5, 0, 3.2] },
        { id: 'RCB', pos: [-4.0, 0, 3.0] },
        { id: 'GT', pos: [4.0, 0, 3.0] },
        { id: 'DC', pos: [11.5, 0, 3.2] },
        // Row 3 (Back - 3 tables)
        { id: 'SRH', pos: [-8.0, 0, 8.2] },
        { id: 'PBKS', pos: [0.0, 0, 8.5] },
        { id: 'CSK', pos: [8.0, 0, 8.2] },
    ];
    return placements.map(({ id, pos }) => {
        // Each table faces toward the central stage (0, 0, -14)
        const rotationY = Math.atan2(-pos[0], -14 - pos[2]) + Math.PI;
        return {
            franchiseId: id,
            position: pos,
            rotation: [0, rotationY, 0],
            chairPositions,
            chairSeats
        };
    });
}
