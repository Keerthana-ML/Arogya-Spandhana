import type {
  ArogyaPersistedState,
  FirstAidGuide,
  HospitalFacility,
} from '../types/health';

export const DEMO_DEFAULT_STATE: ArogyaPersistedState = {
  profile: {
    fullName: 'Ananya Rao',
    age: '34',
    dateOfBirth: '1992-05-14',
    gender: 'Female',
    bloodGroup: 'O+',
    heightCm: '164',
    currentWeightKg: '61.5',
    allergies: ['Penicillin', 'Peanuts'],
    medications: ['Metformin 500 mg (Evening)', 'Vitamin D3 (Weekly)'],
    conditions: ['Type 2 Diabetes (Managed)', 'Mild Seasonal Asthma'],
    emergencyNotes:
      'Carries inhaler in handbag. Prefers clear communication in English or Kannada.',
    updatedAt: '2026-11-26T09:30:00.000Z',
    isDemo: true,
  },
  readings: [
    {
      id: 'demo-r-1',
      recordedAt: '2026-11-27T07:45:00.000Z',
      systolic: 118,
      diastolic: 76,
      bloodSugar: 108,
      bloodSugarUnit: 'mg/dL',
      sugarContext: 'Fasting',
      weightKg: 61.5,
      note: 'Morning reading before breakfast (Demo)',
      isDemo: true,
    },
    {
      id: 'demo-r-2',
      recordedAt: '2026-11-24T19:15:00.000Z',
      systolic: 122,
      diastolic: 78,
      bloodSugar: 136,
      bloodSugarUnit: 'mg/dL',
      sugarContext: 'Post-Meal',
      weightKg: 61.8,
      note: '2 hours after dinner (Demo)',
      isDemo: true,
    },
    {
      id: 'demo-r-3',
      recordedAt: '2026-11-20T08:00:00.000Z',
      systolic: 120,
      diastolic: 80,
      bloodSugar: 112,
      bloodSugarUnit: 'mg/dL',
      sugarContext: 'Fasting',
      weightKg: 62.0,
      note: 'Routine weekly check (Demo)',
      isDemo: true,
    },
  ],
  contacts: [
    {
      id: 'demo-c-1',
      name: 'Vikram Rao',
      relationship: 'Spouse',
      phone: '+91 90000 00001',
      isPrimary: true,
      isDemo: true,
    },
    {
      id: 'demo-c-2',
      name: 'Dr. Meera Nair (Family Physician)',
      relationship: 'Doctor',
      phone: '+91 90000 00002',
      isPrimary: false,
      isDemo: true,
    },
    {
      id: 'demo-c-3',
      name: 'Kavitha Sharma',
      relationship: 'Sister',
      phone: '+91 90000 00003',
      isPrimary: false,
      isDemo: true,
    },
  ],
  emergencyHistory: [],
  settings: {
    useOpenStreetMapLive: true,
    includeMedicalSummaryInSOS: true,
  },
};

export const DEMO_HOSPITALS: HospitalFacility[] = [
  {
    id: 'demo-hosp-1',
    name: 'Spandhana Community General Hospital (Demo)',
    type: 'Hospital',
    address: '12th Main Road, Indiranagar, Bengaluru 560038',
    area: 'Indiranagar',
    city: 'Bengaluru',
    phone: '+91 80 0000 0101',
    timings: 'Open 24 Hours (Emergency & OPD 8:00 AM – 8:00 PM)',
    specialties: ['Emergency Medicine', 'General Medicine', 'Cardiology', 'Orthopaedics'],
    facilities: ['24/7 Casualty', 'Pharmacy', 'Diagnostic Lab', 'Wheelchair Access'],
    latitude: 12.9784,
    longitude: 77.6408,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
  {
    id: 'demo-hosp-2',
    name: 'Arogya Primary Health Centre (Demo)',
    type: 'Primary Health Centre',
    address: '4th Cross, Jayanagar 3rd Block, Bengaluru 560011',
    area: 'Jayanagar',
    city: 'Bengaluru',
    phone: '+91 80 0000 0102',
    timings: 'Mon–Sat: 8:30 AM – 4:30 PM',
    specialties: ['General Practice', 'Maternal & Child Care', 'Immunization'],
    facilities: ['Outpatient Clinic', 'Basic Lab', 'First-Aid Dressing'],
    latitude: 12.9308,
    longitude: 77.5838,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
  {
    id: 'demo-hosp-3',
    name: 'Nagarjuna Multispecialty Care (Demo)',
    type: 'Hospital',
    address: 'MG Road, Shivajinagar, Bengaluru 560001',
    area: 'MG Road',
    city: 'Bengaluru',
    phone: '+91 80 0000 0103',
    timings: 'Open 24 Hours',
    specialties: ['Trauma Care', 'Neurology', 'Pulmonology', 'Pediatrics'],
    facilities: ['Emergency Room', 'CT / X-Ray', 'Blood Storage', 'ICU'],
    latitude: 12.9756,
    longitude: 77.6066,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
  {
    id: 'demo-hosp-4',
    name: 'Kaveri Family Clinic & Diagnostics (Demo)',
    type: 'Clinic',
    address: '80 Feet Road, Koramangala 4th Block, Bengaluru 560034',
    area: 'Koramangala',
    city: 'Bengaluru',
    timings: 'Mon–Sun: 9:00 AM – 9:00 PM',
    specialties: ['Family Medicine', 'Diabetology', 'General Consultation'],
    facilities: ['ECG', 'Blood Glucose Testing', 'Pharmacy'],
    latitude: 12.9352,
    longitude: 77.6245,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
  {
    id: 'demo-hosp-5',
    name: 'Sahyadri Urgent Care & Clinic (Demo)',
    type: 'Clinic',
    address: 'Sampige Road, Malleswaram, Bengaluru 560003',
    area: 'Malleswaram',
    city: 'Bengaluru',
    timings: 'Mon–Sat: 8:00 AM – 10:00 PM',
    specialties: ['Urgent Care', 'Minor Trauma', 'General Medicine'],
    facilities: ['Nebulization', 'Wound Dressing', 'Diagnostic Sample Collection'],
    latitude: 13.0031,
    longitude: 77.5643,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
  {
    id: 'demo-hosp-6',
    name: 'Whitefield Community Medical Centre (Demo)',
    type: 'Hospital',
    address: 'ITPL Main Road, Whitefield, Bengaluru 560066',
    area: 'Whitefield',
    city: 'Bengaluru',
    timings: 'Open 24 Hours',
    specialties: ['Emergency Care', 'Internal Medicine', 'Obstetrics', 'General Surgery'],
    facilities: ['24/7 Casualty', 'Pharmacy', 'Radiology', 'Pathology Lab'],
    latitude: 12.985,
    longitude: 77.7363,
    source: 'demo',
    sourceNote: 'Demonstration dataset record. Verify details locally before relying on it.',
  },
];

export const FIRST_AID_GUIDES: FirstAidGuide[] = [
  {
    id: 'burns',
    title: 'Burns (Thermal or Scald)',
    category: 'Trauma',
    urgency: 'Seek Urgent Medical Care',
    keywords: ['burn', 'scald', 'fire', 'hot water', 'steam', 'blister', 'chemical'],
    summary:
      'Cool the burn quickly with clean running water and protect the skin cleanly.',
    seriousSigns: [
      'Deep, white, leathery, or charred skin, or burns larger than the person’s palm.',
      'Burns on the face, airway, hands, feet, groin, or over major joints.',
      'Electrical, chemical, or smoke-inhalation injuries.',
    ],
    whenToCall112: [
      'Call 112 immediately for large, deep, chemical, electrical, or facial/airway burns.',
      'Call 112 if the person has difficulty breathing after smoke exposure or shows signs of shock.',
    ],
    steps: [
      'Move the person safely away from the heat source without putting yourself in danger.',
      'Cool the burn under cool or lukewarm running water for 20 minutes as soon as possible.',
      'Gently remove jewelry, watches, or loose clothing near the area—only if not stuck to the skin.',
      'Cover the burn loosely using clean cling film laid lengthwise or a sterile non-fluffy dressing.',
      'Keep the rest of the person warm to avoid hypothermia during cooling.',
    ],
    doNotDo: [
      'Do not apply ice, iced water, toothpaste, butter, oil, turmeric, or unprescribed creams.',
      'Do not burst blisters or peel off clothing stuck to the burned skin.',
    ],
    disclaimerNote:
      'Conservative first-aid overview. Chemical or electrical burns always require urgent medical assessment.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS First Aid — Burns and Scalds',
        url: 'https://www.nhs.uk/conditions/burns-and-scalds/treatment/',
      },
      {
        organization: 'St John Ambulance',
        label: 'St John Ambulance — Burns Advice',
        url: 'https://www.sja.org.uk/get-advice/first-aid-advice/effects-of-heat-and-cold/burns-and-scalds/',
      },
    ],
  },
  {
    id: 'heavy-bleeding',
    title: 'Bleeding and Wounds',
    category: 'Trauma',
    urgency: 'Call 112 Immediately',
    keywords: ['bleeding', 'blood', 'cut', 'wound', 'laceration', 'hemorrhage'],
    summary:
      'Apply firm, continuous direct pressure on the wound while arranging urgent medical help.',
    seriousSigns: [
      'Blood spurting or soaking rapidly through dressings.',
      'Dizziness, pale or cold clammy skin, rapid breathing, or confusion (signs of shock).',
      'Deep wound, embedded object, or bleeding that will not slow after 10 minutes of firm pressure.',
    ],
    whenToCall112: [
      'Call 112 immediately for severe, spurting, or uncontrolled bleeding.',
      'Call 112 if the injured person feels faint, confused, or has a deep chest/abdominal wound.',
    ],
    steps: [
      'Call 112 immediately or ask a bystander to call while you attend to the bleeding.',
      'Protect yourself with clean disposable gloves or a clean barrier if available.',
      'Press firmly and steadily directly over the wound using a sterile pad or clean folded cloth.',
      'If blood soaks through, place a fresh pad on top and maintain continuous pressure.',
      'Help the person lie down calmly and keep them warm until emergency responders arrive.',
    ],
    doNotDo: [
      'Do not pull out an embedded glass shard, knife, or object—apply gentle pressure around it instead.',
      'Do not repeatedly lift the pad to check if bleeding has stopped.',
    ],
    disclaimerNote:
      'Severe bleeding can become life-threatening quickly. Follow 112 dispatcher guidance.',
    sources: [
      {
        organization: 'St John Ambulance',
        label: 'St John Ambulance — Severe Bleeding',
        url: 'https://www.sja.org.uk/get-advice/first-aid-advice/bleeding/severe-bleeding/',
      },
      {
        organization: 'Indian Red Cross Society',
        label: 'Indian Red Cross — First Aid Reference',
        url: 'https://indianredcross.org/',
      },
    ],
  },
  {
    id: 'choking',
    title: 'Choking',
    category: 'Airway & Consciousness',
    urgency: 'Call 112 Immediately',
    keywords: ['choking', 'airway', 'cannot breathe', 'coughing', 'swallowed', 'blocked throat'],
    summary:
      'Encourage strong coughing if air is moving; act immediately if the person cannot breathe or speak.',
    seriousSigns: [
      'Unable to speak, cough effectively, or breathe (silent choking).',
      'Clutching at the throat, bluish lips/skin, or fading consciousness.',
    ],
    whenToCall112: [
      'Call 112 immediately if the airway blockage does not clear quickly or the person cannot breathe.',
      'Call 112 immediately if the person becomes unresponsive.',
    ],
    steps: [
      'Ask: "Are you choking?" If they can still cough strongly, encourage them to keep coughing.',
      'If they cannot breathe, speak, or cough, call 112 (or have someone call) right away.',
      'If trained in adult first aid, deliver up to 5 firm back blows between the shoulder blades, checking after each blow.',
      'If back blows do not clear the obstruction and you are trained, alternate with abdominal thrusts (use chest thrusts instead for pregnant or larger individuals).',
      'If the person becomes unresponsive, lower them safely to the ground and ask the 112 operator to guide CPR.',
    ],
    doNotDo: [
      'Do not blindly sweep fingers into the mouth or throat if you cannot clearly see the object.',
      'Do not give water or food to someone who is choking.',
    ],
    disclaimerNote:
      'Techniques differ for infants (<1 year), children, and pregnant individuals. Follow 112 dispatcher guidance.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Choking First Aid',
        url: 'https://www.nhs.uk/common-health-questions/accidents-first-aid-and-treatments/what-should-i-do-if-someone-is-choking/',
      },
      {
        organization: 'American Red Cross',
        label: 'American Red Cross — Conscious Choking',
        url: 'https://www.redcross.org/take-a-class/resources/learn-first-aid/choking',
      },
    ],
  },
  {
    id: 'fainting',
    title: 'Fainting',
    category: 'Airway & Consciousness',
    urgency: 'Seek Urgent Medical Care',
    keywords: ['faint', 'fainting', 'syncope', 'dizzy', 'collapsed', 'passed out'],
    summary:
      'Help the person lie flat safely, check normal breathing, and watch for rapid recovery.',
    seriousSigns: [
      'Does not wake up within 1–2 minutes.',
      'Fainting accompanied by chest pain, palpitations, seizure, head injury, or pregnancy.',
      'Abnormal or absent breathing.',
    ],
    whenToCall112: [
      'Call 112 immediately if the person does not regain consciousness within 1–2 minutes.',
      'Call 112 if they are not breathing normally or collapsed with chest pain or head trauma.',
    ],
    steps: [
      'Help the person lie flat on their back in a cool, airy spot.',
      'Check carefully that they are breathing normally.',
      'Loosen tight collars, ties, or belts around the neck and waist.',
      'If uninjured and breathing normally, you may slightly elevate their legs if comfortable.',
      'Once fully alert, let them rest for several minutes before sitting up slowly.',
    ],
    doNotDo: [
      'Do not splash water on the face, slap, or shake the person.',
      'Do not give food, water, or medicines while drowsy or lying down.',
    ],
    disclaimerNote:
      'Even after quick recovery, unexplained or repeated fainting needs medical evaluation.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Fainting',
        url: 'https://www.nhs.uk/conditions/fainting/',
      },
      {
        organization: 'St John Ambulance',
        label: 'St John Ambulance — Fainting',
        url: 'https://www.sja.org.uk/get-advice/first-aid-advice/unresponsive-casualty/fainting/',
      },
    ],
  },
  {
    id: 'seizures',
    title: 'Seizures',
    category: 'Airway & Consciousness',
    urgency: 'Call 112 Immediately',
    keywords: ['seizure', 'fits', 'convulsion', 'epilepsy', 'shaking'],
    summary:
      'Protect the person from nearby hazards, cushion their head, and time the episode calmly.',
    seriousSigns: [
      'Seizure lasting longer than 5 minutes.',
      'Repeated seizures without full recovery in between.',
      'Difficulty breathing after jerking stops, injury during fall, pregnancy, or first-ever seizure.',
    ],
    whenToCall112: [
      'Call 112 immediately if a seizure lasts more than 5 minutes or repeats.',
      'Call 112 if it is the person’s first known seizure, occurs in water, or they are injured.',
    ],
    steps: [
      'Stay calm and note the exact time the seizure begins.',
      'Move hard, hot, or sharp objects away from the person to prevent injury.',
      'Place a folded jacket or soft flat cushion under their head and loosen tight neckwear.',
      'Once movements stop, gently roll the person onto their side (recovery position) to keep the airway clear.',
      'Stay beside them and speak calmly until they are fully oriented.',
    ],
    doNotDo: [
      'Do not put anything in the person’s mouth (no spoons, fingers, keys, or cloth).',
      'Do not hold the person down or attempt to stop their movements.',
      'Do not give water, food, or pills until they are completely awake.',
    ],
    disclaimerNote:
      'Always follow a person’s prescribed epilepsy emergency plan if one is available.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — What to Do If Someone Has a Seizure',
        url: 'https://www.nhs.uk/conditions/what-to-do-if-someone-has-a-seizure-fit/',
      },
      {
        organization: 'American Red Cross',
        label: 'American Red Cross — Seizures',
        url: 'https://www.redcross.org/take-a-class/resources/learn-first-aid/seizure',
      },
    ],
  },
  {
    id: 'chest-pain',
    title: 'Chest Pain',
    category: 'Cardiac & Neuro',
    urgency: 'Call 112 Immediately',
    keywords: ['chest pain', 'heart attack', 'cardiac', 'angina', 'pressure', 'shortness of breath'],
    summary:
      'Treat sudden chest pressure, tightness, or pain as an emergency and call 112 right away.',
    seriousSigns: [
      'Crushing, squeezing, tightness, or heaviness in the center of the chest lasting more than a few minutes.',
      'Pain spreading to the jaw, neck, back, shoulders, or one or both arms.',
      'Shortness of breath, cold sweat, lightheadedness, or nausea.',
    ],
    whenToCall112: [
      'Call 112 immediately for any unexplained or persistent chest pain or suspected heart attack.',
    ],
    steps: [
      'Call 112 immediately—do not wait to see if symptoms fade.',
      'Help the person sit comfortably at rest (semi-reclined against a wall or chair) and stay calm.',
      'Loosen tight clothing around the chest, collar, and waist.',
      'If the person carries their own prescribed chest-pain medication (such as nitroglycerin), assist them in taking only their prescribed dose.',
      'Be ready to tell the 112 operator if the person becomes unresponsive or stops breathing normally.',
    ],
    doNotDo: [
      'Do not allow the person to walk around or drive themselves to a hospital.',
      'Do not give unprescribed medicines or aspirin if unsure of allergies or bleeding risk—ask 112 dispatch.',
    ],
    disclaimerNote:
      'This guide cannot diagnose heart attacks or other causes of chest pain. Always call 112 immediately.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Heart Attack Symptoms & Response',
        url: 'https://www.nhs.uk/conditions/heart-attack/',
      },
      {
        organization: 'St John Ambulance',
        label: 'St John Ambulance — Heart Attack',
        url: 'https://www.sja.org.uk/get-advice/first-aid-advice/heart-conditions/heart-attack/',
      },
    ],
  },
  {
    id: 'stroke-warning',
    title: 'Stroke Warning Signs (FAST)',
    category: 'Cardiac & Neuro',
    urgency: 'Call 112 Immediately',
    keywords: ['stroke', 'fast', 'face droop', 'arm weakness', 'slurred speech', 'paralysis'],
    summary:
      'Check Face, Arms, and Speech suddenly—Time is critical, so call 112 immediately.',
    seriousSigns: [
      'F — Face: One side of the face droops or feels numb when trying to smile.',
      'A — Arms: Weakness or numbness in one arm when raising both arms.',
      'S — Speech: Slurred, jumbled, or difficult speech or difficulty understanding.',
      'Sudden vision loss, severe unexplained headache, or loss of balance.',
    ],
    whenToCall112: [
      'Call 112 immediately if any FAST sign appears suddenly, even if symptoms seem to improve.',
    ],
    steps: [
      'Call 112 immediately and state that stroke warning signs are present.',
      'Note the exact time symptoms started or when the person was last seen well.',
      'Keep the person lying or resting comfortably with head and shoulders slightly supported.',
      'Reassure the person and monitor breathing and alertness until help arrives.',
    ],
    doNotDo: [
      'Do not give food, water, or oral pills—swallowing reflexes may be impaired.',
      'Do not wait or let the person sleep off sudden neurological symptoms.',
    ],
    disclaimerNote:
      'Urgent hospital treatment is time-sensitive in suspected stroke. Informational guidance only.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Stroke Symptoms (FAST)',
        url: 'https://www.nhs.uk/conditions/stroke/symptoms/',
      },
      {
        organization: 'American Red Cross',
        label: 'American Red Cross — Stroke First Aid',
        url: 'https://www.redcross.org/take-a-class/resources/learn-first-aid/stroke',
      },
    ],
  },
  {
    id: 'snakebite',
    title: 'Snakebite',
    category: 'Environmental',
    urgency: 'Call 112 Immediately',
    keywords: ['snake', 'snakebite', 'bite', 'venom', 'fang'],
    summary:
      'Keep the person calm and still, immobilize the bitten limb, and get to a hospital urgently.',
    seriousSigns: [
      'Swelling, severe pain, bruising, or bleeding around bite marks.',
      'Drooping eyelids, difficulty swallowing or speaking, blurred vision, or trouble breathing.',
      'Nausea, vomiting, dizziness, or collapse.',
    ],
    whenToCall112: [
      'Treat every suspected snakebite as a medical emergency—call 112 or arrange urgent hospital transport immediately.',
    ],
    steps: [
      'Move the person safely out of the snake’s reach without trying to catch, corner, or kill it.',
      'Call 112 immediately to arrange transport to a hospital equipped with antivenom.',
      'Keep the person calm and resting as still as possible to slow venom spread.',
      'Remove rings, bangles, watches, or tight shoes before swelling develops.',
      'Immobilize the bitten limb comfortably at or slightly below heart level with a loose splint or sling.',
    ],
    doNotDo: [
      'Do not cut the bite, suck out venom by mouth, or apply a tight tourniquet.',
      'Do not apply ice, electric shocks, herbal poultices, or alcohol.',
      'Do not let the person walk or run if transport or carrying is possible.',
    ],
    disclaimerNote:
      'Only hospital-administered antivenom and clinical monitoring can safely treat venomous snakebites.',
    sources: [
      {
        organization: 'WHO',
        label: 'WHO — Snakebite Envenoming First Aid',
        url: 'https://www.who.int/health-topics/snakebite',
      },
      {
        organization: 'Indian Red Cross Society',
        label: 'Indian Red Cross — First Aid Guidance',
        url: 'https://indianredcross.org/',
      },
    ],
  },
  {
    id: 'fractures',
    title: 'Fractures and Suspected Injuries',
    category: 'Trauma',
    urgency: 'Seek Urgent Medical Care',
    keywords: ['fracture', 'broken bone', 'sprain', 'dislocation', 'fall', 'spine', 'injury'],
    summary:
      'Keep the injured area still and supported without trying to straighten deformed bones.',
    seriousSigns: [
      'Visible deformity, bone protruding through skin, or severe pain and inability to move.',
      'Suspected head, neck, spine, pelvis, or thigh-bone (femur) injury.',
      'Numbness, tingling, pale/cold fingers or toes beyond the injury, or heavy bleeding.',
    ],
    whenToCall112: [
      'Call 112 immediately for suspected head, neck, back, pelvis, or thigh fractures, or open fractures.',
      'Call 112 if the person cannot be moved safely or has numbness/coldness below the injury.',
    ],
    steps: [
      'Keep the injured person still and support the injured limb in the exact position you found it.',
      'For suspected neck or back injuries, tell the person not to move and call 112 immediately.',
      'Control any bleeding gently around the injury using a clean dressing without pressing directly on protruding bone.',
      'If medical care is delayed and the person must be moved slightly, gently pad and immobilize above and below the injury.',
      'Apply a cloth-wrapped cold pack gently over swelling (only if skin is intact) while awaiting medical care.',
    ],
    doNotDo: [
      'Do not try to push a bone back in, straighten a bent limb, or test movement.',
      'Do not move someone with a suspected spine or neck injury unless in immediate life-threatening danger.',
      'Do not give food or drink in case urgent surgery is required.',
    ],
    disclaimerNote:
      'Suspected fractures and spinal injuries require clinical X-rays and professional stabilization.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Broken Bone / Fracture Guidance',
        url: 'https://www.nhs.uk/conditions/broken-leg/',
      },
      {
        organization: 'St John Ambulance',
        label: 'St John Ambulance — Fractures',
        url: 'https://www.sja.org.uk/get-advice/first-aid-advice/bones-and-muscle-injuries/broken-bones-and-fractures/',
      },
    ],
  },
  {
    id: 'heat-illness',
    title: 'Heat Exhaustion and Heatstroke',
    category: 'Environmental',
    urgency: 'Call 112 Immediately',
    keywords: ['heat', 'heatstroke', 'heat exhaustion', 'sunstroke', 'dehydration', 'overheating'],
    summary:
      'Move to shade and cool the person immediately; treat confusion or collapse in heat as heatstroke (call 112).',
    seriousSigns: [
      'Confusion, slurred speech, agitation, seizures, or loss of consciousness (heatstroke signs).',
      'Very hot skin, rapid pulse, or no improvement after 30 minutes of cooling.',
      'Heavy sweating, cramps, dizziness, headache, or nausea (heat exhaustion signs).',
    ],
    whenToCall112: [
      'Call 112 immediately if the person is confused, vomiting repeatedly, having a seizure, or unresponsive (suspected heatstroke).',
      'Call 112 if symptoms of heat exhaustion do not begin improving within 30 minutes of rest and cooling.',
    ],
    steps: [
      'Move the person immediately to a shaded or air-conditioned area and help them lie down.',
      'Remove excess outer clothing and begin active cooling: sponge or spray cool water on skin and fan continuously.',
      'Apply wrapped cool wet cloths to the neck, armpits, and groin.',
      'Only if the person is fully awake, alert, and not vomiting, offer small sips of cool water or ORS.',
      'If heatstroke signs (confusion or unconsciousness) are present, call 112 immediately and continue cooling until help arrives.',
    ],
    doNotDo: [
      'Do not force fluids into someone who is confused, drowsy, vomiting, or unconscious.',
      'Do not give alcohol or heavily caffeinated drinks.',
      'Do not leave an overheated person unattended.',
    ],
    disclaimerNote:
      'Heatstroke is a medical emergency that can escalate rapidly without hospital cooling and care.',
    sources: [
      {
        organization: 'NHS',
        label: 'NHS — Heat Exhaustion and Heatstroke',
        url: 'https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/',
      },
      {
        organization: 'WHO',
        label: 'WHO — Heat and Health Guidance',
        url: 'https://www.who.int/news-room/fact-sheets/detail/climate-change-heat-and-health',
      },
    ],
  },
];
