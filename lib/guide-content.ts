export const rescueGuides = [
  {
    id: "first-10-minutes",
    title: "First 10 minutes at any animal emergency",
    category: "Emergency",
    priority: "Critical",
    summary: "A calm triage flow for any dog, cat, bird, cattle, or wildlife emergency.",
    steps: [
      "Stop traffic or crowding only if it is safe for you.",
      "Do not touch a scared or injured animal with bare hands.",
      "Take a short video and exact location pin before calling help.",
      "Check if the animal is breathing, bleeding, trapped, unable to stand, or aggressive from pain.",
      "Call the nearest vet/rescue and say species, injury, exact location, and whether transport is needed.",
    ],
    doNot: [
      "Do not give human painkillers.",
      "Do not pour water into the mouth of an unconscious animal.",
      "Do not pull a trapped animal without guidance unless there is immediate fire/traffic danger.",
    ],
    script:
      "I found an injured [animal] at [exact location]. It is [bleeding/not moving/trapped]. I can share a video and location pin. Can you guide dispatch or nearest vet?",
  },
  {
    id: "injured-dog-cat",
    title: "Injured dog or cat",
    category: "First aid",
    priority: "Critical",
    summary: "For vehicle hit, bleeding, fracture, maggot wound, dehydration, poisoning suspicion, or collapse.",
    steps: [
      "Approach slowly from the side and keep your body low.",
      "Use a towel, bedsheet, cardboard, crate, or board to reduce movement.",
      "For heavy bleeding, apply gentle pressure with clean cloth.",
      "For fracture or spinal suspicion, keep the animal flat and minimise movement.",
      "Call before transporting so the vet knows you are coming.",
    ],
    doNot: [
      "Do not force-feed milk, biscuits, turmeric, medicines, or water.",
      "Do not bathe an injured animal.",
      "Do not tie the mouth unless a trained handler says so.",
    ],
    script:
      "Dog/cat emergency: [injury]. Animal is [conscious/unconscious/aggressive/calm]. Need transport or vet admission near [location].",
  },
  {
    id: "bird-rescue",
    title: "Bird rescue",
    category: "Birds",
    priority: "High",
    summary: "For kite-string injury, window hit, heat stress, fall, cat attack, or wing injury.",
    steps: [
      "Use a ventilated cardboard box with small holes.",
      "Line the box with a soft cloth and keep it dark and quiet.",
      "Keep away from pets, children, direct sun, and loud noise.",
      "Call a bird rescuer or avian vet quickly, especially after cat attack or bleeding.",
      "Share species if known and a photo from outside the box.",
    ],
    doNot: [
      "Do not force-feed water, rice, grains, bread, or milk.",
      "Do not keep checking the box repeatedly.",
      "Do not release if the bird cannot fly strongly.",
    ],
    script:
      "Injured bird at [location]. It is in a ventilated box. Injury seems [wing/string/bleeding/cat attack]. Please guide next step.",
  },
  {
    id: "snake-wildlife",
    title: "Snake or wildlife",
    category: "Wildlife",
    priority: "Critical",
    summary: "For snakes, monkeys, owls, kites, turtles, mongoose, or unknown wild animals.",
    steps: [
      "Move people and pets away. Keep a safe distance.",
      "Do not hit, smoke out, pour chemicals, or corner the animal.",
      "Take a photo/video only from a safe distance.",
      "Call forest department or trained wildlife rescuer.",
      "Keep the animal's route visible but do not block escape unless a rescuer instructs you.",
    ],
    doNot: [
      "Do not catch snakes or monkeys yourself.",
      "Do not keep wildlife at home.",
      "Do not release injured wildlife randomly.",
    ],
    script:
      "Wildlife rescue needed at [location]. Animal appears to be [species/unknown]. It is [trapped/injured/inside house]. People are safe and waiting.",
  },
  {
    id: "feeder-harassment",
    title: "Feeder harassment response",
    category: "Legal",
    priority: "High",
    summary: "For society/RWA threats, blocking feeding, guards throwing food, or intimidation.",
    steps: [
      "Do not argue in a crowd. Move to a safe place.",
      "Record the incident facts: date, time, location, people, exact words, witnesses.",
      "Ask in writing for a designated feeding spot meeting instead of a blanket ban.",
      "If threatened or assaulted, call police and ask for a complaint acknowledgement.",
      "Attach AWBI guidelines and Delhi High Court feeder judgment links when emailing authorities.",
    ],
    doNot: [
      "Do not feed at building entrances, lifts, children's play areas, or crowded walkways.",
      "Do not threaten residents back.",
      "Do not sign a compromise that says feeding is illegal.",
    ],
    script:
      "I am requesting help because a community animal feeder is being harassed at [location]. We are ready to follow a designated feeding spot process and need authorities to prevent threats.",
  },
  {
    id: "cruelty-evidence",
    title: "Cruelty evidence checklist",
    category: "Legal",
    priority: "Critical",
    summary: "For poisoning, beating, killing, illegal relocation, starvation, or abandonment.",
    steps: [
      "Save original photos/videos without editing.",
      "Write names, vehicle numbers, exact location, and witness contacts.",
      "Get veterinary note or post-mortem where possible.",
      "File complaint with PCA Act Section 11 and BNS Section 325 for killing, poisoning, maiming, or serious injury.",
      "Send copies to police, municipal veterinary authority, SPCA where available, and AWBI if needed.",
    ],
    doNot: [
      "Do not post accusations publicly without evidence.",
      "Do not trespass to collect evidence.",
      "Do not delay treatment just to collect more video.",
    ],
    script:
      "I want to report animal cruelty at [location]. Evidence attached: [list]. Animal condition: [condition]. Please record complaint and prevent further harm.",
  },
  {
    id: "dog-bite-rabies",
    title: "Dog bite or rabies risk",
    category: "Public safety",
    priority: "Critical",
    summary: "For human bite, suspected rabies, aggressive sick dog, or saliva exposure.",
    steps: [
      "Wash wound under running water with soap for at least 15 minutes.",
      "Go to a hospital/clinic immediately for anti-rabies vaccine advice.",
      "Identify the animal safely. Do not beat or chase it.",
      "Inform municipal animal control or ABC team if the dog seems sick, disoriented, excessively drooling, paralysed, or unusually aggressive.",
      "If possible, ask local feeders whether the dog is known, vaccinated, or recently sick.",
    ],
    doNot: [
      "Do not rely on home remedies.",
      "Do not delay vaccination advice.",
      "Do not relocate or kill the dog yourself.",
    ],
    script:
      "Dog bite/rabies concern at [location]. Person has gone for medical care. Dog description is [details]. Need municipal/ABC guidance.",
  },
  {
    id: "transport",
    title: "Safe transport to vet or rescuer",
    category: "Transport",
    priority: "Essential",
    summary: "How to move an injured animal without worsening injury.",
    steps: [
      "Call the vet first and confirm they can receive the case.",
      "Use a crate, box, board, bedsheet, or two-person blanket lift.",
      "Keep head and spine aligned if accident or fracture is suspected.",
      "Keep the vehicle quiet, shaded, and ventilated.",
      "Send location, ETA, and injury video to the receiver.",
    ],
    doNot: [
      "Do not put an injured animal loose in a car or bike footboard.",
      "Do not let crowds keep touching the animal.",
      "Do not transport wildlife without authority/rescuer guidance.",
    ],
    script:
      "We are transporting [animal] from [location] to [vet/rescuer]. ETA [time]. Injury is [details]. Please keep team ready.",
  },
];
