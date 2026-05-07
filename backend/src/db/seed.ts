import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()

interface SeedSource {
  outlet: string
  tier: number
  tierWeight: number
  url: string
  title: string
  minsAgo: number
}

interface SeedIncident {
  title: string
  summary: string
  location: string
  lat: number
  lng: number
  eventType: string
  gdeltCorroborated: boolean
  sources: SeedSource[]
}

const SEED_INCIDENTS: SeedIncident[] = [
  {
    title: 'Russian airstrike targets Kyiv energy infrastructure',
    summary: 'Russian forces launched a mass missile attack targeting power stations and substations across the Kyiv region, causing widespread outages.',
    location: 'Kyiv, Ukraine',
    lat: 50.4501,
    lng: 30.5234,
    eventType: 'airstrike',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/1', title: 'Russia launches mass missile strike on Kyiv', minsAgo: 10 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/1', title: 'Kyiv hit by large-scale Russian missile attack', minsAgo: 12 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/1', title: 'Ukraine capital under renewed Russian bombardment', minsAgo: 15 },
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/1', title: 'Explosions reported across Kyiv as Russia strikes', minsAgo: 18 },
    ],
  },
  {
    title: 'Heavy shelling reported along Zaporizhzhia front',
    summary: 'Ukrainian forces report intense artillery exchanges along the Zaporizhzhia front, with Russian forces attempting to advance on multiple positions.',
    location: 'Zaporizhzhia Oblast, Ukraine',
    lat: 47.8388,
    lng: 35.1396,
    eventType: 'ground',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/2', title: 'Fierce fighting in Zaporizhzhia as Russia pushes advance', minsAgo: 25 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/2', title: 'Ukraine-Russia frontline sees intense activity near Zaporizhzhia', minsAgo: 30 },
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/2', title: 'Shelling intensifies in southern Ukraine', minsAgo: 35 },
    ],
  },
  {
    title: 'IDF airstrikes on northern Gaza following rocket fire',
    summary: 'Israeli forces conducted precision airstrikes targeting militant infrastructure in northern Gaza following a barrage of rockets toward Israeli communities.',
    location: 'Gaza City, Gaza',
    lat: 31.5017,
    lng: 34.4668,
    eventType: 'airstrike',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/3', title: 'Israel strikes Gaza after rocket fire from north', minsAgo: 5 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/3', title: 'IDF conducts airstrikes in northern Gaza Strip', minsAgo: 7 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/3', title: 'Airstrikes hit Gaza as fighting resumes', minsAgo: 9 },
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/3', title: 'Gaza bombardment continues overnight', minsAgo: 11 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/3', title: 'Israel intensifies Gaza operations', minsAgo: 14 },
    ],
  },
  {
    title: 'Houthi missile fired at Red Sea commercial vessel',
    summary: 'Houthi forces in Yemen launched an anti-ship missile at a commercial tanker transiting the southern Red Sea, forcing rerouting of maritime traffic.',
    location: 'Red Sea, Yemen',
    lat: 15.5527,
    lng: 42.6768,
    eventType: 'missile',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/4', title: 'Houthis fire missile at tanker in Red Sea', minsAgo: 45 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/4', title: 'Yemen Houthis attack shipping in Red Sea corridor', minsAgo: 50 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/4', title: 'Red Sea attack: Houthis strike commercial ship', minsAgo: 55 },
    ],
  },
  {
    title: 'US Navy destroys Houthi drone over Gulf of Aden',
    summary: 'A US Navy destroyer intercepted and destroyed multiple Houthi attack drones over the Gulf of Aden, protecting merchant shipping in the region.',
    location: 'Gulf of Aden',
    lat: 12.5,
    lng: 48.0,
    eventType: 'naval',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/5', title: 'US warship shoots down Houthi drones over Gulf of Aden', minsAgo: 120 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/5', title: 'American destroyer intercepts drone attack in Gulf', minsAgo: 130 },
    ],
  },
  {
    title: 'Myanmar junta airstrike hits civilian market',
    summary: 'Myanmar military aircraft conducted an airstrike on a civilian market in Sagaing Region, with reports of significant casualties among civilians.',
    location: 'Sagaing Region, Myanmar',
    lat: 21.8787,
    lng: 95.9916,
    eventType: 'airstrike',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/6', title: 'Myanmar airstrike kills civilians in Sagaing market', minsAgo: 180 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/6', title: 'Myanmar military bombs civilian area in Sagaing', minsAgo: 195 },
    ],
  },
  {
    title: 'Al-Shabaab rocket attack on Mogadishu airport',
    summary: 'Al-Shabaab militants fired rockets toward Aden Adde International Airport in Mogadishu, disrupting flight operations and injuring security personnel.',
    location: 'Mogadishu, Somalia',
    lat: 2.0469,
    lng: 45.3182,
    eventType: 'explosion',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/7', title: 'Al-Shabaab attacks Mogadishu airport with rockets', minsAgo: 90 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/7', title: 'Somalia: Rockets strike near Mogadishu international airport', minsAgo: 95 },
    ],
  },
  {
    title: 'Sudan RSF forces shell residential neighborhoods in Khartoum',
    summary: 'Rapid Support Forces artillery continued to bombard civilian neighborhoods in Omdurman, with aid agencies reporting a humanitarian crisis.',
    location: 'Khartoum, Sudan',
    lat: 15.5007,
    lng: 32.5599,
    eventType: 'ground',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/8', title: 'RSF pounds Khartoum suburbs as Sudan war grinds on', minsAgo: 60 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/8', title: 'Sudan: RSF shelling intensifies in Khartoum', minsAgo: 70 },
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/8', title: 'Khartoum residents flee as fighting worsens', minsAgo: 75 },
    ],
  },
  {
    title: 'Kharkiv under renewed Russian drone barrage',
    summary: 'Russian forces launched Shahed drone attacks against Kharkiv overnight, targeting industrial facilities and residential buildings.',
    location: 'Kharkiv, Ukraine',
    lat: 49.9935,
    lng: 36.2304,
    eventType: 'airstrike',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/9', title: 'Russian drones attack Kharkiv overnight', minsAgo: 20 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/9', title: 'Kharkiv hit by drone barrage from Russia', minsAgo: 22 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/9', title: 'Ukraine city of Kharkiv under drone attack', minsAgo: 25 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/9', title: 'Kharkiv: massive drone attack reported', minsAgo: 28 },
    ],
  },
  {
    title: 'Israeli tank incursion reported in West Bank near Jenin',
    summary: 'Israeli Defense Forces conducted a ground operation in the Jenin refugee camp, with exchanges of fire reported between troops and armed groups.',
    location: 'Jenin, West Bank',
    lat: 32.4614,
    lng: 35.3021,
    eventType: 'ground',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/10', title: 'IDF conducts raid in Jenin refugee camp', minsAgo: 40 },
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/10', title: 'Israel launches military operation in Jenin camp', minsAgo: 42 },
    ],
  },
  {
    title: 'Mali Wagner-backed forces clash with JNIM near Timbuktu',
    summary: 'Clashes erupted between Wagner-backed Malian forces and JNIM jihadists in the Timbuktu region, with both sides reporting casualties.',
    location: 'Timbuktu Region, Mali',
    lat: 16.7666,
    lng: -3.0026,
    eventType: 'ground',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/11', title: 'Mali: Armed groups clash near Timbuktu', minsAgo: 360 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/11', title: 'Violence escalates in Mali Sahel region', minsAgo: 380 },
    ],
  },
  {
    title: 'Burkina Faso military clashes with militants in Sahel corridor',
    summary: 'Burkina Faso armed forces reported engagements with JNIM-affiliated fighters in the northern Sahel corridor near the Mali border.',
    location: 'Northern Burkina Faso',
    lat: 14.4974,
    lng: -0.3903,
    eventType: 'ground',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/12', title: 'Burkina Faso security forces clash with jihadists', minsAgo: 420 },
    ],
  },
  {
    title: 'Drone strike reported near Mariupol occupied port',
    summary: 'Ukrainian forces reportedly struck Russian naval assets near the occupied port of Mariupol using sea drones, damaging supply infrastructure.',
    location: 'Mariupol, Ukraine',
    lat: 47.0978,
    lng: 37.5486,
    eventType: 'naval',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/13', title: 'Ukraine sea drones hit Russian assets near Mariupol', minsAgo: 240 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/13', title: 'Ukrainian naval drones strike in Azov Sea', minsAgo: 245 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/13', title: 'Mariupol port area targeted by Ukraine drones', minsAgo: 250 },
    ],
  },
  {
    title: 'Ceasefire agreed in southern Gaza amid mediation talks',
    summary: 'Qatari and Egyptian mediators announced a temporary ceasefire arrangement in southern Gaza following intensive negotiations, though violations were quickly reported.',
    location: 'Rafah, Gaza',
    lat: 31.2951,
    lng: 34.2506,
    eventType: 'ceasefire',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/14', title: 'Ceasefire holds in southern Gaza after talks', minsAgo: 300 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/14', title: 'Gaza ceasefire announced by Qatar mediators', minsAgo: 310 },
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/14', title: 'Fragile Gaza ceasefire enters force', minsAgo: 315 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/14', title: 'Southern Gaza: ceasefire agreed but fragile', minsAgo: 320 },
    ],
  },
  {
    title: 'Explosion reported near Odesa port — sabotage suspected',
    summary: 'A large explosion was reported in the vicinity of the Odesa port district. Ukrainian authorities are investigating possible underwater mine or sabotage.',
    location: 'Odesa, Ukraine',
    lat: 46.4825,
    lng: 30.7233,
    eventType: 'explosion',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/15', title: 'Explosion rocks Odesa port district', minsAgo: 15 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/15', title: 'Large blast reported in Odesa, cause unknown', minsAgo: 18 },
    ],
  },
  {
    title: 'Myanmar military jet downed by resistance forces',
    summary: 'People\'s Defense Force factions claimed to have shot down a Myanmar Air Force jet over Kayah State using MANPADS supplied via resistance networks.',
    location: 'Kayah State, Myanmar',
    lat: 19.7520,
    lng: 97.3376,
    eventType: 'ground',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/16', title: 'Myanmar resistance claims jet shot down in Kayah State', minsAgo: 480 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/16', title: 'Myanmar military aircraft reportedly destroyed by rebels', minsAgo: 490 },
    ],
  },
  {
    title: 'Kherson oblast shelled: critical infrastructure hit',
    summary: 'Russian artillery targeted water treatment and electricity facilities in the Kherson region, leaving thousands without utilities.',
    location: 'Kherson Oblast, Ukraine',
    lat: 46.6354,
    lng: 32.6169,
    eventType: 'ground',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/17', title: 'Russian shelling knocks out utilities in Kherson', minsAgo: 150 },
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/17', title: 'Kherson infrastructure struck by Russian artillery', minsAgo: 155 },
      { outlet: 'BBC World', tier: 2, tierWeight: 7, url: 'https://bbc.co.uk/17', title: 'Kherson region loses power after Russian shelling', minsAgo: 160 },
    ],
  },
  {
    title: 'Houthi naval mine found by Saudi-led coalition in strait',
    summary: 'A coalition naval vessel detected and detonated a Houthi-laid naval mine in shipping lanes near the Bab-el-Mandeb strait.',
    location: 'Bab-el-Mandeb Strait',
    lat: 12.5833,
    lng: 43.4167,
    eventType: 'naval',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/18', title: 'Coalition finds and destroys Houthi sea mine in strait', minsAgo: 600 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/18', title: 'Naval mine cleared from Bab-el-Mandeb shipping lane', minsAgo: 610 },
    ],
  },
  {
    title: 'Niger coup government clashes with ECOWAS-backed forces',
    summary: 'Forces loyal to Niger\'s junta engaged in skirmishes with armed groups near the Nigerian border following ECOWAS pressure campaign.',
    location: 'Niamey Region, Niger',
    lat: 13.5137,
    lng: 2.1098,
    eventType: 'ground',
    gdeltCorroborated: false,
    sources: [
      { outlet: 'Al Jazeera', tier: 2, tierWeight: 7, url: 'https://aljazeera.com/19', title: 'Niger junta forces in skirmish near Nigerian border', minsAgo: 720 },
    ],
  },
  {
    title: 'Bakhmut sector: Ukraine artillery disrupts Russian supply convoy',
    summary: 'Ukrainian forces used precision artillery strikes to destroy a Russian military supply convoy attempting to resupply frontline positions east of Bakhmut.',
    location: 'Bakhmut Sector, Ukraine',
    lat: 48.5954,
    lng: 37.9990,
    eventType: 'explosion',
    gdeltCorroborated: true,
    sources: [
      { outlet: 'Reuters', tier: 1, tierWeight: 10, url: 'https://reuters.com/20', title: 'Ukraine strikes Russian supply column near Bakhmut', minsAgo: 200 },
      { outlet: 'AP News', tier: 1, tierWeight: 10, url: 'https://apnews.com/20', title: 'Ukrainian artillery destroys Russian convoy east of Bakhmut', minsAgo: 205 },
      { outlet: 'The Guardian', tier: 2, tierWeight: 7, url: 'https://guardian.com/20', title: 'Bakhmut front: Ukraine claims convoy strike', minsAgo: 210 },
    ],
  },
]

function calculateConfidence(sources: SeedSource[], gdeltCorroborated: boolean): number {
  let score = 0
  const uniqueOutlets = new Set(sources.map(s => s.outlet)).size
  score += Math.min(uniqueOutlets * 8, 40)
  const tierPoints = sources.reduce((acc, s) => acc + s.tierWeight, 0)
  score += Math.min(tierPoints, 30)
  const thirtyMinAgo = Date.now() - 30 * 60 * 1000
  const recentCount = sources.filter(s => {
    const publishedAt = new Date(Date.now() - s.minsAgo * 60 * 1000)
    return publishedAt.getTime() > thirtyMinAgo
  }).length
  score += Math.min(recentCount * 5, 20)
  if (gdeltCorroborated) score += 10
  return Math.min(Math.round(score), 100)
}

async function main() {
  console.log('🌍 Seeding WARMACHINE database with 20 mock incidents...')

  await prisma.source.deleteMany()
  await prisma.incident.deleteMany()

  for (const seedData of SEED_INCIDENTS) {
    const confidenceScore = calculateConfidence(seedData.sources, seedData.gdeltCorroborated)
    const tier1Sources = seedData.sources.filter(s => s.tier === 1)
    const isBreaking = confidenceScore > 85 && tier1Sources.length >= 3

    const incident = await prisma.incident.create({
      data: {
        id: uuidv4(),
        title: seedData.title,
        summary: seedData.summary,
        location: seedData.location,
        lat: seedData.lat,
        lng: seedData.lng,
        eventType: seedData.eventType,
        confidenceScore,
        reportCount: seedData.sources.length,
        gdeltCorroborated: seedData.gdeltCorroborated,
        isBreaking,
        firstReportedAt: new Date(Date.now() - seedData.sources[0].minsAgo * 60 * 1000),
        sources: {
          create: seedData.sources.map(s => ({
            id: uuidv4(),
            outlet: s.outlet,
            tier: s.tier,
            tierWeight: s.tierWeight,
            url: s.url,
            title: s.title,
            publishedAt: new Date(Date.now() - s.minsAgo * 60 * 1000),
          })),
        },
      },
    })

    console.log(`  ✓ ${incident.location} — ${incident.eventType} — confidence: ${confidenceScore}`)
  }

  console.log('\n✅ Seed complete — 20 incidents loaded across 7 conflict zones')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
