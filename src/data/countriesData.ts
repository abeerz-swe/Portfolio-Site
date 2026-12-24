// Open APIs used:
// 1. REST Countries v3.1 API: https://restcountries.com/v3.1/all?fields=name,cca2,cca3,flags,region,capital,population,latlng,altSpellings
// 2. Mapsicon High-Resolution Cartographic SVG Silhouettes (Mercator 1024x1024): https://cdn.jsdelivr.net/gh/djaiss/mapsicon@master/all/{cca2}/vector.svg
// 3. Natural Earth 50m High-Detail GeoJSON Fallback: https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson

export interface CountryRecord {
  name: string;
  cca2: string;
  cca3: string;
  flagUrl: string;
  region: string;
  capital: string;
  population: number;
  lat: number;
  lng: number;
  altNames?: string[];
}

export interface GeoFeedback {
  distanceKm: number;
  bearingDegrees: number;
  directionArrow: string;
  directionCode: string;
  proximityPercent: number;
}

export interface HighResCountrySvg {
  viewBox: string;
  innerSvgHtml: string;
  source: 'mapsicon' | 'geojson50m';
}

// Comprehensive baseline catalog of 176 sovereign nations (including Myanmar, Bhutan, etc.)
const RAW_COUNTRIES: [string, string, string, string, string, number, number, number][] = [
  ['Afghanistan', 'af', 'AFG', 'Asia', 'Kabul', 40218234, 33.0, 65.0],
  ['Albania', 'al', 'ALB', 'Europe', 'Tirana', 2837743, 41.0, 20.0],
  ['Algeria', 'dz', 'DZA', 'Africa', 'Algiers', 44700000, 28.0, 3.0],
  ['Andorra', 'ad', 'AND', 'Europe', 'Andorra la Vella', 77265, 42.5, 1.5],
  ['Angola', 'ao', 'AGO', 'Africa', 'Luanda', 32866268, -12.5, 18.5],
  ['Argentina', 'ar', 'ARG', 'Americas', 'Buenos Aires', 46654581, -34.0, -64.0],
  ['Armenia', 'am', 'ARM', 'Asia', 'Yerevan', 2963234, 40.0, 45.0],
  ['Australia', 'au', 'AUS', 'Oceania', 'Canberra', 26638544, -27.0, 133.0],
  ['Austria', 'at', 'AUT', 'Europe', 'Vienna', 8917205, 47.33, 13.33],
  ['Azerbaijan', 'az', 'AZE', 'Asia', 'Baku', 10139175, 40.5, 47.5],
  ['Bahamas', 'bs', 'BHS', 'Americas', 'Nassau', 393248, 24.25, -76.0],
  ['Bahrain', 'bh', 'BHR', 'Asia', 'Manama', 1701583, 26.0, 50.55],
  ['Bangladesh', 'bd', 'BGD', 'Asia', 'Dhaka', 169356251, 24.0, 90.0],
  ['Barbados', 'bb', 'BRB', 'Americas', 'Bridgetown', 287371, 13.16, -59.53],
  ['Belarus', 'by', 'BLR', 'Europe', 'Minsk', 9398861, 53.0, 28.0],
  ['Belgium', 'be', 'BEL', 'Europe', 'Brussels', 11555997, 50.83, 4.0],
  ['Belize', 'bz', 'BLZ', 'Americas', 'Belmopan', 397621, 17.25, -88.75],
  ['Benin', 'bj', 'BEN', 'Africa', 'Porto-Novo', 12123198, 9.5, 2.25],
  ['Bhutan', 'bt', 'BTN', 'Asia', 'Thimphu', 771612, 27.5, 90.5],
  ['Bolivia', 'bo', 'BOL', 'Americas', 'Sucre', 11673029, -17.0, -65.0],
  ['Bosnia and Herzegovina', 'ba', 'BIH', 'Europe', 'Sarajevo', 3280815, 44.0, 18.0],
  ['Botswana', 'bw', 'BWA', 'Africa', 'Gaborone', 2351625, -22.0, 24.0],
  ['Brazil', 'br', 'BRA', 'Americas', 'Brasília', 216422446, -10.0, -55.0],
  ['Brunei', 'bn', 'BRN', 'Asia', 'Bandar Seri Begawan', 437483, 4.5, 114.66],
  ['Bulgaria', 'bg', 'BGR', 'Europe', 'Sofia', 6927288, 43.0, 25.0],
  ['Burkina Faso', 'bf', 'BFA', 'Africa', 'Ouagadougou', 20903278, 13.0, -2.0],
  ['Burundi', 'bi', 'BDI', 'Africa', 'Gitega', 11890781, -3.5, 30.0],
  ['Cambodia', 'kh', 'KHM', 'Asia', 'Phnom Penh', 16718971, 13.0, 105.0],
  ['Cameroon', 'cm', 'CMR', 'Africa', 'Yaoundé', 26545864, 6.0, 12.0],
  ['Canada', 'ca', 'CAN', 'Americas', 'Ottawa', 40097761, 60.0, -95.0],
  ['Cape Verde', 'cv', 'CPV', 'Africa', 'Praia', 555988, 16.0, -24.0],
  ['Central African Republic', 'cf', 'CAF', 'Africa', 'Bangui', 4829764, 7.0, 21.0],
  ['Chad', 'td', 'TCD', 'Africa', "N'Djamena", 16425859, 15.0, 19.0],
  ['Chile', 'cl', 'CHL', 'Americas', 'Santiago', 19629590, -30.0, -71.0],
  ['China', 'cn', 'CHN', 'Asia', 'Beijing', 1411750000, 35.0, 105.0],
  ['Colombia', 'co', 'COL', 'Americas', 'Bogotá', 52085168, 4.0, -72.0],
  ['Comoros', 'km', 'COM', 'Africa', 'Moroni', 869595, -12.16, 44.25],
  ['Costa Rica', 'cr', 'CRI', 'Americas', 'San José', 5094114, 10.0, -84.0],
  ['Croatia', 'hr', 'HRV', 'Europe', 'Zagreb', 4047200, 45.16, 15.5],
  ['Cuba', 'cu', 'CUB', 'Americas', 'Havana', 11194449, 21.5, -80.0],
  ['Cyprus', 'cy', 'CYP', 'Europe', 'Nicosia', 1207361, 35.0, 33.0],
  ['Czechia', 'cz', 'CZE', 'Europe', 'Prague', 10698896, 49.75, 15.5],
  ['Democratic Republic of the Congo', 'cd', 'COD', 'Africa', 'Kinshasa', 102262808, 0.0, 25.0],
  ['Denmark', 'dk', 'DNK', 'Europe', 'Copenhagen', 5831404, 56.0, 10.0],
  ['Djibouti', 'dj', 'DJI', 'Africa', 'Djibouti', 988002, 11.5, 43.0],
  ['Dominican Republic', 'do', 'DOM', 'Americas', 'Santo Domingo', 10847904, 19.0, -70.66],
  ['Ecuador', 'ec', 'ECU', 'Americas', 'Quito', 17643060, -2.0, -77.5],
  ['Egypt', 'eg', 'EGY', 'Africa', 'Cairo', 112716598, 27.0, 30.0],
  ['El Salvador', 'sv', 'SLV', 'Americas', 'San Salvador', 6486201, 13.83, -88.91],
  ['Equatorial Guinea', 'gq', 'GNQ', 'Africa', 'Malabo', 1402985, 2.0, 10.0],
  ['Eritrea', 'er', 'ERI', 'Africa', 'Asmara', 3546427, 15.0, 39.0],
  ['Estonia', 'ee', 'EST', 'Europe', 'Tallinn', 1331057, 59.0, 26.0],
  ['Eswatini', 'sz', 'SWZ', 'Africa', 'Mbabane', 1160164, -26.5, 31.5],
  ['Ethiopia', 'et', 'ETH', 'Africa', 'Addis Ababa', 114963583, 8.0, 38.0],
  ['Fiji', 'fj', 'FJI', 'Oceania', 'Suva', 896444, -18.0, 175.0],
  ['Finland', 'fi', 'FIN', 'Europe', 'Helsinki', 5583911, 64.0, 26.0],
  ['France', 'fr', 'FRA', 'Europe', 'Paris', 68170228, 46.0, 2.0],
  ['Gabon', 'ga', 'GAB', 'Africa', 'Libreville', 2225728, -1.0, 11.75],
  ['Gambia', 'gm', 'GMB', 'Africa', 'Banjul', 2416664, 13.46, -16.56],
  ['Georgia', 'ge', 'GEO', 'Asia', 'Tbilisi', 3714000, 42.0, 43.5],
  ['Germany', 'de', 'DEU', 'Europe', 'Berlin', 84482267, 51.0, 9.0],
  ['Ghana', 'gh', 'GHA', 'Africa', 'Accra', 31072945, 8.0, -2.0],
  ['Greece', 'gr', 'GRC', 'Europe', 'Athens', 10361295, 39.0, 22.0],
  ['Guatemala', 'gt', 'GTM', 'Americas', 'Guatemala City', 16858333, 15.5, -90.25],
  ['Guinea', 'gn', 'GIN', 'Africa', 'Conakry', 13132792, 11.0, -10.0],
  ['Guinea-Bissau', 'gw', 'GNB', 'Africa', 'Bissau', 1967998, 12.0, -15.0],
  ['Guyana', 'gy', 'GUY', 'Americas', 'Georgetown', 786559, 5.0, -59.0],
  ['Haiti', 'ht', 'HTI', 'Americas', 'Port-au-Prince', 11402533, 19.0, -72.41],
  ['Honduras', 'hn', 'HND', 'Americas', 'Tegucigalpa', 9904608, 15.0, -86.5],
  ['Hungary', 'hu', 'HUN', 'Europe', 'Budapest', 9749763, 47.0, 20.0],
  ['Iceland', 'is', 'ISL', 'Europe', 'Reykjavik', 393600, 65.0, -18.0],
  ['India', 'in', 'IND', 'Asia', 'New Delhi', 1428627663, 20.0, 77.0],
  ['Indonesia', 'id', 'IDN', 'Asia', 'Jakarta', 277534122, -5.0, 120.0],
  ['Iran', 'ir', 'IRN', 'Asia', 'Tehran', 83992953, 32.0, 53.0],
  ['Iraq', 'iq', 'IRQ', 'Asia', 'Baghdad', 40222503, 33.0, 44.0],
  ['Ireland', 'ie', 'IRL', 'Europe', 'Dublin', 5194336, 53.0, -8.0],
  ['Israel', 'il', 'ISR', 'Asia', 'Jerusalem', 9216900, 31.5, 34.75],
  ['Italy', 'it', 'ITA', 'Europe', 'Rome', 58870762, 42.83, 12.83],
  ['Ivory Coast', 'ci', 'CIV', 'Africa', 'Yamoussoukro', 26378275, 8.0, -5.0],
  ['Jamaica', 'jm', 'JAM', 'Americas', 'Kingston', 2961161, 18.25, -77.5],
  ['Japan', 'jp', 'JPN', 'Asia', 'Tokyo', 124516650, 36.0, 138.0],
  ['Jordan', 'jo', 'JOR', 'Asia', 'Amman', 10203140, 31.0, 36.0],
  ['Kazakhstan', 'kz', 'KAZ', 'Asia', 'Astana', 18754440, 48.0, 68.0],
  ['Kenya', 'ke', 'KEN', 'Africa', 'Nairobi', 55100586, 1.0, 38.0],
  ['Kuwait', 'kw', 'KWT', 'Asia', 'Kuwait City', 4270563, 29.5, 45.75],
  ['Kyrgyzstan', 'kg', 'KGZ', 'Asia', 'Bishkek', 6591600, 41.0, 75.0],
  ['Laos', 'la', 'LAO', 'Asia', 'Vientiane', 7275556, 18.0, 105.0],
  ['Latvia', 'lv', 'LVA', 'Europe', 'Riga', 1901548, 57.0, 25.0],
  ['Lebanon', 'lb', 'LBN', 'Asia', 'Beirut', 6825442, 33.83, 35.83],
  ['Lesotho', 'ls', 'LSO', 'Africa', 'Maseru', 2142252, -29.5, 28.5],
  ['Liberia', 'lr', 'LBR', 'Africa', 'Monrovia', 5057677, 6.5, -9.5],
  ['Libya', 'ly', 'LBY', 'Africa', 'Tripoli', 6871287, 25.0, 17.0],
  ['Liechtenstein', 'li', 'LIE', 'Europe', 'Vaduz', 38137, 47.26, 9.53],
  ['Lithuania', 'lt', 'LTU', 'Europe', 'Vilnius', 2794700, 56.0, 24.0],
  ['Luxembourg', 'lu', 'LUX', 'Europe', 'Luxembourg', 632275, 49.75, 6.16],
  ['Madagascar', 'mg', 'MDG', 'Africa', 'Antananarivo', 30325732, -20.0, 47.0],
  ['Malawi', 'mw', 'MWI', 'Africa', 'Lilongwe', 19129955, -13.5, 34.0],
  ['Malaysia', 'my', 'MYS', 'Asia', 'Kuala Lumpur', 32365998, 2.5, 112.5],
  ['Maldives', 'mv', 'MDV', 'Asia', 'Malé', 540542, 3.25, 73.0],
  ['Mali', 'ml', 'MLI', 'Africa', 'Bamako', 20250834, 17.0, -4.0],
  ['Malta', 'mt', 'MLT', 'Europe', 'Valletta', 525285, 35.83, 14.58],
  ['Mauritania', 'mr', 'MRT', 'Africa', 'Nouakchott', 4649660, 20.0, -12.0],
  ['Mauritius', 'mu', 'MUS', 'Africa', 'Port Louis', 1265740, -20.28, 57.55],
  ['Mexico', 'mx', 'MEX', 'Americas', 'Mexico City', 128455567, 23.0, -102.0],
  ['Moldova', 'md', 'MDA', 'Europe', 'Chișinău', 2617820, 47.0, 29.0],
  ['Monaco', 'mc', 'MCO', 'Europe', 'Monaco', 39244, 43.73, 7.4],
  ['Mongolia', 'mn', 'MNG', 'Asia', 'Ulaanbaatar', 3278292, 46.0, 105.0],
  ['Montenegro', 'me', 'MNE', 'Europe', 'Podgorica', 621718, 42.5, 19.3],
  ['Morocco', 'ma', 'MAR', 'Africa', 'Rabat', 37840044, 32.0, -5.0],
  ['Mozambique', 'mz', 'MOZ', 'Africa', 'Maputo', 31255435, -18.25, 35.0],
  ['Myanmar', 'mm', 'MMR', 'Asia', 'Naypyidaw', 54409794, 22.0, 98.0],
  ['Namibia', 'na', 'NAM', 'Africa', 'Windhoek', 2540916, -22.0, 17.0],
  ['Nepal', 'np', 'NPL', 'Asia', 'Kathmandu', 29136808, 28.0, 84.0],
  ['Netherlands', 'nl', 'NLD', 'Europe', 'Amsterdam', 17879488, 52.5, 5.75],
  ['New Zealand', 'nz', 'NZL', 'Oceania', 'Wellington', 5223100, -41.0, 174.0],
  ['Nicaragua', 'ni', 'NIC', 'Americas', 'Managua', 6624554, 13.0, -85.0],
  ['Niger', 'ne', 'NER', 'Africa', 'Niamey', 24206636, 16.0, 8.0],
  ['Nigeria', 'ng', 'NGA', 'Africa', 'Abuja', 223804632, 10.0, 8.0],
  ['North Korea', 'kp', 'PRK', 'Asia', 'Pyongyang', 25778815, 40.0, 127.0],
  ['North Macedonia', 'mk', 'MKD', 'Europe', 'Skopje', 2083380, 41.83, 22.0],
  ['Norway', 'no', 'NOR', 'Europe', 'Oslo', 5519594, 62.0, 10.0],
  ['Oman', 'om', 'OMN', 'Asia', 'Muscat', 5106622, 21.0, 57.0],
  ['Pakistan', 'pk', 'PAK', 'Asia', 'Islamabad', 240485658, 30.0, 70.0],
  ['Palestine', 'ps', 'PSE', 'Asia', 'Ramallah', 4803269, 31.9, 35.2],
  ['Panama', 'pa', 'PAN', 'Americas', 'Panama City', 4314768, 9.0, -80.0],
  ['Papua New Guinea', 'pg', 'PNG', 'Oceania', 'Port Moresby', 8947027, -6.0, 147.0],
  ['Paraguay', 'py', 'PRY', 'Americas', 'Asunción', 7132530, -23.0, -58.0],
  ['Peru', 'pe', 'PER', 'Americas', 'Lima', 34352719, -10.0, -76.0],
  ['Philippines', 'ph', 'PHL', 'Asia', 'Manila', 109581085, 13.0, 122.0],
  ['Poland', 'pl', 'POL', 'Europe', 'Warsaw', 36753736, 52.0, 20.0],
  ['Portugal', 'pt', 'PRT', 'Europe', 'Lisbon', 10525347, 39.5, -8.0],
  ['Qatar', 'qa', 'QAT', 'Asia', 'Doha', 2881060, 25.5, 51.25],
  ['Republic of the Congo', 'cg', 'COG', 'Africa', 'Brazzaville', 5518092, -1.0, 15.0],
  ['Romania', 'ro', 'ROU', 'Europe', 'Bucharest', 19286123, 46.0, 25.0],
  ['Russia', 'ru', 'RUS', 'Europe', 'Moscow', 144104080, 60.0, 100.0],
  ['Rwanda', 'rw', 'RWA', 'Africa', 'Kigali', 12952209, -2.0, 30.0],
  ['Saudi Arabia', 'sa', 'SAU', 'Asia', 'Riyadh', 36947025, 25.0, 45.0],
  ['Senegal', 'sn', 'SEN', 'Africa', 'Dakar', 16743930, 14.0, -14.0],
  ['Serbia', 'rs', 'SRB', 'Europe', 'Belgrade', 6908224, 44.0, 21.0],
  ['Sierra Leone', 'sl', 'SLE', 'Africa', 'Freetown', 7976985, 8.5, -11.5],
  ['Singapore', 'sg', 'SGP', 'Asia', 'Singapore', 5685807, 1.36, 103.8],
  ['Slovakia', 'sk', 'SVK', 'Europe', 'Bratislava', 5458827, 48.66, 19.5],
  ['Slovenia', 'si', 'SVN', 'Europe', 'Ljubljana', 2100126, 46.11, 14.81],
  ['Somalia', 'so', 'SOM', 'Africa', 'Mogadishu', 15893219, 10.0, 49.0],
  ['South Africa', 'za', 'ZAF', 'Africa', 'Pretoria', 60414495, -29.0, 24.0],
  ['South Korea', 'kr', 'KOR', 'Asia', 'Seoul', 51712619, 37.0, 127.5],
  ['South Sudan', 'ss', 'SSD', 'Africa', 'Juba', 11193729, 7.0, 30.0],
  ['Spain', 'es', 'ESP', 'Europe', 'Madrid', 48373336, 40.0, -4.0],
  ['Sri Lanka', 'lk', 'LKA', 'Asia', 'Sri Jayawardenepura Kotte', 21919000, 7.0, 81.0],
  ['Sudan', 'sd', 'SDN', 'Africa', 'Khartoum', 43849269, 15.0, 30.0],
  ['Suriname', 'sr', 'SUR', 'Americas', 'Paramaribo', 586634, 4.0, -56.0],
  ['Sweden', 'se', 'SWE', 'Europe', 'Stockholm', 10551707, 62.0, 15.0],
  ['Switzerland', 'ch', 'CHE', 'Europe', 'Bern', 8849852, 47.0, 8.0],
  ['Syria', 'sy', 'SYR', 'Asia', 'Damascus', 17500657, 35.0, 38.0],
  ['Taiwan', 'tw', 'TWN', 'Asia', 'Taipei', 23503349, 23.5, 121.0],
  ['Tajikistan', 'tj', 'TJK', 'Asia', 'Dushanbe', 9537642, 39.0, 71.0],
  ['Tanzania', 'tz', 'TZA', 'Africa', 'Dodoma', 59734213, -6.0, 35.0],
  ['Thailand', 'th', 'THA', 'Asia', 'Bangkok', 71801279, 15.0, 100.0],
  ['Timor-Leste', 'tl', 'TLS', 'Asia', 'Dili', 1318442, -8.83, 125.91],
  ['Togo', 'tg', 'TGO', 'Africa', 'Lomé', 8278737, 8.0, 1.16],
  ['Trinidad and Tobago', 'tt', 'TTO', 'Americas', 'Port of Spain', 1399491, 11.0, -61.0],
  ['Tunisia', 'tn', 'TUN', 'Africa', 'Tunis', 11818618, 34.0, 9.0],
  ['Turkey', 'tr', 'TUR', 'Asia', 'Ankara', 85326000, 39.0, 35.0],
  ['Turkmenistan', 'tm', 'TKM', 'Asia', 'Ashgabat', 6031187, 40.0, 60.0],
  ['Uganda', 'ug', 'UGA', 'Africa', 'Kampala', 45741000, 1.0, 32.0],
  ['Ukraine', 'ua', 'UKR', 'Europe', 'Kyiv', 37000000, 49.0, 32.0],
  ['United Arab Emirates', 'ae', 'ARE', 'Asia', 'Abu Dhabi', 9890400, 24.0, 54.0],
  ['United Kingdom', 'gb', 'GBR', 'Europe', 'London', 68350000, 54.0, -2.0],
  ['United States', 'us', 'USA', 'Americas', 'Washington, D.C.', 334914895, 38.0, -97.0],
  ['Uruguay', 'uy', 'URY', 'Americas', 'Montevideo', 3473727, -33.0, -56.0],
  ['Uzbekistan', 'uz', 'UZB', 'Asia', 'Tashkent', 34232050, 41.0, 64.0],
  ['Venezuela', 've', 'VEN', 'Americas', 'Caracas', 28435943, 8.0, -66.0],
  ['Vietnam', 'vn', 'VNM', 'Asia', 'Hanoi', 98858950, 16.16, 107.83],
  ['Yemen', 'ye', 'YEM', 'Asia', "Sana'a", 29825968, 15.0, 48.0],
  ['Zambia', 'zm', 'ZMB', 'Africa', 'Lusaka', 18383956, -15.0, 30.0],
  ['Zimbabwe', 'zw', 'ZWE', 'Africa', 'Harare', 14862927, -20.0, 30.0]
];

export const EMBEDDED_COUNTRIES: CountryRecord[] = RAW_COUNTRIES.map(
  ([name, cca2, cca3, region, capital, population, lat, lng]) => ({
    name,
    cca2,
    cca3,
    flagUrl: `https://flagcdn.com/${cca2}.svg`,
    region,
    capital,
    population,
    lat,
    lng,
    altNames:
      cca2 === 'mm'
        ? ['Burma', 'Myanmar']
        : cca2 === 'cz'
        ? ['Czech Republic', 'Czechia']
        : cca2 === 'ci'
        ? ["Côte d'Ivoire", 'Ivory Coast']
        : cca2 === 'us'
        ? ['USA', 'United States of America']
        : cca2 === 'gb'
        ? ['UK', 'Great Britain', 'United Kingdom']
        : cca2 === 'cd'
        ? ['DRC', 'Congo-Kinshasa', 'DR Congo']
        : cca2 === 'cg'
        ? ['Congo-Brazzaville', 'Congo']
        : cca2 === 'ae'
        ? ['UAE', 'Emirates']
        : cca2 === 'kr'
        ? ['Republic of Korea', 'Korea']
        : cca2 === 'tl'
        ? ['East Timor', 'Timor-Leste']
        : cca2 === 'sz'
        ? ['Swaziland', 'Eswatini']
        : cca2 === 'cv'
        ? ['Cabo Verde', 'Cape Verde']
        : []
  })
);

let cachedCountries: CountryRecord[] | null = null;

export async function fetchAllCountries(): Promise<CountryRecord[]> {
  if (cachedCountries && cachedCountries.length >= 170) {
    return cachedCountries;
  }

  const byCca2 = new Map<string, CountryRecord>();
  EMBEDDED_COUNTRIES.forEach((c) => byCca2.set(c.cca2.toLowerCase(), { ...c }));

  try {
    const res = await fetch(
      'https://restcountries.com/v3.1/all?fields=name,cca2,cca3,flags,region,capital,population,latlng,altSpellings'
    );
    if (res.ok) {
      const raw = await res.json();
      if (Array.isArray(raw) && raw.length > 50) {
        raw.forEach((item) => {
          if (
            item?.name?.common &&
            item?.cca2 &&
            Array.isArray(item?.latlng) &&
            item.latlng.length === 2
          ) {
            const cca2 = String(item.cca2).toLowerCase();
            const existing = byCca2.get(cca2);
            byCca2.set(cca2, {
              name: item.name.common,
              cca2,
              cca3: String(item.cca3 || existing?.cca3 || '').toUpperCase(),
              flagUrl:
                item.flags?.svg ||
                item.flags?.png ||
                existing?.flagUrl ||
                `https://flagcdn.com/${cca2}.svg`,
              region: item.region || existing?.region || 'World',
              capital:
                Array.isArray(item.capital) && item.capital[0]
                  ? item.capital[0]
                  : existing?.capital || 'N/A',
              population: Number(item.population) || existing?.population || 0,
              lat: Number(item.latlng[0]),
              lng: Number(item.latlng[1]),
              altNames: Array.from(
                new Set([
                  ...(existing?.altNames || []),
                  ...(item.name?.official ? [item.name.official] : []),
                  ...(Array.isArray(item.altSpellings) ? item.altSpellings : [])
                ])
              )
            });
          }
        });
      }
    }
  } catch {
    // Use comprehensive EMBEDDED_COUNTRIES
  }

  cachedCountries = Array.from(byCca2.values()).sort((a, b) => a.name.localeCompare(b.name));
  return cachedCountries;
}

const highResSvgCache = new Map<string, HighResCountrySvg>();

/**
 * Fetches high-resolution cartographic vector SVG silhouettes from the open-source
 * `djaiss/mapsicon` repository (used by Worldle), preserving exact Bezier curves,
 * islands, and coastal geometry.
 * Note: `djaiss/mapsicon` SVG files generated by potrace 1.10 contain a malformed
 * `<g transform="..."fill="#000000">` attribute without a space before `fill=`.
 * We sanitize this before extracting the `<g>` and `<path>` elements so strict XML
 * parsers never reject the vector.
 */
export async function fetchHighResCountrySilhouette(
  country: CountryRecord
): Promise<HighResCountrySvg | null> {
  const code = country.cca2.toLowerCase();
  if (highResSvgCache.has(code)) {
    return highResSvgCache.get(code)!;
  }

  const urls = [
    `https://cdn.jsdelivr.net/gh/djaiss/mapsicon@master/all/${code}/vector.svg`,
    `https://raw.githubusercontent.com/djaiss/mapsicon/master/all/${code}/vector.svg`
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const svgText = await res.text();
        if (svgText.includes('<svg') && svgText.includes('<path')) {
          // Sanitize potrace XML quirk (`"fill=` -> `" fill=`) and strip XML/DOCTYPE/metadata
          const cleanSvg = svgText
            .replace(/<\?xml[\s\S]*?\?>/gi, '')
            .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
            .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<style[\s\S]*?<\/style>/gi, '')
            .replace(/"([a-zA-Z])/g, '" $1');

          const viewBoxMatch = cleanSvg.match(/viewBox="([^"]+)"/i);
          const innerMatch = cleanSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);

          if (innerMatch && innerMatch[1] && innerMatch[1].includes('<path')) {
            const viewBox = viewBoxMatch?.[1] || '0 0 1024 1024';
            // Apply cartographic fill and non-scaling stroke directly to the SVG paths
            const styledInner = innerMatch[1]
              .replace(/fill="#000000"/gi, 'fill="rgba(59, 130, 246, 0.36)"')
              .replace(/stroke="none"/gi, 'stroke="#60a5fa"')
              .replace(
                /<path /gi,
                '<path fill="rgba(59, 130, 246, 0.36)" stroke="#60a5fa" stroke-width="1.75" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" '
              );

            const result: HighResCountrySvg = {
              viewBox,
              innerSvgHtml: styledInner,
              source: 'mapsicon'
            };
            highResSvgCache.set(code, result);
            return result;
          }
        }
      }
    } catch {
      // Try next CDN URL
    }
  }

  return null;
}

export function matchesCountrySearch(country: CountryRecord, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return false;
  if (country.name.toLowerCase().includes(q)) return true;
  if (country.cca2.toLowerCase() === q || country.cca3.toLowerCase() === q) return true;
  if (Array.isArray(country.altNames)) {
    return country.altNames.some((alt) => alt.toLowerCase().includes(q));
  }
  return false;
}

export function calculateGeoFeedback(
  guess: { lat: number; lng: number },
  target: { lat: number; lng: number }
): GeoFeedback {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const dLat = toRad(target.lat - guess.lat);
  const dLng = toRad(target.lng - guess.lng);
  const lat1 = toRad(guess.lat);
  const lat2 = toRad(target.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const bearingDegrees = (toDeg(Math.atan2(y, x)) + 360) % 360;

  const directions = [
    { arrow: '⬆️', code: 'N' },
    { arrow: '↗️', code: 'NE' },
    { arrow: '➡️', code: 'E' },
    { arrow: '↘️', code: 'SE' },
    { arrow: '⬇️', code: 'S' },
    { arrow: '↙️', code: 'SW' },
    { arrow: '⬅️', code: 'W' },
    { arrow: '↖️', code: 'NW' }
  ];

  const idx = Math.round(bearingDegrees / 45) % 8;
  const dir = distanceKm === 0 ? { arrow: '🎯', code: 'EXACT' } : directions[idx];

  const proximityPercent =
    distanceKm === 0
      ? 100
      : Math.max(0, Math.min(99, Math.round((1 - distanceKm / 20000) * 100)));

  return {
    distanceKm,
    bearingDegrees,
    directionArrow: dir.arrow,
    directionCode: dir.code,
    proximityPercent
  };
}
