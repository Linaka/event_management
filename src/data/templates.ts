import type {
  BudgetItem,
  ChecklistItem,
  EventOverview,
  EventPlan,
  EventTemplate,
  RiskItem,
  StageDefinition,
  StageKey,
  StageState,
  TimelineItem
} from "../types";
import { createId } from "../lib/eventMath";

export const defaultTemplateId = "house-music";

export const stageDefinitions: StageDefinition[] = [
  {
    key: "concept",
    title: "Concept",
    intro: "Start by making the event easy to explain in one sentence.",
    prompts: [
      {
        key: "eventType",
        label: "What kind of night is this?",
        placeholder: "Networking mixer, panel talk, dinner, showcase...",
        example: "A relaxed networking evening for local founders.",
        required: true
      },
      {
        key: "audience",
        label: "Who is it for?",
        placeholder: "Describe the audience and how many people you expect.",
        example: "20 to 40 local creatives who want to meet collaborators.",
        required: true
      },
      {
        key: "vibe",
        label: "What should it feel like?",
        placeholder: "Warm, polished, energetic, intimate...",
        example: "Friendly and welcoming, with enough structure to avoid awkwardness."
      }
    ],
    tips: [
      "If this is hard to answer, your guests will feel it too.",
      "A clear audience makes venue, format, and food choices easier.",
      "Pick one main outcome for the night: connect, celebrate, learn, or perform."
    ]
  },
  {
    key: "logistics",
    title: "Logistics",
    intro: "Secure the practical basics that let the night run smoothly.",
    prompts: [
      {
        key: "venue",
        label: "What is confirmed with the venue?",
        placeholder: "Access times, seating, equipment, parking, contact person...",
        example: "Venue opens at 5:00 PM, 60 chairs included, manager Sam on 07700...",
        required: true
      },
      {
        key: "equipment",
        label: "What equipment do you need?",
        placeholder: "Mic, projector, extension leads, signage, name tags...",
        example: "One handheld mic, HDMI cable, backup speaker, and extension lead.",
        required: true
      },
      {
        key: "layout",
        label: "How should the space be set up?",
        placeholder: "Seating style, registration table, stage area, food station...",
        example: "Welcome desk at entrance, chairs in semi-circle, drinks table at back."
      }
    ],
    tips: [
      "A single missing cable can create more stress than a missing decoration.",
      "Write down one on-site contact you can call if something changes.",
      "Add a 15 minute buffer for setup. It always gets used."
    ]
  },
  {
    key: "people",
    title: "People",
    intro: "Get clear on who is coming, who is helping, and who owns key moments.",
    prompts: [
      {
        key: "guests",
        label: "Who are you inviting?",
        placeholder: "How many, what mix of people, RSVP approach...",
        example: "Invite 50, expect 35, use a simple RSVP list and reminder message.",
        required: true
      },
      {
        key: "helpers",
        label: "Who can help on the night?",
        placeholder: "Door host, photographer, AV support, MC...",
        example: "Chris at the door, Priya on slides, I will host.",
        required: true
      },
      {
        key: "contactPlan",
        label: "How will you communicate last-minute changes?",
        placeholder: "WhatsApp group, SMS list, printed contact sheet...",
        example: "Create a WhatsApp group with staff and venue contact by the day before."
      }
    ],
    tips: [
      "Even solo organisers need backup names written down.",
      "Assign one person per critical task where possible.",
      "A reminder message 24 hours before the event reduces no-shows."
    ]
  },
  {
    key: "content",
    title: "Content",
    intro: "Shape the flow so guests always know what is happening next.",
    prompts: [
      {
        key: "schedule",
        label: "What are the main moments of the night?",
        placeholder: "Arrival, opening, activity, break, closing...",
        example: "Doors, welcome, guided intro, networking rounds, closing note.",
        required: true
      },
      {
        key: "anchorMoment",
        label: "What is the most important moment to protect?",
        placeholder: "The speech, the performance, the meal, the showcase...",
        example: "The 7:30 PM founder talk needs a quiet room and working projector.",
        required: true
      },
      {
        key: "engagement",
        label: "How will people stay engaged?",
        placeholder: "Icebreaker, prompts, Q&A, activity cues...",
        example: "Printed conversation prompts and a short opening activity."
      }
    ],
    tips: [
      "Simple beats are easier to run than ambitious ones.",
      "Protect the core moment with extra buffer time.",
      "If guests are ever unsure what to do, the run sheet needs more clarity."
    ]
  },
  {
    key: "finalPrep",
    title: "Final Prep",
    intro: "This is the confidence stage: confirm, pack, print, and breathe.",
    prompts: [
      {
        key: "dayBefore",
        label: "What must happen the day before?",
        placeholder: "Final confirmations, packing, reminders, printing...",
        example: "Send guest reminder, charge mic batteries, print guest list.",
        required: true
      },
      {
        key: "dayOf",
        label: "What is your day-of arrival plan?",
        placeholder: "Arrival time, setup sequence, who you call first...",
        example: "Arrive at 5:00 PM, check AV first, then signage, then registration desk.",
        required: true
      },
      {
        key: "calmPlan",
        label: "What helps you stay calm if something slips?",
        placeholder: "A reset routine, go-to helper, spare time, snack, water...",
        example: "Keep a printed run sheet, 10 minute buffer, water, and one helper on standby."
      }
    ],
    tips: [
      "Pack the night before. Decision fatigue is real.",
      "Print a one-page run sheet for yourself even if you love digital tools.",
      "Your job is not perfection. Your job is a calm guest experience."
    ]
  }
];

export const eventTemplates: EventTemplate[] = [
  {
    id: "house-music",
    name: "House Music Night",
    description: "A focused club-style night built around sound, flow, and a confident guest experience.",
    focus: "Strong door flow, dependable sound, smooth set transitions, and calm control under pressure.",
    exampleName: "Depth Sessions 001",
    capacity: 140,
    budgetLimit: 2400,
    checklist: [
      { title: "Confirm venue access, curfew, and sound restrictions", stage: "logistics", priority: "critical" },
      { title: "Lock in DJ set times and arrival windows", stage: "people", priority: "critical" },
      { title: "Run a full sound check with booth and backup cable check", stage: "logistics", priority: "critical" },
      { title: "Confirm guest list, door policy, and entry flow", stage: "people", priority: "important" },
      { title: "Prepare lighting look and booth signage", stage: "content", priority: "important" },
      { title: "Pack spare RCA, USB, headphones adapter, tape, and charger", stage: "finalPrep", priority: "critical" }
    ],
    timeline: [
      {
        title: "Load-in and booth setup",
        startTime: "18:00",
        duration: 45,
        owner: "Host",
        notes: "Booth, signage, door table, and lighting positions.",
        fallback: "Skip non-essential styling and get the booth, door, and lighting basics working first."
      },
      {
        title: "Sound check",
        startTime: "18:45",
        duration: 30,
        owner: "Host + venue tech",
        notes: "Check master output, booth monitor, backup input, and volume limits.",
        fallback: "Switch to the simplest stable setup and keep one backup playback source ready."
      },
      {
        title: "Doors open",
        startTime: "19:30",
        duration: 30,
        owner: "Door host",
        notes: "Guest list live, entry flow calm, music bed running.",
        fallback: "Hold the first set by 10 minutes and keep queue communication clear."
      },
      {
        title: "Opening set",
        startTime: "20:00",
        duration: 60,
        owner: "Opener",
        notes: "Warm-up set to build the room gradually.",
        fallback: "Shorten by 10 minutes if the night starts behind."
      },
      {
        title: "Main set",
        startTime: "21:00",
        duration: 90,
        owner: "Headliner",
        notes: "Protect this slot and keep transitions simple.",
        fallback: "Compress changeover and trim the closing window before touching this set."
      },
      {
        title: "Final 30 and close",
        startTime: "22:30",
        duration: 30,
        owner: "Host",
        notes: "Signal close clearly, manage lights, and coordinate venue wrap-up.",
        fallback: "Shorten final track window and move straight into close-down if venue timing tightens."
      }
    ],
    risks: [
      {
        prompt: "What if the DJ is late or misses sound check?",
        impact: "The running order and energy of the night can wobble early.",
        fallback: "Keep a backup opening playlist or local DJ on standby and delay the headline set rather than the doors."
      },
      {
        prompt: "What if the booth or sound setup fails mid-event?",
        impact: "The room loses momentum fast.",
        fallback: "Have one simple backup playback path ready with spare cables and a tested alternate input."
      },
      {
        prompt: "What if the queue grows faster than entry flow can handle?",
        impact: "Guests get frustrated before they even enter.",
        fallback: "Split guest list and walk-in handling, and assign one person only to queue communication."
      },
      {
        prompt: "What if the room gets close to capacity too early?",
        impact: "Door pressure rises and guest experience can deteriorate.",
        fallback: "Track live headcount, slow entry briefly, and agree a firm capacity rule with venue staff before doors."
      }
    ],
    budget: [
      { label: "Venue hire", category: "venue", estimated: 900 },
      { label: "Headliner fee", category: "staff", estimated: 550 },
      { label: "Support DJ fee", category: "staff", estimated: 220 },
      { label: "Sound and booth backup kit", category: "equipment", estimated: 260 },
      { label: "Lighting and visual mood", category: "decor", estimated: 180 },
      { label: "Door support", category: "staff", estimated: 140 }
    ],
    starterAnswers: {
      concept: {
        eventType: "House music event night",
        audience: "Club crowd, music lovers, and friends of the scene",
        vibe: "Minimal, dark, deep, and controlled with a confident door and smooth flow"
      },
      content: {
        schedule: "Doors, opening set, headline set, final 30, close",
        anchorMoment: "The headline set needs a stable booth and zero avoidable technical stress",
        engagement: "Low-friction arrival, clear lighting mood, and a room that keeps people moving naturally"
      }
    }
  },
  {
    id: "networking",
    name: "Networking Night",
    description: "A warm, lightly structured event designed to help people connect quickly.",
    focus: "Low-pressure flow, welcome energy, and enough structure to avoid awkward silences.",
    exampleName: "Community Networking Night",
    capacity: 60,
    budgetLimit: 1200,
    checklist: [
      { title: "Confirm venue booking and access times", stage: "logistics", priority: "critical" },
      { title: "Create welcome signage and registration flow", stage: "logistics", priority: "important" },
      { title: "Send RSVP reminder 24 hours before", stage: "people", priority: "critical" },
      { title: "Prepare 3 conversation prompts", stage: "content", priority: "important" },
      { title: "Pack name tags, markers, and tape", stage: "finalPrep", priority: "critical" },
      { title: "Bring backup speaker playlist", stage: "content", priority: "nice" }
    ],
    timeline: [
      {
        title: "Venue setup",
        startTime: "17:30",
        duration: 45,
        owner: "Host",
        notes: "Test music, signage, and registration desk.",
        fallback: "Open doors 10 minutes later and remove optional decor tasks."
      },
      {
        title: "Doors open",
        startTime: "18:15",
        duration: 30,
        owner: "Door host",
        notes: "Welcome guests and guide them to name tags.",
        fallback: "Keep music running and extend arrival window by 10 minutes."
      },
      {
        title: "Opening welcome",
        startTime: "18:45",
        duration: 10,
        owner: "Host",
        notes: "Set tone and explain the flow.",
        fallback: "Trim intro to 5 minutes and move straight into first activity."
      },
      {
        title: "Guided networking rounds",
        startTime: "18:55",
        duration: 35,
        owner: "Host",
        notes: "Use 3 prompts and time cues.",
        fallback: "Cut one round and move to open mingling sooner."
      },
      {
        title: "Open networking",
        startTime: "19:30",
        duration: 40,
        owner: "Host",
        notes: "Light-touch hosting, float between groups.",
        fallback: "Shorten to 25 minutes if the event is behind."
      },
      {
        title: "Closing note",
        startTime: "20:10",
        duration: 10,
        owner: "Host",
        notes: "Thank everyone and share next steps.",
        fallback: "Deliver the close informally if guests are still deep in conversation."
      }
    ],
    risks: [
      {
        prompt: "What if people arrive slowly and the room feels empty at the start?",
        impact: "Energy drops and the opening can feel awkward.",
        fallback: "Delay the formal welcome by 10 minutes, keep music on, and personally introduce early arrivals."
      },
      {
        prompt: "What if one guest dominates every conversation?",
        impact: "Other guests may disengage.",
        fallback: "Use timed rounds and intervene with a friendly group prompt."
      },
      {
        prompt: "What if your venue setup runs late?",
        impact: "Doors open under stress.",
        fallback: "Prioritise signage, music, and check-in first; leave nice-to-have decor for later."
      }
    ],
    budget: [
      { label: "Venue hire", category: "venue", estimated: 550 },
      { label: "Welcome drinks", category: "food", estimated: 280 },
      { label: "Name tags and signs", category: "decor", estimated: 60 },
      { label: "Audio backup", category: "equipment", estimated: 90 }
    ],
    starterAnswers: {
      concept: {
        eventType: "Friendly networking mixer",
        audience: "Local founders, freelancers, and creatives",
        vibe: "Welcoming and gently guided"
      }
    }
  },
  {
    id: "dinner",
    name: "Dinner Event",
    description: "A shared meal with a smooth guest experience and dependable timings.",
    focus: "Seating, dietary needs, service timing, and calm hosting.",
    exampleName: "Founders Supper",
    capacity: 40,
    budgetLimit: 2000,
    checklist: [
      { title: "Confirm menu and dietary requirements", stage: "logistics", priority: "critical" },
      { title: "Lock table plan or seating zones", stage: "people", priority: "important" },
      { title: "Confirm serving times with venue or caterer", stage: "content", priority: "critical" },
      { title: "Print place cards or table markers", stage: "finalPrep", priority: "important" },
      { title: "Pack candles or styling extras", stage: "finalPrep", priority: "nice" }
    ],
    timeline: [
      {
        title: "Venue access and table check",
        startTime: "17:00",
        duration: 45,
        owner: "Host",
        notes: "Walk through layout, menu, and guest count.",
        fallback: "Skip styling extras and prioritise table layout plus dietary notes."
      },
      {
        title: "Guest arrival",
        startTime: "18:00",
        duration: 30,
        owner: "Host",
        notes: "Welcome guests and guide them to drinks area or seats.",
        fallback: "Hold the first course by 10 minutes and extend mingling."
      },
      {
        title: "Welcome and housekeeping",
        startTime: "18:30",
        duration: 10,
        owner: "Host",
        notes: "Thank guests and explain dinner format.",
        fallback: "Deliver from the table in 3 minutes if service is ready."
      },
      {
        title: "Meal service",
        startTime: "18:40",
        duration: 75,
        owner: "Venue team",
        notes: "Coordinate courses and any speeches.",
        fallback: "Cut one speech or move it between courses."
      },
      {
        title: "Toast or featured moment",
        startTime: "19:55",
        duration: 15,
        owner: "Host",
        notes: "Keep it short and warm.",
        fallback: "Move the toast to dessert if the kitchen is behind."
      },
      {
        title: "Wind-down and close",
        startTime: "20:10",
        duration: 20,
        owner: "Host",
        notes: "Thank guests and share departure info.",
        fallback: "Deliver close as tables naturally finish."
      }
    ],
    risks: [
      {
        prompt: "What if dietary requirements were missed?",
        impact: "A guest may not be able to eat safely.",
        fallback: "Keep the final dietary list printed and confirm with service lead at setup."
      },
      {
        prompt: "What if the meal service runs late?",
        impact: "Everything after dinner shifts.",
        fallback: "Move speeches later and cut optional extras first."
      },
      {
        prompt: "What if some guests arrive very late?",
        impact: "Table flow becomes awkward.",
        fallback: "Reserve flexible seats and brief staff on late arrivals."
      }
    ],
    budget: [
      { label: "Venue minimum spend", category: "venue", estimated: 900 },
      { label: "Food and drinks", category: "food", estimated: 850 },
      { label: "Place cards", category: "decor", estimated: 45 },
      { label: "Thank-you gifts", category: "misc", estimated: 110 }
    ],
    starterAnswers: {
      concept: {
        eventType: "Shared dinner event",
        audience: "Invited guests and close collaborators",
        vibe: "Warm, polished, and intimate"
      }
    }
  },
  {
    id: "showcase",
    name: "Creative Showcase",
    description: "A performance or presentation night where timing and technical backups matter.",
    focus: "Run sheet control, stage flow, AV confidence, and audience energy.",
    exampleName: "Local Creators Showcase",
    capacity: 90,
    budgetLimit: 1800,
    checklist: [
      { title: "Confirm performer arrival times", stage: "people", priority: "critical" },
      { title: "Run a full tech check with backup cables", stage: "logistics", priority: "critical" },
      { title: "Prepare intro notes for each act", stage: "content", priority: "important" },
      { title: "Print stage order and contact list", stage: "finalPrep", priority: "critical" },
      { title: "Set up merch or feedback table", stage: "content", priority: "nice" }
    ],
    timeline: [
      {
        title: "Load-in and tech check",
        startTime: "16:30",
        duration: 60,
        owner: "Host",
        notes: "Audio, lights, slide deck, and stage order.",
        fallback: "Cut optional visuals and switch to the simplest working AV setup."
      },
      {
        title: "Doors open",
        startTime: "17:30",
        duration: 30,
        owner: "Door host",
        notes: "Music on, welcome desk ready.",
        fallback: "Delay first act by 10 minutes and keep audience informed."
      },
      {
        title: "Host introduction",
        startTime: "18:00",
        duration: 10,
        owner: "Host",
        notes: "Share the running order and house notes.",
        fallback: "Shorten intro to 3 minutes."
      },
      {
        title: "Showcase block one",
        startTime: "18:10",
        duration: 35,
        owner: "Stage manager",
        notes: "Keep transitions tight.",
        fallback: "Cut one optional interlude."
      },
      {
        title: "Break",
        startTime: "18:45",
        duration: 15,
        owner: "Host",
        notes: "Reset stage and guide audience.",
        fallback: "Shorten break to 8 minutes if needed."
      },
      {
        title: "Showcase block two",
        startTime: "19:00",
        duration: 40,
        owner: "Stage manager",
        notes: "Protect headline act timing.",
        fallback: "Reduce changeover time and shorten closing remarks."
      },
      {
        title: "Closing and thank-yous",
        startTime: "19:40",
        duration: 10,
        owner: "Host",
        notes: "Thank performers and audience.",
        fallback: "Deliver from stage edge with no extra announcements."
      }
    ],
    risks: [
      {
        prompt: "What if a performer is late?",
        impact: "The running order breaks.",
        fallback: "Swap the order, stretch the intro, or bring the break forward."
      },
      {
        prompt: "What if the main tech setup fails?",
        impact: "The show could stall.",
        fallback: "Keep one simple backup path ready: wired mic, speaker, and offline files."
      },
      {
        prompt: "What if changeovers take too long?",
        impact: "The whole night slips behind.",
        fallback: "Assign one stage manager and pre-position equipment."
      }
    ],
    budget: [
      { label: "Venue hire", category: "venue", estimated: 650 },
      { label: "Tech rental", category: "equipment", estimated: 420 },
      { label: "Performer support", category: "staff", estimated: 300 },
      { label: "Refreshments", category: "food", estimated: 220 }
    ],
    starterAnswers: {
      concept: {
        eventType: "Creative showcase night",
        audience: "Friends, supporters, and local community",
        vibe: "Energetic, polished, and encouraging"
      }
    }
  }
];

function getTemplate(templateId: string) {
  return (
    eventTemplates.find((template) => template.id === templateId) ??
    eventTemplates[0]
  );
}

function getDefaultDate() {
  const target = new Date();
  target.setDate(target.getDate() + 21);

  return target.toISOString().slice(0, 10);
}

function buildEmptyStages(template: EventTemplate) {
  return stageDefinitions.reduce<Record<StageKey, StageState>>((accumulator, stage) => {
    accumulator[stage.key] = {
      answers: template.starterAnswers?.[stage.key] ?? {},
      confidenceNote: "",
      complete: false
    };

    return accumulator;
  }, {} as Record<StageKey, StageState>);
}

function seedChecklist(template: EventTemplate): ChecklistItem[] {
  return template.checklist.map((item) => ({
    id: createId("check"),
    title: item.title,
    stage: item.stage,
    priority: item.priority,
    completed: false,
    notes: item.notes ?? ""
  }));
}

function seedTimeline(template: EventTemplate): TimelineItem[] {
  return template.timeline.map((item) => ({
    id: createId("timeline"),
    title: item.title,
    startTime: item.startTime,
    duration: item.duration,
    owner: item.owner,
    notes: item.notes ?? "",
    fallback: item.fallback,
    completed: false
  }));
}

function seedRisks(template: EventTemplate): RiskItem[] {
  return template.risks.map((item) => ({
    id: createId("risk"),
    prompt: item.prompt,
    impact: item.impact,
    fallback: item.fallback ?? "",
    owner: item.owner ?? "",
    resolved: false
  }));
}

function seedBudget(template: EventTemplate): BudgetItem[] {
  return template.budget.map((item) => ({
    id: createId("budget"),
    label: item.label,
    category: item.category,
    estimated: item.estimated,
    actual: 0,
    paid: false
  }));
}

export function buildPlanFromTemplate(
  templateId = defaultTemplateId,
  existingOverview?: Partial<EventOverview>
): EventPlan {
  const template = getTemplate(templateId);

  return {
    overview: {
      name: existingOverview?.name || template.exampleName,
      date: existingOverview?.date || getDefaultDate(),
      location: existingOverview?.location || "",
      capacity: existingOverview?.capacity || template.capacity,
      templateId: template.id,
      budgetLimit: existingOverview?.budgetLimit || template.budgetLimit,
      hostName: existingOverview?.hostName || ""
    },
    stages: buildEmptyStages(template),
    checklist: seedChecklist(template),
    timeline: seedTimeline(template),
    risks: seedRisks(template),
    guests: [],
    budget: seedBudget(template),
    notes: "",
    lastUpdated: new Date().toISOString()
  };
}
