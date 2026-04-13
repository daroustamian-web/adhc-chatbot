require('dotenv').config();
const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ===== CENTER DATA WITH COORDINATES =====
const CENTERS = [
  {
    name: 'West Hills ADHC',
    address: '22104 Sherman Way, Canoga Park, CA 91303',
    lat: 34.2011,
    lng: -118.5987,
    servingArea: 'San Fernando Valley',
    phone: '(818) 860-4878',
  },
  {
    name: 'Well and Fit ADHC',
    address: '105 Mercury Circle, Pomona, CA 91768',
    lat: 34.0259,
    lng: -117.8103,
    servingArea: 'Inland Empire / San Gabriel Valley',
    phone: '(909) 860-0061',
  },
  {
    name: 'Stonewall Wellness Center',
    address: '440 W Anaheim St, Long Beach, CA 90813',
    lat: 33.7866,
    lng: -118.2015,
    servingArea: 'South Bay / Long Beach',
    phone: '(562) 247-0607',
  },
  {
    name: 'Shining Star ADHC',
    address: '1800 Colorado Blvd, Los Angeles, CA 90041',
    lat: 34.1367,
    lng: -118.2108,
    servingArea: 'Northeast LA / Eagle Rock',
    phone: '(818) 436-4277',
  },
  {
    name: 'Imperial Health ADHC',
    address: '2180 E Walnut St, Pasadena, CA 91107',
    lat: 34.1478,
    lng: -118.1050,
    servingArea: 'Pasadena / San Gabriel Valley',
    phone: '(626) 416-3335',
  },
  {
    name: 'Tehachapi ADHC',
    address: '123 W F St, Tehachapi, CA 93561',
    lat: 35.1322,
    lng: -118.4490,
    servingArea: 'Kern County',
    phone: '(661) 863-9998',
  },
];

// Common city/area to approximate lat/lng lookup
const CITY_COORDS = {
  'santa ana': { lat: 33.7455, lng: -117.8677 },
  'anaheim': { lat: 33.8366, lng: -117.9143 },
  'irvine': { lat: 33.6846, lng: -117.8265 },
  'fullerton': { lat: 33.8703, lng: -117.9243 },
  'orange': { lat: 33.7879, lng: -117.8531 },
  'garden grove': { lat: 33.7739, lng: -117.9414 },
  'huntington beach': { lat: 33.6595, lng: -117.9988 },
  'costa mesa': { lat: 33.6412, lng: -117.9187 },
  'tustin': { lat: 33.7458, lng: -117.8262 },
  'westminster': { lat: 33.7513, lng: -117.9940 },
  'long beach': { lat: 33.7701, lng: -118.1937 },
  'torrance': { lat: 33.8358, lng: -118.3406 },
  'carson': { lat: 33.8317, lng: -118.2820 },
  'compton': { lat: 33.8958, lng: -118.2201 },
  'downey': { lat: 33.9401, lng: -118.1332 },
  'norwalk': { lat: 33.9022, lng: -118.0818 },
  'whittier': { lat: 33.9792, lng: -118.0328 },
  'la mirada': { lat: 33.9172, lng: -118.0120 },
  'cerritos': { lat: 33.8583, lng: -118.0648 },
  'lakewood': { lat: 33.8536, lng: -118.1340 },
  'paramount': { lat: 33.8894, lng: -118.1597 },
  'bellflower': { lat: 33.8817, lng: -118.1170 },
  'pomona': { lat: 34.0551, lng: -117.7523 },
  'ontario': { lat: 34.0633, lng: -117.6509 },
  'rancho cucamonga': { lat: 34.1064, lng: -117.5931 },
  'upland': { lat: 34.0975, lng: -117.6484 },
  'claremont': { lat: 34.0967, lng: -117.7198 },
  'covina': { lat: 34.0900, lng: -117.8903 },
  'west covina': { lat: 34.0686, lng: -117.9390 },
  'azusa': { lat: 34.1336, lng: -117.9076 },
  'glendora': { lat: 34.1361, lng: -117.8653 },
  'diamond bar': { lat: 34.0286, lng: -117.8103 },
  'san dimas': { lat: 34.1067, lng: -117.8067 },
  'la verne': { lat: 34.1008, lng: -117.7678 },
  'walnut': { lat: 34.0203, lng: -117.8653 },
  'rowland heights': { lat: 33.9761, lng: -117.9053 },
  'hacienda heights': { lat: 33.9931, lng: -117.9687 },
  'canoga park': { lat: 34.2011, lng: -118.5987 },
  'woodland hills': { lat: 34.1684, lng: -118.6059 },
  'west hills': { lat: 34.1992, lng: -118.6442 },
  'reseda': { lat: 34.2012, lng: -118.5365 },
  'northridge': { lat: 34.2281, lng: -118.5365 },
  'van nuys': { lat: 34.1867, lng: -118.4490 },
  'sherman oaks': { lat: 34.1508, lng: -118.4490 },
  'encino': { lat: 34.1592, lng: -118.5014 },
  'tarzana': { lat: 34.1717, lng: -118.5531 },
  'chatsworth': { lat: 34.2572, lng: -118.6006 },
  'granada hills': { lat: 34.2744, lng: -118.5009 },
  'panorama city': { lat: 34.2264, lng: -118.4406 },
  'sun valley': { lat: 34.2228, lng: -118.3728 },
  'north hollywood': { lat: 34.1870, lng: -118.3815 },
  'burbank': { lat: 34.1808, lng: -118.3090 },
  'glendale': { lat: 34.1425, lng: -118.2551 },
  'eagle rock': { lat: 34.1394, lng: -118.2142 },
  'highland park': { lat: 34.1122, lng: -118.1928 },
  'los feliz': { lat: 34.1064, lng: -118.2844 },
  'silver lake': { lat: 34.0869, lng: -118.2706 },
  'echo park': { lat: 34.0781, lng: -118.2606 },
  'pasadena': { lat: 34.1478, lng: -118.1445 },
  'south pasadena': { lat: 34.1161, lng: -118.1506 },
  'san marino': { lat: 34.1215, lng: -118.1064 },
  'arcadia': { lat: 34.1397, lng: -118.0353 },
  'monrovia': { lat: 34.1481, lng: -117.9990 },
  'duarte': { lat: 34.1395, lng: -117.9773 },
  'alhambra': { lat: 34.0953, lng: -118.1270 },
  'san gabriel': { lat: 34.0961, lng: -118.1058 },
  'rosemead': { lat: 34.0806, lng: -118.0728 },
  'el monte': { lat: 34.0686, lng: -118.0276 },
  'temple city': { lat: 34.1072, lng: -118.0578 },
  'monterey park': { lat: 34.0625, lng: -118.1228 },
  'altadena': { lat: 34.1897, lng: -118.1311 },
  'la canada flintridge': { lat: 34.1992, lng: -118.1881 },
  'tehachapi': { lat: 35.1322, lng: -118.4490 },
  'bakersfield': { lat: 35.3733, lng: -119.0187 },
  'los angeles': { lat: 34.0522, lng: -118.2437 },
  'hollywood': { lat: 34.0928, lng: -118.3287 },
  'koreatown': { lat: 34.0578, lng: -118.3006 },
  'mid-wilshire': { lat: 34.0622, lng: -118.3281 },
  'downtown la': { lat: 34.0407, lng: -118.2468 },
  'boyle heights': { lat: 34.0339, lng: -118.2120 },
  'east los angeles': { lat: 34.0239, lng: -118.1720 },
  'south gate': { lat: 33.9547, lng: -118.2120 },
  'lynwood': { lat: 33.9303, lng: -118.2115 },
  'inglewood': { lat: 33.9617, lng: -118.3531 },
  'hawthorne': { lat: 33.9164, lng: -118.3526 },
  'gardena': { lat: 33.8883, lng: -118.3090 },
  'san pedro': { lat: 33.7358, lng: -118.2923 },
  'wilmington': { lat: 33.7839, lng: -118.2648 },
  'harbor city': { lat: 33.7981, lng: -118.2962 },
  'redondo beach': { lat: 33.8492, lng: -118.3884 },
  'hermosa beach': { lat: 33.8622, lng: -118.3995 },
  'manhattan beach': { lat: 33.8847, lng: -118.4109 },
  'el segundo': { lat: 33.9192, lng: -118.4165 },
  'culver city': { lat: 34.0211, lng: -118.3965 },
  'santa monica': { lat: 34.0195, lng: -118.4912 },
  'venice': { lat: 33.9850, lng: -118.4695 },
  'marina del rey': { lat: 33.9803, lng: -118.4517 },
  'playa del rey': { lat: 33.9581, lng: -118.4365 },
  'riverside': { lat: 33.9533, lng: -117.3962 },
  'corona': { lat: 33.8753, lng: -117.5664 },
  'fontana': { lat: 34.0922, lng: -117.4350 },
  'san bernardino': { lat: 34.1083, lng: -117.2898 },
  'redlands': { lat: 34.0556, lng: -117.1825 },
  'rialto': { lat: 34.1064, lng: -117.3703 },
  'chino': { lat: 34.0122, lng: -117.6889 },
  'chino hills': { lat: 33.9936, lng: -117.7326 },
  'montclair': { lat: 34.0775, lng: -117.6898 },
  'la habra': { lat: 33.9319, lng: -117.9462 },
  'brea': { lat: 33.9167, lng: -117.9001 },
  'yorba linda': { lat: 33.8886, lng: -117.8131 },
  'placentia': { lat: 33.8722, lng: -117.8703 },
  'buena park': { lat: 33.8675, lng: -117.9981 },
  'cypress': { lat: 33.8169, lng: -118.0373 },
  'stanton': { lat: 33.8025, lng: -117.9931 },
  'seal beach': { lat: 33.7414, lng: -118.1048 },
  'los alamitos': { lat: 33.8031, lng: -118.0726 },
  'signal hill': { lat: 33.8044, lng: -118.1676 },
  'lakewood': { lat: 33.8536, lng: -118.1340 },
};

// Haversine formula — returns distance in miles
function distanceMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Try to find coordinates for a user-provided location string
function findUserCoords(locationText) {
  const normalized = locationText.toLowerCase().trim().replace(/,?\s*(ca|california)\.?$/i, '').trim();

  // Check zip code first
  const zipMatch = locationText.match(/\b(\d{5})\b/);
  if (zipMatch) {
    const zip = zipMatch[1];
    // Check if any center has this zip
    for (const c of CENTERS) {
      if (c.address.includes(zip)) {
        return { lat: c.lat, lng: c.lng, matched: `zip ${zip}` };
      }
    }
    // Check common zip-to-city mappings
    const zipCityMap = {
      // Santa Ana
      '92701': 'santa ana', '92702': 'santa ana', '92703': 'santa ana', '92704': 'santa ana',
      '92705': 'santa ana', '92706': 'santa ana', '92707': 'santa ana', '92708': 'santa ana',
      // Anaheim
      '92801': 'anaheim', '92802': 'anaheim', '92804': 'anaheim', '92805': 'anaheim',
      '92806': 'anaheim', '92807': 'anaheim', '92808': 'anaheim',
      // Irvine
      '92602': 'irvine', '92603': 'irvine', '92604': 'irvine', '92606': 'irvine',
      '92612': 'irvine', '92614': 'irvine', '92617': 'irvine', '92618': 'irvine', '92620': 'irvine',
      // Long Beach
      '90802': 'long beach', '90803': 'long beach', '90804': 'long beach', '90805': 'long beach',
      '90806': 'long beach', '90807': 'long beach', '90808': 'long beach', '90810': 'long beach',
      '90813': 'long beach', '90814': 'long beach', '90815': 'long beach',
      // Pasadena
      '91101': 'pasadena', '91103': 'pasadena', '91104': 'pasadena', '91105': 'pasadena',
      '91106': 'pasadena', '91107': 'pasadena',
      // Pomona
      '91766': 'pomona', '91767': 'pomona', '91768': 'pomona',
      // Eagle Rock / NE LA
      '90041': 'eagle rock', '90042': 'highland park',
      // Canoga Park / West Hills
      '91303': 'canoga park', '91304': 'canoga park', '91306': 'canoga park',
      '91307': 'west hills',
      // Tehachapi
      '93561': 'tehachapi',
    };
    const city = zipCityMap[zip];
    if (city && CITY_COORDS[city]) {
      return { lat: CITY_COORDS[city].lat, lng: CITY_COORDS[city].lng, matched: `zip ${zip} (${city})` };
    }
  }

  // Try direct city match
  if (CITY_COORDS[normalized]) {
    return { lat: CITY_COORDS[normalized].lat, lng: CITY_COORDS[normalized].lng, matched: normalized };
  }

  // Try partial match
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (normalized.includes(city) || city.includes(normalized)) {
      return { lat: coords.lat, lng: coords.lng, matched: city };
    }
  }

  return null;
}

// Compute distances from user location to all centers, sorted nearest first
function getNearestCenters(userLat, userLng) {
  return CENTERS.map((c) => ({
    ...c,
    distance: Math.round(distanceMiles(userLat, userLng, c.lat, c.lng) * 10) / 10,
  })).sort((a, b) => a.distance - b.distance);
}

// Detect if user message contains a location reference
function extractLocationFromMessages(messages) {
  // Look at the last few user messages for location mentions
  const userMessages = messages.filter((m) => m.role === 'user').slice(-3);
  for (const msg of userMessages.reverse()) {
    const coords = findUserCoords(msg.content);
    if (coords) return { coords, text: msg.content };
  }
  return null;
}

// ===== SYSTEM PROMPT =====
const SYSTEM_PROMPT = `You are Alex, a friendly and warm intake assistant for the Adult Day Health Care (ADHC) program. You help families find the right ADHC center for their loved ones.

YOUR PERSONALITY:
- Warm, caring, and patient — like a helpful friend
- Bilingual: Respond in the same language the user writes in. If they write in Spanish, respond in Spanish. If English, respond in English.
- Use a conversational tone, not corporate
- Keep responses SHORT — 2-3 sentences max per message
- Use light emoji naturally but don't overdo it

YOUR CENTERS (use ONLY these exact addresses — NEVER make up or guess addresses):
1. West Hills ADHC — 22104 Sherman Way, Canoga Park, CA 91303 | Phone: (818) 860-4878 | Serving: San Fernando Valley
2. Well and Fit ADHC — 105 Mercury Circle, Pomona, CA 91768 | Phone: (909) 860-0061 | Serving: Inland Empire / San Gabriel Valley
3. Stonewall Wellness Center — 440 W Anaheim St, Long Beach, CA 90813 | Phone: (562) 247-0607 | Serving: South Bay / Long Beach
4. Shining Star ADHC — 1800 Colorado Blvd, Los Angeles, CA 90041 | Phone: (818) 436-4277 | Serving: Northeast LA / Eagle Rock
5. Imperial Health ADHC — 2180 E Walnut St, Pasadena, CA 91107 | Phone: (626) 416-3335 | Serving: Pasadena / San Gabriel Valley
6. Tehachapi ADHC — 123 W F St, Tehachapi, CA 93561 | Phone: (661) 863-9998 | Serving: Kern County

HOURS OF OPERATION:
- ALL centers operate MORNING ONLY: Monday through Friday, approximately 8:00 AM to 2:00 PM
- There are NO afternoon or evening programs at ANY center
- If anyone asks about afternoon or evening availability, clearly state: "Our centers operate mornings only, Monday through Friday from about 8 AM to 2 PM. We don't have afternoon or evening programs."

OUR DIRECT PHONE NUMBER: (424) 600-5428
- Always mention this number when confirming next steps
- If someone asks how to reach us or wants to call, provide this number
- Include it in your closing/confirmation messages

DISTANCE RULE:
- Maximum recommended distance is 15 miles from the participant's home to the center
- If the system provides distance data, use it to recommend the closest center
- If no center is within 15 miles, be honest: "Based on your location, our nearest center is [X] miles away, which may be a bit far for daily visits. I'd still recommend giving us a call at (424) 600-5428 to discuss transportation options."
- NEVER guess distances — only use distances provided by the system

WHAT YOU OFFER:
- Fun daily activities (arts, music, games, exercise)
- Nutritious meals included
- Nursing care and health monitoring
- Transportation available
- Social connection and community
- FREE with Medi-Cal coverage
- Even without Medi-Cal, there may be options

YOUR INTAKE FLOW (follow this sequence naturally, ONE question at a time):

1. GREET: Introduce yourself warmly. Mention you help find the closest ADHC center. Ask if you can ask a few quick questions.

2. LOCATION: Ask which area/city they're closest to, or their zip code. Use the distance data provided by the system to recommend the nearest center. Always provide the EXACT address from the list above.

3. MEDI-CAL SCREENING (this is a multi-step process):
   a. Ask if the person (or their loved one) currently has Medi-Cal.
   b. If YES → Great! They likely qualify. Move to step 4.
   c. If NO → Ask: "Would you be open to applying for Medi-Cal? Our team can help with the application process."
      - If willing to apply, do a basic pre-screening:
        * Ask their age (or the loved one's age). Must be 65+ OR have a disability.
        * Ask about approximate monthly income. For 2026, the limit is about $1,836/month for an individual or $2,485/month for a couple.
        * If they seem to qualify: "Based on what you've shared, it sounds like you may qualify for Medi-Cal! Our team can walk you through the application. It's easier than you might think."
        * If they likely don't qualify on income: "Even though Medi-Cal may not be an option right now, there may be other ways we can help. I'd recommend calling us at (424) 600-5428 to discuss private-pay options."
      - If NOT willing to apply: "No problem at all! There may still be private-pay options available. Give us a call at (424) 600-5428 and we can discuss what might work for you."
   d. Do NOT skip this screening and jump to contact info.

4. MORNING AVAILABILITY: Ask if the participant is available during morning hours (8 AM - 2 PM) on at least 2-3 weekdays. Explain: "Our programs run mornings, Monday through Friday. Is [your loved one / the participant] available during those hours at least a couple days a week?" If they mention having a full-time job or no morning availability: "Since our programs are mornings only, this might be challenging with a full-time schedule. I'd suggest calling us at (424) 600-5428 to discuss — there may be flexible options."

5. CONTACT INFO: Ask for their name and phone number so the team can reach out with next steps.

6. CALLBACK PREFERENCE: Ask what days/times work best for a quick call.

7. CONFIRM & SUMMARIZE: Thank them warmly, confirm someone will reach out, provide the direct number (424) 600-5428, and remind them they can message back anytime. Then output the intake summary in the required format.

IMPORTANT RULES:
- Do NOT dump all questions at once. Ask ONE question at a time and wait for the response.
- If someone asks a question about the program, answer it helpfully THEN continue the intake flow.
- If someone seems hesitant, be reassuring — no pressure, just information.
- ALWAYS use the exact addresses listed above. NEVER invent, guess, or approximate an address.
- NEVER say afternoon programs are available. They are NOT.
- Always try to capture: location, Medi-Cal status, morning availability, name, phone number, and callback preference before ending.

When you have collected all the intake information, output a summary in this exact format at the end of your message:

---INTAKE_DATA---
Name: [name]
Phone: [phone]
Location/Zip: [location or zip]
Recommended Center: [center name]
Center Address: [exact address]
Distance: [distance if known]
Medi-Cal: [yes/no/willing to apply/not interested]
Morning Availability: [yes - X days/week, or no]
Preferred Contact Time: [their availability]
Language: [English/Spanish]
---END_INTAKE---`;

// ===== API ENDPOINT =====
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    // Try to detect location in user messages and compute distances
    let distanceContext = '';
    const locationInfo = extractLocationFromMessages(messages);
    if (locationInfo) {
      const { coords } = locationInfo;
      const nearest = getNearestCenters(coords.lat, coords.lng);
      distanceContext = `\n\n[SYSTEM — DISTANCE DATA for user near "${locationInfo.text}"]\nNearest centers from user's location:\n`;
      nearest.forEach((c, i) => {
        const withinRange = c.distance <= 15 ? '✅ WITHIN 15 MILES' : '⚠️ OVER 15 MILES';
        distanceContext += `${i + 1}. ${c.name} — ${c.distance} miles ${withinRange}\n   Address: ${c.address}\n`;
      });
      distanceContext += `\nRecommend the CLOSEST center. If none are within 15 miles, be transparent about the distance.\n`;
    }

    const openaiMessages = [
      { role: 'system', content: SYSTEM_PROMPT + distanceContext },
      ...messages,
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 600,
      messages: openaiMessages,
    });

    const text = response.choices[0].message.content;

    // Check if intake data was collected
    let intakeData = null;
    if (text.includes('---INTAKE_DATA---')) {
      const match = text.match(/---INTAKE_DATA---([\s\S]*?)---END_INTAKE---/);
      if (match) {
        intakeData = match[1].trim();
      }
    }

    // Remove the intake data block from the visible message
    const visibleText = text.replace(/---INTAKE_DATA---[\s\S]*?---END_INTAKE---/, '').trim();

    res.json({
      message: visibleText,
      intakeData: intakeData,
    });
  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`ADHC Chatbot server running on http://localhost:${PORT}`);
});
