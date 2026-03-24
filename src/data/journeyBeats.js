export const BEATS = [
  // --- PHASE 1: LAUNCH ---
  { id: 1, vh: 100, side: 'left', eyebrow: 'T−00:00:10', headline: 'All systems nominal.', body: 'Raptor engines spin up. 33 engines producing 7,590 tonnes of thrust — more than any rocket in history. The ground shakes 8 km away.', pills: ['33 Raptors', '7,590t Thrust', 'T−10s'] },
  { id: 2, vh: 175, side: 'right', eyebrow: 'IGNITION SEQUENCE', headline: 'Full thrust.', body: 'Sea-level Raptors ignite in a staggered sequence to prevent shockwave damage. Exhaust temperatures exceed 3,500°C — hotter than the surface of the sun.', pills: ['3,500°C', 'Mach 0', '0km'] },
  { id: 3, vh: 260, side: 'left', eyebrow: 'ALTITUDE 13km', headline: 'Maximum dynamic pressure.', body: 'The ship is travelling at 1,600 km/h through the thickest part of the atmosphere. Aerodynamic stress peaks. Throttle down to 70%.', pills: ['1,600 km/h', '13 km', 'Max-Q'] },
  { id: 4, vh: 350, side: 'right', eyebrow: 'MAIN ENGINE CUTOFF', headline: 'Booster sep.', body: 'Super Heavy booster separates at 70km. Hot-staging ignites the ship\'s own Raptors before separation completes — a violent, deliberate overlap.', pills: ['70 km', 'Mach 4.5', 'Stage sep'] },
  { id: 5, vh: 450, side: 'left', eyebrow: 'VACUUM RAPTORS ONLINE', headline: 'Starship alone.', body: 'Six vacuum-optimised Raptors with bell nozzles two metres wide ignite in the silence of near-space. Efficiency climbs to Isp 380s.', pills: ['6 Vac Raptors', 'Isp 380s', '120 km'] },
  { id: 6, vh: 540, side: 'right', eyebrow: 'LOW EARTH ORBIT', headline: '28,000 km/h.', body: 'Orbital velocity reached. Engines cut. Silence. For the first time since launch, there is no vibration — only the low hum of life support and the curvature of Earth below.', pills: ['28,000 km/h', '200 km LEO', 'Day 1'] },
  
  // --- PHASE 2: CRUISE ---
  { id: 7, vh: 600, side: 'center', eyebrow: '', headline: '226,000,000 km to go', body: 'Earth is already behind you.', pills: [], variant: 'fullwidth', persist: 100 },
  { id: 8, vh: 720, side: 'left', eyebrow: 'DAY 12', headline: 'The ship is alive.', body: 'Sixty-four days of consumables. Water recycled at 98% efficiency. Carbon dioxide scrubbed. Body clocks drift without a sunrise to anchor them.', pills: ['Day 12', 'CO₂ 0.04%', '98% H₂O recycled'] },
  { id: 9, vh: 820, side: 'right', eyebrow: 'SIGNAL DELAY — 4 MIN', headline: 'Earth is a blue pixel.', body: 'Communication lag now exceeds 4 minutes each way. A conversation takes 8 minutes minimum. Mission control cannot save you in real time.', pills: ['4 min delay', '~72M km', 'Day 27'] },
  { id: 10, vh: 920, side: 'left', eyebrow: '⚠ RADIATION ALERT', headline: 'Storm incoming.', body: 'A coronal mass ejection detected. Crew retreats to the central storm shelter — a water-jacketed cylinder inside the cargo bay. 14 hours inside.', pills: ['X-class flare', '72hr warning', 'Shelter protocol'], variant: 'alert' },
  { id: 11, vh: 1020, side: 'right', eyebrow: 'DAY 60 — HALFWAY', headline: 'No going back.', body: 'At this point, the delta-v cost to return to Earth exceeds the cost to continue to Mars. The mission is committed. This is the point of no return.', pills: ['113M km', 'Day 60', 'Abort impossible'] },
  { id: 12, vh: 1120, side: 'left', eyebrow: 'APPROACHING MARS', headline: 'Red, at last.', body: 'Mars is now visible to the naked eye as a bright rust-coloured disc. The crew gathers at the observation windows. No one speaks.', pills: ['Day 89', 'Mars visible', '37M km'] },
  { id: 13, vh: 1200, side: 'right', eyebrow: 'MARS ORBITAL INSERTION', headline: 'Brake. Hard.', body: 'A 14-minute retro burn bleeds off 1.5 km/s of velocity. Miss the window by 2% and you skip off the atmosphere into deep space — never to return. Engines fire at maximum thrust.', pills: ['1.5 km/s Δv', '14 min burn', 'Day 93'] },
  { id: 14, vh: 1310, side: 'left', eyebrow: 'AREOSTATIONARY ORBIT', headline: 'Circling Mars.', body: 'Three orbits to verify navigation, survey the landing site through LIDAR, and confirm the weather window. A global dust storm last month has settled. The plains of Isidis Planitia are clear.', pills: ['372 km orbit', 'LIDAR survey', 'Clear weather'] },
  { id: 15, vh: 1380, side: 'center', eyebrow: '', headline: 'GO FOR ENTRY', body: 'Flight director confirms landing commit. No abort options below 40km.', pills: [], variant: 'fullwidth' },
  
  // --- PHASE 3: DESCENT ---
  { id: 16, vh: 1400, side: 'right', eyebrow: 'ENTRY INTERFACE — 125km', headline: 'The heat shield glows.', body: 'Entry velocity: 5.5 km/s. A plasma sheath wraps the ship — communications black out for 9 minutes. Mission control watches a flatline and waits.', pills: ['5.5 km/s', '1,600°C heatshield', 'Blackout 9min'], variant: 'alert' },
  { id: 17, vh: 1500, side: 'left', eyebrow: 'ALTITUDE 60km', headline: 'Belly-first.', body: 'The ship pitches to maximise drag — \'belly flopping\' through the thin Martian air. Mars\' atmosphere is 1% of Earth\'s. Aerobraking alone cannot stop the ship. Engines must fire.', pills: ['60 km', 'Mach 18', '1% atmosphere'] },
  { id: 18, vh: 1590, side: 'right', eyebrow: 'ENGINES HOT', headline: 'Fire in the thin air.', body: 'At 40km, all six sea-level Raptors ignite for the supersonic retro-propulsion burn. Deceleration: 4G. The crew is pinned to their seats. Blood pools in legs.', pills: ['40 km', '−4G decel', '6 Raptors'] },
  { id: 19, vh: 1680, side: 'left', eyebrow: 'ALTITUDE 500m', headline: 'Legs out.', body: 'Four carbon-composite landing legs swing out from the hull. LIDAR pings the ground 20 times per second, feeding corrections to the flight computer faster than any human could react.', pills: ['500 m', 'LIDAR 20Hz', 'Legs deployed'] },
  { id: 20, vh: 1780, side: 'right', eyebrow: '50 METRES', headline: 'Dust everywhere.', body: 'Engine exhaust at 50m kicks up a wall of Martian regolith. The crew sees nothing but orange. The ship descends blind, guided only by inertial navigation and LIDAR.', pills: ['50 m', 'Descent: 2 m/s', 'Visual blackout'] },
  { id: 21, vh: 1880, side: 'center', eyebrow: '', headline: 'TOUCHDOWN', body: 'Mission Elapsed Time: 94 days, 6 hours, 17 minutes.\nIsidis Planitia — Mars. First crewed landing.', pills: [], variant: 'fullwidth_line' },
  
  // --- PHASE 4: SURFACE ---
  { id: 22, vh: 2000, side: 'left', eyebrow: 'POST-LANDING CHECK', headline: 'Ship integrity confirmed.', body: '20-minute post-landing checklist. All 14 structural sensors green. Hull pressure stable. Ramp deployment authorised. Gravity: 0.38G — every crew member weighs 38% of what they did on Earth.', pills: ['0.38G', 'All sensors ✓', 'Ramp clear'] },
  { id: 23, vh: 2100, side: 'right', eyebrow: 'MISSION COMMANDER', headline: '', body: 'Humanity is no longer a single-planet species.\n— Commander Yara Osei, First words on Mars', pills: [], variant: 'quote' },
  { id: 24, vh: 2220, side: 'left', eyebrow: 'EVA-1', headline: 'Boot prints in red dust.', body: 'Outside temperature: −63°C. Atmospheric pressure: 0.6% of Earth\'s. The EVA suit provides everything — pressure, warmth, oxygen, comms. A human stands on another world.', pills: ['−63°C', '0.6% pressure', 'EVA suit: 6hr'] },
  { id: 25, vh: 2340, side: 'right', eyebrow: 'ISIDIS PLANITIA', headline: 'Flat. Silent. Immense.', body: 'A 1,000km impact basin, older than any ocean on Earth. The horizon is 3km away — closer than on Earth, because Mars is smaller. Every rock is a scientific artefact.', pills: ['1,000km basin', 'Horizon 3km', '3.9Gyr old'] },
  { id: 26, vh: 2450, side: 'left', eyebrow: 'SCIENCE OPS — DAY 3', headline: 'The search begins.', body: 'Core samples drilled to 2 metres. The target: perchlorate-free subsurface deposits where ancient microbial life might have sheltered from ultraviolet radiation.', pills: ['2m core depth', 'UV shielded', 'Biosignature hunt'] },
  { id: 27, vh: 2570, side: 'right', eyebrow: 'SIGNAL DELAY — 20 MIN', headline: 'Earth is 20 minutes away.', body: 'A message sent home takes 20 minutes to arrive. The reply takes 20 more. You cannot have a conversation. You can only send a letter, and wait. Isolation is absolute.', pills: ['20 min delay', '226M km', 'Signal: weak'] },
  { id: 28, vh: 2670, side: 'left', eyebrow: 'NIGHT — SOL 8', headline: 'A pale blue dot.', body: 'In the Martian night sky, Earth is a blue-white star — brighter than any other, but small enough to cover with a fingertip. Everyone does it, eventually.', pills: ['Sol 8', 'Earth mag −2.5', 'Night temp −90°C'] },
  { id: 29, vh: 2750, side: 'center', eyebrow: 'MISSION COMPLETE', headline: 'The journey has only begun.', body: 'Surface operations are planned for 18 months. A second ship arrives in 26 months. Mars is no longer a destination. It is a home.', pills: ['Sol 12', 'Colony Alpha', '226M km'] },
  { id: 30, vh: 2900, side: 'center', eyebrow: 'EPILOGUE', headline: 'Mission Accomplished', body: 'Humanity has reached the Red Planet. From the first spark of invention to the dust of Isidis Planitia, our story is now written in the stars. The next chapter belongs to you.', pills: [], variant: 'cta' }
];

export const TOTAL_VH = Math.max(...BEATS.map(b => b.vh)) + 200;

export const SCROLL_HEIGHT_VH = Math.max(...BEATS.map(b => b.vh)) + 300;

export const PHASE_PROGRESS = {
  launch:  { start: 0,                         end: 600  / TOTAL_VH },
  cruise:  { start: 600  / TOTAL_VH,           end: 1400 / TOTAL_VH },
  descent: { start: 1400 / TOTAL_VH,           end: 2000 / TOTAL_VH },
  surface: { start: 2000 / TOTAL_VH,           end: 1.0             },
};

export const VH_MULTIPLIER = 
  typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches 
  ? 0.5 : 1.0;
