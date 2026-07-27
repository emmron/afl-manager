<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import MatchViewer3D from './MatchViewer3D.vue'

// ============================================
// GAME STATE MACHINE
// ============================================
const gameState = ref('IN_GAME') // MENU, CREATE_MANAGER, JOB_HUNT, IN_GAME, MATCH_DAY, END_SEASON

// ============================================
// MANAGER PROFILE (Created at game start)
// ============================================
const manager = ref({
  name: 'Manager',
  age: 35,
  nationality: 'Australian',
  reputation: 65, // Start low, build up
  coachingBadges: 3, // 1-4 levels
  preferredStyle: 'Balanced',
  careerHistory: [{ club: 'Melbourne Demons', season: 2025, role: 'Senior Coach' }],
  currentClub: 11,
  contractYears: 3,
  salary: 450000,
  wins: 0,
  losses: 0,
  draws: 0,
  premierships: 0
})

// ============================================
// ALL 18 AFL CLUBS DATABASE
// ============================================
const aflClubs = ref([
  { id: 1, name: 'Adelaide Crows', nickname: 'Crows', abbrev: 'ADL', colors: { primary: '#002B5C', secondary: '#FFD200' }, homeGround: 'Adelaide Oval', capacity: 53500, budget: 48000000, reputation: 55, boardPatience: 60, currentCoach: null, jobAvailable: true, minRepRequired: 15 },
  { id: 2, name: 'Brisbane Lions', nickname: 'Lions', abbrev: 'BRL', colors: { primary: '#A30046', secondary: '#0054A4' }, homeGround: 'The Gabba', capacity: 42000, budget: 52000000, reputation: 78, boardPatience: 50, currentCoach: 'Chris Fagan', jobAvailable: false, minRepRequired: 60 },
  { id: 3, name: 'Carlton Blues', nickname: 'Blues', abbrev: 'CAR', colors: { primary: '#0E1E2D', secondary: '#FFFFFF' }, homeGround: 'MCG', capacity: 100024, budget: 55000000, reputation: 72, boardPatience: 40, currentCoach: 'Michael Voss', jobAvailable: false, minRepRequired: 55 },
  { id: 4, name: 'Collingwood Magpies', nickname: 'Pies', abbrev: 'COL', colors: { primary: '#000000', secondary: '#FFFFFF' }, homeGround: 'MCG', capacity: 100024, budget: 58000000, reputation: 85, boardPatience: 35, currentCoach: 'Craig McRae', jobAvailable: false, minRepRequired: 70 },
  { id: 5, name: 'Essendon Bombers', nickname: 'Bombers', abbrev: 'ESS', colors: { primary: '#CC2031', secondary: '#000000' }, homeGround: 'MCG', capacity: 100024, budget: 54000000, reputation: 60, boardPatience: 45, currentCoach: null, jobAvailable: true, minRepRequired: 40 },
  { id: 6, name: 'Fremantle Dockers', nickname: 'Dockers', abbrev: 'FRE', colors: { primary: '#2E0854', secondary: '#FFFFFF' }, homeGround: 'Optus Stadium', capacity: 60000, budget: 46000000, reputation: 62, boardPatience: 55, currentCoach: 'Justin Longmuir', jobAvailable: false, minRepRequired: 45 },
  { id: 7, name: 'Geelong Cats', nickname: 'Cats', abbrev: 'GEE', colors: { primary: '#001F3D', secondary: '#FFFFFF' }, homeGround: 'GMHBA Stadium', capacity: 36000, budget: 56000000, reputation: 88, boardPatience: 45, currentCoach: 'Chris Scott', jobAvailable: false, minRepRequired: 75 },
  { id: 8, name: 'Gold Coast Suns', nickname: 'Suns', abbrev: 'GCS', colors: { primary: '#FF0000', secondary: '#FFD200' }, homeGround: 'People First Stadium', capacity: 25000, budget: 42000000, reputation: 35, boardPatience: 70, currentCoach: null, jobAvailable: true, minRepRequired: 10 },
  { id: 9, name: 'GWS Giants', nickname: 'Giants', abbrev: 'GWS', colors: { primary: '#F15A22', secondary: '#4A4A4A' }, homeGround: 'Engie Stadium', capacity: 24000, budget: 50000000, reputation: 58, boardPatience: 55, currentCoach: 'Adam Kingsley', jobAvailable: false, minRepRequired: 40 },
  { id: 10, name: 'Hawthorn Hawks', nickname: 'Hawks', abbrev: 'HAW', colors: { primary: '#4D2004', secondary: '#FBBF15' }, homeGround: 'MCG', capacity: 100024, budget: 52000000, reputation: 70, boardPatience: 50, currentCoach: 'Sam Mitchell', jobAvailable: false, minRepRequired: 55 },
  { id: 11, name: 'Melbourne Demons', nickname: 'Demons', abbrev: 'MEL', colors: { primary: '#CC2031', secondary: '#041E42' }, homeGround: 'MCG', capacity: 100024, budget: 54000000, reputation: 82, boardPatience: 40, currentCoach: 'Simon Goodwin', jobAvailable: false, minRepRequired: 65 },
  { id: 12, name: 'North Melbourne', nickname: 'Kangaroos', abbrev: 'NTH', colors: { primary: '#003C71', secondary: '#FFFFFF' }, homeGround: 'Marvel Stadium', capacity: 53359, budget: 40000000, reputation: 30, boardPatience: 75, currentCoach: null, jobAvailable: true, minRepRequired: 5 },
  { id: 13, name: 'Port Adelaide', nickname: 'Power', abbrev: 'PTA', colors: { primary: '#008AAB', secondary: '#000000' }, homeGround: 'Adelaide Oval', capacity: 53500, budget: 50000000, reputation: 68, boardPatience: 45, currentCoach: 'Ken Hinkley', jobAvailable: false, minRepRequired: 50 },
  { id: 14, name: 'Richmond Tigers', nickname: 'Tigers', abbrev: 'RIC', colors: { primary: '#FFD200', secondary: '#000000' }, homeGround: 'MCG', capacity: 100024, budget: 56000000, reputation: 75, boardPatience: 45, currentCoach: 'Adem Yze', jobAvailable: false, minRepRequired: 60 },
  { id: 15, name: 'St Kilda Saints', nickname: 'Saints', abbrev: 'STK', colors: { primary: '#ED1C24', secondary: '#000000' }, homeGround: 'Marvel Stadium', capacity: 53359, budget: 48000000, reputation: 50, boardPatience: 60, currentCoach: 'Ross Lyon', jobAvailable: false, minRepRequired: 35 },
  { id: 16, name: 'Sydney Swans', nickname: 'Swans', abbrev: 'SYD', colors: { primary: '#ED171F', secondary: '#FFFFFF' }, homeGround: 'SCG', capacity: 48000, budget: 54000000, reputation: 80, boardPatience: 40, currentCoach: 'John Longmire', jobAvailable: false, minRepRequired: 65 },
  { id: 17, name: 'West Coast Eagles', nickname: 'Eagles', abbrev: 'WCE', colors: { primary: '#002B5C', secondary: '#F2A900' }, homeGround: 'Optus Stadium', capacity: 60000, budget: 45000000, reputation: 45, boardPatience: 65, currentCoach: null, jobAvailable: true, minRepRequired: 25 },
  { id: 18, name: 'Western Bulldogs', nickname: 'Bulldogs', abbrev: 'WBD', colors: { primary: '#014896', secondary: '#ED1B2E' }, homeGround: 'Marvel Stadium', capacity: 53359, budget: 47000000, reputation: 65, boardPatience: 55, currentCoach: 'Luke Beveridge', jobAvailable: false, minRepRequired: 50 }
])

// Available jobs (filter from clubs)
const availableJobs = computed(() => {
  return aflClubs.value.filter(club => club.jobAvailable && manager.value.reputation >= club.minRepRequired)
})

// Job application state
const jobApplication = ref({
  club: null,
  stage: 'browse', // browse, applied, interview, offer, negotiation
  interviewQuestions: [],
  currentQuestion: 0,
  interviewScore: 0,
  offerSalary: 0,
  offerYears: 0
})

// ============================================
// CURRENT CLUB (set when hired)
// ============================================
const currentClub = ref(aflClubs.value.find(c => c.id === 11))
const season = ref(2025)

// Budget proxy bound to the current club's budget (follows club changes)
const budget = computed({
  get: () => currentClub.value?.budget ?? 0,
  set: (val) => { if (currentClub.value) currentClub.value.budget = val }
})

// Theme CSS variables from the current club's colours (FM-style chrome)
const fmThemeVars = computed(() => ({
  '--club-primary': currentClub.value?.colors?.primary || '#c9002b',
  '--club-secondary': currentClub.value?.colors?.secondary || '#ffffff'
}))

// Opponent club colour for the 3D match view
const opponentMatchColor = computed(() => {
  return currentMatch.value.opponentClub?.colors?.primary
    || aflClubs.value.find(c => c.name === currentMatch.value.opponent)?.colors?.primary
    || '#1e3a8a'
})

// Board expectations (set by club)
const boardExpectations = ref({
  targetPosition: 4,
  minimumPosition: 8,
  jobSecurity: 60,
  boardConfidence: 'Expectant',
  pressureLevel: 'High',
  keyObjectives: ['Finals appearance', 'Develop team identity', 'Maintain standards']
})

// ============================================
// CAREER MODE FUNCTIONS
// ============================================

// Interview questions pool
const interviewQuestionsPool = [
  { q: "How would you describe your coaching philosophy?", answers: [
    { text: "Attack is the best form of defense - we play to win", style: 'Attacking', score: 3 },
    { text: "Balance and adaptability - read the game and adjust", style: 'Balanced', score: 3 },
    { text: "Defense wins premierships - structured and disciplined", style: 'Defensive', score: 3 },
    { text: "Whatever works on the day", style: 'None', score: 1 }
  ]},
  { q: "Our list is young and rebuilding. What's your approach?", answers: [
    { text: "Patience - develop from within and trust the process", score: 4 },
    { text: "Aggressive - trade for experienced players immediately", score: 2 },
    { text: "Mix - blend youth with a few key recruits", score: 3 },
    { text: "I haven't thought about it", score: 0 }
  ]},
  { q: "How do you handle player discipline issues?", answers: [
    { text: "Clear standards - consequences for everyone equally", score: 4 },
    { text: "Depends on the player's importance to the team", score: 1 },
    { text: "Work with them privately first, escalate if needed", score: 3 },
    { text: "Players sort themselves out", score: 0 }
  ]},
  { q: "The media is reporting unrest in the playing group. Your response?", answers: [
    { text: "Front up - address it publicly and take responsibility", score: 4 },
    { text: "No comment - handle it internally", score: 2 },
    { text: "Deny everything", score: 0 },
    { text: "Call a players-only meeting to clear the air", score: 3 }
  ]},
  { q: "We've lost 5 games in a row. How do you respond?", answers: [
    { text: "Stay the course - trust the system", score: 2 },
    { text: "Make changes - drop underperformers, try new things", score: 3 },
    { text: "Rally the group - focus on effort and attitude", score: 4 },
    { text: "Blame injuries and the fixture", score: 0 }
  ]},
  { q: "What's most important in your first 100 days?", answers: [
    { text: "Build relationships - get to know every player and staff", score: 4 },
    { text: "Implement my game style immediately", score: 2 },
    { text: "Review everything - list, staff, facilities, culture", score: 3 },
    { text: "Win games - results come first", score: 1 }
  ]}
]

// Start new career
const startNewCareer = () => {
  manager.value = {
    name: '',
    age: 35,
    nationality: 'Australian',
    reputation: 20,
    coachingBadges: 1,
    preferredStyle: 'Balanced',
    careerHistory: [],
    currentClub: null,
    contractYears: 0,
    salary: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    premierships: 0
  }
  gameState.value = 'CREATE_MANAGER'
}

// Create manager and go to job hunt
const createManager = () => {
  if (!manager.value.name.trim()) {
    alert('Enter your name')
    return
  }
  gameState.value = 'JOB_HUNT'
}

// Apply for job
const applyForJob = (club) => {
  jobApplication.value = {
    club: club,
    stage: 'applied',
    interviewQuestions: [],
    currentQuestion: 0,
    interviewScore: 0,
    offerSalary: 0,
    offerYears: 0
  }

  // Simulate processing (instant for now)
  setTimeout(() => {
    // Random chance to get interview based on reputation gap
    const repGap = manager.value.reputation - club.minRepRequired
    const interviewChance = Math.min(90, 50 + repGap * 2)

    if (Math.random() * 100 < interviewChance) {
      // Got interview - pick 4 random questions
      const shuffled = [...interviewQuestionsPool].sort(() => 0.5 - Math.random())
      jobApplication.value.interviewQuestions = shuffled.slice(0, 4)
      jobApplication.value.stage = 'interview'
    } else {
      jobApplication.value.stage = 'rejected'
    }
  }, 500)
}

// Answer interview question
const answerQuestion = (answerIndex) => {
  const question = jobApplication.value.interviewQuestions[jobApplication.value.currentQuestion]
  const answer = question.answers[answerIndex]
  jobApplication.value.interviewScore += answer.score
  jobApplication.value.currentQuestion++

  // Check if interview complete
  if (jobApplication.value.currentQuestion >= jobApplication.value.interviewQuestions.length) {
    // Calculate if we got the job (need average of 2.5+ per question)
    const avgScore = jobApplication.value.interviewScore / jobApplication.value.interviewQuestions.length

    if (avgScore >= 2) {
      // Got offer!
      const club = jobApplication.value.club
      const baseSalary = 200000 + (club.reputation * 3000)
      jobApplication.value.offerSalary = Math.round(baseSalary + (Math.random() * 100000))
      jobApplication.value.offerYears = Math.random() < 0.5 ? 2 : 3
      jobApplication.value.stage = 'offer'
    } else {
      jobApplication.value.stage = 'rejected'
    }
  }
}

// Accept job offer
const acceptJob = () => {
  const club = jobApplication.value.club

  // Set current club
  currentClub.value = club
  manager.value.currentClub = club.id
  manager.value.contractYears = jobApplication.value.offerYears
  manager.value.salary = jobApplication.value.offerSalary

  // Update club
  club.currentCoach = manager.value.name
  club.jobAvailable = false

  // Add to career history
  manager.value.careerHistory.push({
    club: club.name,
    season: season.value,
    role: 'Senior Coach'
  })

  // Set board expectations based on club
  if (club.reputation >= 70) {
    boardExpectations.value = {
      targetPosition: 4,
      minimumPosition: 8,
      jobSecurity: 60,
      boardConfidence: 'Expectant',
      pressureLevel: 'High',
      keyObjectives: ['Finals appearance', 'Develop team identity', 'Maintain standards']
    }
  } else if (club.reputation >= 50) {
    boardExpectations.value = {
      targetPosition: 8,
      minimumPosition: 12,
      jobSecurity: 65,
      boardConfidence: 'Supportive',
      pressureLevel: 'Medium',
      keyObjectives: ['Push for finals', 'Improve on last season', 'Build culture']
    }
  } else {
    boardExpectations.value = {
      targetPosition: 12,
      minimumPosition: 16,
      jobSecurity: 75,
      boardConfidence: 'Patient',
      pressureLevel: 'Low',
      keyObjectives: ['Develop youth', 'Show improvement', 'Build foundations']
    }
  }

  // Generate squad for this club
  generateSquadForClub(club)

  // Go to game
  gameState.value = 'IN_GAME'
  activeTab.value = 'dashboard'
}

// Decline job and go back to browse
const declineJob = () => {
  jobApplication.value = {
    club: null,
    stage: 'browse',
    interviewQuestions: [],
    currentQuestion: 0,
    interviewScore: 0,
    offerSalary: 0,
    offerYears: 0
  }
}

// Generate squad for a club
const generateSquadForClub = (club) => {
  const positions = ['FB', 'FB', 'CHB', 'HBF', 'HBF', 'C', 'W', 'W', 'RK', 'RV', 'RR', 'HFF', 'HFF', 'CHF', 'FF', 'FF', 'INT', 'INT', 'INT', 'INT', 'INT', 'INT']
  const firstNames = ['Jack', 'Tom', 'Liam', 'Noah', 'Oscar', 'Will', 'James', 'Charlie', 'Harry', 'Leo', 'Max', 'Archie', 'Henry', 'Ethan', 'Lucas', 'Mason', 'Logan', 'Alex', 'Daniel', 'Matt', 'Ryan', 'Josh', 'Ben', 'Sam', 'Jake', 'Zac', 'Luke', 'Nick', 'Toby', 'Caleb']
  const lastNames = ['Smith', 'Jones', 'Williams', 'Brown', 'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris', 'Martin', 'Thompson', 'Garcia', 'Robinson', 'Clark', 'Lewis', 'Lee', 'Walker', 'Hall', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Hill', 'Nelson', 'Mitchell']

  const clubStrength = club.reputation / 100

  squad.value = positions.map((pos, idx) => {
    const baseOverall = 60 + Math.floor(clubStrength * 25) + Math.floor(Math.random() * 15)
    const overall = Math.min(95, Math.max(55, baseOverall))
    const age = 18 + Math.floor(Math.random() * 15)

    return {
      id: idx + 1,
      name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
      position: pos,
      overall: overall,
      age: age,
      value: overall * 500000 + Math.floor(Math.random() * 5000000),
      goals: 0,
      behinds: 0,
      matches: 0,
      injured: Math.random() < 0.1,
      injuryDaysRemaining: Math.random() < 0.1 ? Math.floor(Math.random() * 21) + 7 : 0,
      morale: 60 + Math.floor(Math.random() * 30),
      form: 5 + Math.random() * 3,
      formHistory: [6.5],
      yellowCards: 0,
      redCards: 0,
      suspended: false,
      suspensionDaysRemaining: 0,
      fitness: 70 + Math.floor(Math.random() * 25),
      attributes: {
        pace: 55 + Math.floor(Math.random() * 35),
        marking: 55 + Math.floor(Math.random() * 35),
        kicking: 55 + Math.floor(Math.random() * 35),
        endurance: 55 + Math.floor(Math.random() * 35)
      }
    }
  })
}

// Current team name (computed from currentClub)
const teamName = computed(() => currentClub.value?.name || 'Unemployed')

// Tactics & Formation
const tactics = ref({
  formation: 'Balanced', // Balanced, Attacking, Defensive
  playingStyle: 'Possession', // Possession, Counter-Attack, Direct
  tempo: 'Medium', // Slow, Medium, Fast
  pressing: 'Medium' // Low, Medium, High
})

// Tab switching
const activeTab = ref('squad')
const simulationSpeed = ref(500)

const switchTab = (tabName) => {
  activeTab.value = tabName
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Opposition scouting
const scoutReports = ref({}) // { opponentName: { strengths: [], weaknesses: [], rating: 0 } }

// Squad with Football Manager-level detail
const squad = ref([
  // Full Forwards
  { id: 1, name: 'Jack Mitchell', position: 'FF', overall: 89, age: 26, value: 65000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 85, form: 7.0, formHistory: [7.0], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 95, attributes: { pace: 88, marking: 90, kicking: 87, endurance: 85 } },
  { id: 2, name: 'Tom Brown', position: 'FF', overall: 83, age: 29, value: 32000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 80, form: 6.8, formHistory: [6.8], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 92, attributes: { pace: 82, marking: 85, kicking: 83, endurance: 84 } },

  // Half Forwards
  { id: 3, name: 'Luke Petracca', position: 'CHF', overall: 87, age: 27, value: 55000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 88, form: 7.2, formHistory: [7.2], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 94, attributes: { pace: 85, marking: 88, kicking: 89, endurance: 86 } },
  { id: 4, name: 'Charlie Cameron', position: 'HFF', overall: 85, age: 28, value: 48000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 82, form: 7.0, formHistory: [7.0], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 92, marking: 82, kicking: 84, endurance: 87 } },
  { id: 5, name: 'Toby Greene', position: 'HFF', overall: 84, age: 30, value: 42000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 79, form: 6.9, formHistory: [6.9], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 90, attributes: { pace: 83, marking: 84, kicking: 86, endurance: 82 } },

  // Midfield / Ruck
  { id: 6, name: 'Max Gawn', position: 'RK', overall: 88, age: 31, value: 50000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 90, form: 7.4, formHistory: [7.4], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 89, attributes: { pace: 75, marking: 92, kicking: 84, endurance: 88 } },
  { id: 7, name: 'Patrick Cripps', position: 'C', overall: 90, age: 28, value: 70000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 92, form: 7.8, formHistory: [7.8], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 96, attributes: { pace: 86, marking: 88, kicking: 90, endurance: 92 } },
  { id: 8, name: 'Clayton Oliver', position: 'RV', overall: 88, age: 26, value: 60000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 87, form: 7.3, formHistory: [7.3], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 95, attributes: { pace: 84, marking: 86, kicking: 88, endurance: 90 } },
  { id: 9, name: 'Marcus Bontempelli', position: 'RR', overall: 89, age: 28, value: 65000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 89, form: 7.5, formHistory: [7.5], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 94, attributes: { pace: 87, marking: 89, kicking: 91, endurance: 88 } },
  { id: 10, name: 'Lachie Neale', position: 'W', overall: 87, age: 30, value: 58000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 84, form: 7.1, formHistory: [7.1], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 92, attributes: { pace: 85, marking: 84, kicking: 89, endurance: 91 } },
  { id: 11, name: 'Andrew McGrath', position: 'W', overall: 84, age: 26, value: 45000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 81, form: 6.9, formHistory: [6.9], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 86, marking: 82, kicking: 84, endurance: 87 } },

  // Defenders
  { id: 12, name: 'Steven May', position: 'FB', overall: 86, age: 31, value: 40000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 83, form: 7.0, formHistory: [7.0], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 91, attributes: { pace: 78, marking: 91, kicking: 82, endurance: 85 } },
  { id: 13, name: 'Jake Lever', position: 'CHB', overall: 85, age: 28, value: 38000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 86, form: 7.1, formHistory: [7.1], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 82, marking: 88, kicking: 83, endurance: 86 } },
  { id: 14, name: 'Nick Daicos', position: 'HBF', overall: 88, age: 21, value: 55000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 91, form: 7.6, formHistory: [7.6], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 97, attributes: { pace: 90, marking: 86, kicking: 92, endurance: 89 } },
  { id: 15, name: 'Bailey Smith', position: 'HBF', overall: 83, age: 23, value: 42000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 80, form: 6.8, formHistory: [6.8], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 94, attributes: { pace: 88, marking: 81, kicking: 82, endurance: 90 } },
  { id: 16, name: 'Sam Taylor', position: 'FB', overall: 82, age: 25, value: 35000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 78, form: 6.7, formHistory: [6.7], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 92, attributes: { pace: 80, marking: 86, kicking: 79, endurance: 84 } },

  // Full Forwards
  { id: 17, name: 'Jacob van Rooyen', position: 'FF', overall: 77, age: 22, value: 18000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 76, form: 6.6, formHistory: [6.6], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 94, attributes: { pace: 80, marking: 84, kicking: 78, endurance: 80 } },
  { id: 18, name: 'Tom McDonald', position: 'CHF', overall: 75, age: 32, value: 14000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 74, form: 6.5, formHistory: [6.5], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 88, attributes: { pace: 72, marking: 85, kicking: 78, endurance: 82 } },

  // Half Forwards
  { id: 19, name: 'Kysaiah Pickett', position: 'HFF', overall: 84, age: 24, value: 40000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 84, form: 7.1, formHistory: [7.1], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 95, attributes: { pace: 92, marking: 80, kicking: 83, endurance: 85 } },
  { id: 20, name: 'Bayley Fritsch', position: 'HFF', overall: 82, age: 28, value: 32000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 81, form: 6.9, formHistory: [6.9], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 82, marking: 84, kicking: 86, endurance: 82 } },

  // Midfield / Ruck
  { id: 21, name: 'Christian Petracca', position: 'C', overall: 89, age: 29, value: 62000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 90, form: 7.6, formHistory: [7.6], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 96, attributes: { pace: 86, marking: 87, kicking: 89, endurance: 90 } },
  { id: 22, name: 'Jack Viney', position: 'RV', overall: 82, age: 31, value: 30000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 85, form: 6.9, formHistory: [6.9], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 91, attributes: { pace: 80, marking: 82, kicking: 80, endurance: 88 } },
  { id: 23, name: 'Ed Langdon', position: 'W', overall: 80, age: 29, value: 24000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 79, form: 6.8, formHistory: [6.8], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 95, attributes: { pace: 88, marking: 76, kicking: 79, endurance: 93 } },
  { id: 24, name: 'Alex Neal-Bullen', position: 'RR', overall: 78, age: 29, value: 20000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 77, form: 6.7, formHistory: [6.7], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 92, attributes: { pace: 81, marking: 78, kicking: 80, endurance: 86 } },
  { id: 25, name: 'Tom Sparrow', position: 'C', overall: 74, age: 25, value: 12000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 73, form: 6.4, formHistory: [6.4], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 80, marking: 76, kicking: 77, endurance: 85 } },

  // Defenders
  { id: 26, name: 'Christian Salem', position: 'HBF', overall: 80, age: 30, value: 25000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 80, form: 6.8, formHistory: [6.8], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 90, attributes: { pace: 84, marking: 81, kicking: 86, endurance: 83 } },
  { id: 27, name: 'Trent Rivers', position: 'HBF', overall: 79, age: 27, value: 22000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 78, form: 6.7, formHistory: [6.7], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 92, attributes: { pace: 84, marking: 80, kicking: 82, endurance: 84 } },
  { id: 28, name: 'Harrison Petty', position: 'CHB', overall: 74, age: 25, value: 12500000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 73, form: 6.4, formHistory: [6.4], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 91, attributes: { pace: 76, marking: 83, kicking: 74, endurance: 81 } },
  { id: 29, name: 'Judd McVee', position: 'FB', overall: 76, age: 24, value: 16000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 75, form: 6.5, formHistory: [6.5], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 93, attributes: { pace: 83, marking: 78, kicking: 76, endurance: 82 } },
  { id: 30, name: 'Daniel Turner', position: 'CHB', overall: 73, age: 23, value: 10000000, goals: 0, behinds: 0, matches: 0, injured: false, injuryDaysRemaining: 0, morale: 72, form: 6.3, formHistory: [6.3], yellowCards: 0, redCards: 0, suspended: false, suspensionDaysRemaining: 0, fitness: 90, attributes: { pace: 74, marking: 82, kicking: 72, endurance: 80 } }
])

// ============================================
// MATCH DAY SYSTEM
// ============================================

// Match day state machine
const matchDayState = ref('IDLE') // IDLE, PRE_MATCH, TEAM_SELECTION, PLAYING, QUARTER_BREAK, POST_MATCH, PRESS_CONFERENCE

// Always jump to the top when the match-day screen changes, so the new
// state (team selection, captain's address, live match) isn't missed
watch(matchDayState, () => {
  window.scrollTo({ top: 0, behavior: 'auto' })
})

// Selected team for match (22 on field + 4 interchange)
const selectedTeam = ref({
  onField: [], // 18 on field
  interchange: [], // 4 on bench
  emergencies: [] // 4 emergencies
})

// Match state
const currentMatch = ref({
  active: false,
  opponent: '',
  opponentClub: null,
  homeTeam: teamName.value,
  awayTeam: '',
  homeGoals: 0,
  homeBehinds: 0,
  awayGoals: 0,
  awayBehinds: 0,
  quarter: 1,
  minute: 0,
  events: [],
  isHome: true,
  possession: { home: 0, away: 0 },
  momentum: 0,
  paused: false,
  quarterScores: {
    home: [0, 0, 0, 0],
    away: [0, 0, 0, 0]
  },
  playerStats: {}, // { playerId: { disposals, kicks, handballs, marks, tackles, goals, behinds, rating } }
  opponentPlayers: [], // Generated opponent team for stats
  bestOnGround: null,
  attendance: 0,
  weather: 'Fine',
  venue: ''
})

// Captain's address options
const captainAddressOptions = [
  { id: 'calm', text: "Stay calm and execute the game plan", effect: { focus: 5, intensity: -5 } },
  { id: 'fire', text: "Get out there and show them what we're made of!", effect: { focus: -5, intensity: 10 } },
  { id: 'clinical', text: "Be clinical. Take your chances when they come.", effect: { focus: 10, intensity: 0 } },
  { id: 'pressure', text: "Apply pressure from the first bounce!", effect: { focus: 0, intensity: 15, fatigue: 5 } }
]

const selectedCaptainAddress = ref(null)

// Quarter break tactical options
const quarterBreakActions = ref([])
const availableQuarterActions = [
  { id: 'push_forward', text: "Push more players forward", effect: { attack: 10, defense: -10 } },
  { id: 'shore_defense', text: "Shore up the defense", effect: { attack: -10, defense: 10 } },
  { id: 'target_player', text: "Target our key forward more", effect: { keyForward: 15 } },
  { id: 'run_through_midfield', text: "Run the ball through the middle", effect: { midfield: 10 } },
  { id: 'use_the_corridor', text: "Use the corridor more", effect: { transition: 10 } },
  { id: 'slow_down', text: "Slow the game down", effect: { tempo: -15, fatigue: -5 } },
  { id: 'speed_up', text: "Increase the tempo", effect: { tempo: 15, fatigue: 10 } },
  { id: 'spray', text: "Give them a spray - lift the intensity!", effect: { intensity: 20, morale: -5 } },
  { id: 'encourage', text: "Encourage the group - stay positive", effect: { morale: 10, focus: 5 } }
]

// Match tactics for live adjustments
const matchTactics = ref({
  attack: 50, // 0-100
  defense: 50,
  tempo: 50,
  intensity: 50,
  focus: 50
})

// Press conference questions
const pressConferenceQuestions = ref([])
const pressConferenceAnswers = ref([])
const currentPressQuestion = ref(0)

const pressQuestionPool = [
  { q: "Your thoughts on today's performance?", context: 'general', answers: [
    { text: "We executed the game plan well.", effect: { media: 5 } },
    { text: "Plenty to work on at training.", effect: { media: 0 } },
    { text: "The boys gave everything out there.", effect: { media: 3, playerMorale: 5 } },
    { text: "I'm not going to discuss that.", effect: { media: -10 } }
  ]},
  { q: "There seemed to be some confusion in defense. What happened?", context: 'loss', answers: [
    { text: "We need to be better. I take responsibility.", effect: { media: 10, boardConfidence: 5 } },
    { text: "They played well, credit to them.", effect: { media: 5 } },
    { text: "I won't be making excuses.", effect: { media: 3 } },
    { text: "Our structures were fine, just didn't execute.", effect: { media: -5 } }
  ]},
  { q: "Was that the best performance of the season?", context: 'win', answers: [
    { text: "One of them, but we can still improve.", effect: { media: 10 } },
    { text: "We've set a standard now. Have to maintain it.", effect: { media: 5, playerMorale: 5 } },
    { text: "Every win is important, we take it game by game.", effect: { media: 3 } },
    { text: "Yes, outstanding from everyone.", effect: { media: 5, playerMorale: 10 } }
  ]},
  { q: "Your best player was outstanding today. Comments?", context: 'general', answers: [
    { text: "They've been working hard at training. Deserved.", effect: { media: 5, bestPlayerMorale: 15 } },
    { text: "That's the standard we expect every week.", effect: { media: 3 } },
    { text: "Great individual effort in a team game.", effect: { media: 5, bestPlayerMorale: 10 } },
    { text: "Next question.", effect: { media: -5 } }
  ]},
  { q: "What's the message to the fans after that result?", context: 'loss', answers: [
    { text: "Stick with us. We'll bounce back.", effect: { media: 10, fanMorale: 5 } },
    { text: "They deserve better. We know that.", effect: { media: 5, fanMorale: 3 } },
    { text: "We're working hard behind the scenes.", effect: { media: 3 } },
    { text: "No comment on that.", effect: { media: -10 } }
  ]},
  { q: "Big game next week. How do you prepare?", context: 'general', answers: [
    { text: "Recovery first, then we'll review and prepare.", effect: { media: 5 } },
    { text: "One game at a time. Can't look too far ahead.", effect: { media: 3 } },
    { text: "We'll be ready. The group is focused.", effect: { media: 5 } },
    { text: "That's for the coaching staff to work out.", effect: { media: 0 } }
  ]}
]

// Commentary pool for match events
const commentaryPool = {
  goal: [
    "{player} takes the mark and GOALS! What a kick!",
    "GOAL! {player} makes no mistake from there!",
    "{player} with the banana! That's gone through!",
    "Set shot to {player}... YES! Right through the middle!",
    "{player} snaps truly! Goal!",
    "From the pocket, {player} threads the needle! GOAL!",
    "{player} marks on the lead and converts! Brilliant!",
    "What a grab by {player}! And the kick is... GOAL!"
  ],
  behind: [
    "{player}'s kick drifts just wide. Behind.",
    "Touched on the line! Behind only.",
    "{player} pushes it left. Point only.",
    "So close! {player}'s shot just misses.",
    "Hit the post! {player} will be disappointed with that."
  ],
  mark: [
    "Towering mark by {player}!",
    "{player} reads it beautifully and takes a strong grab.",
    "Contested mark! {player} comes down with it!",
    "{player} with safe hands in the back line."
  ],
  tackle: [
    "Crunching tackle by {player}!",
    "{player} won't let them go! Great pressure.",
    "Tackled! {player} applies the heat.",
    "{player} with the shutdown tackle."
  ],
  clearance: [
    "{player} wins the clearance!",
    "Out of the middle - {player} gets it away.",
    "{player} bursts through the pack!",
    "Clean hands from {player} in the contest."
  ],
  turnover: [
    "Turnover! Loose kick picked off.",
    "Intercept mark! That's a big play.",
    "Coughed it up under pressure. Opportunity here.",
    "Poor disposal. They've turned it over."
  ],
  injury: [
    "{player} is down and looks hurt!",
    "Trainers out to {player}. This doesn't look good.",
    "{player} clutching their leg. Might have to come off.",
    "Physios attending to {player} on the ground."
  ],
  momentum: [
    "The momentum is shifting here!",
    "They're on a roll! Can't stop them!",
    "The crowd is getting into this!",
    "Sensing blood here - they're pressing hard!"
  ],
  quarterBreak: [
    "That's the siren! End of Q{quarter}.",
    "Siren sounds - time for a break.",
    "Quarter time. {homeScore} to {awayScore}.",
    "End of the {ordinal} quarter."
  ]
}

// Simulation interval reference
let matchInterval = null

// League standings
const standings = ref([
  { team: teamName.value, played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Richmond Tigers', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Collingwood Magpies', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Carlton Blues', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Geelong Cats', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Sydney Swans', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'Brisbane Lions', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 },
  { team: 'West Coast Eagles', played: 0, won: 0, drawn: 0, lost: 0, pointsFor: 0, pointsAgainst: 0, percentage: 100, premiership: 0 }
])

// Staff management
const staff = ref([
  { id: 1, name: 'David Johnson', role: 'Assistant Coach', rating: 85, salary: 250000, morale: 80 },
  { id: 2, name: 'Sarah Williams', role: 'Fitness Coach', rating: 82, salary: 180000, morale: 85 },
  { id: 3, name: 'Michael Chen', role: 'Sports Scientist', rating: 88, salary: 200000, morale: 75 },
  { id: 4, name: 'Emma Roberts', role: 'Physio', rating: 90, salary: 220000, morale: 90 }
])

// Financial tracking
const finances = ref({
  weeklyIncome: 500000,
  weeklyExpenses: 0,
  weeklyWages: 0,
  matchDayRevenue: 0,
  totalIncome: 0,
  totalExpenses: 0,
  week: 1
})

// Media/Inbox system
const inbox = ref([
  {
    id: 1,
    date: 'Week 1',
    from: 'AFL Media',
    subject: 'Welcome to AFL Management',
    message: 'Welcome to your new role as manager of Melbourne Demons! The board expects great things from you this season.',
    read: false,
    type: 'news'
  }
])

const nextInboxId = ref(2)

// Calendar and Fixture System
const calendar = ref({
  currentDay: 1,
  currentRound: 1,
  totalRounds: 14, // Each team plays each other twice (home and away)
  daysPerRound: 7,
  season: 2025
})

const fixtures = ref([])
const fixturesGenerated = ref(false)

// --- FM-style date system & day-sync engine ---
const seasonStartDate = new Date(2025, 1, 3) // Mon 3 Feb 2025

const currentDate = computed(() => {
  const d = new Date(seasonStartDate)
  d.setDate(d.getDate() + (calendar.value.currentDay - 1))
  return d
})

const formattedDate = computed(() =>
  currentDate.value.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
)

const isContinuing = ref(false)

const continueGame = async () => {
  if (isContinuing.value || currentMatch.value?.active) return
  if (!fixturesGenerated.value) generateFixtures()
  isContinuing.value = true
  try {
    const seasonDays = calendar.value.totalRounds * calendar.value.daysPerRound
    while (calendar.value.currentDay < seasonDays) {
      const matchToday = simulateDay()
      if (matchToday) {
        activeTab.value = 'match'
        break
      }
      await new Promise(r => setTimeout(r, 150))
    }
  } finally {
    isContinuing.value = false
  }
}

// Fixtures are core game state — generate on first load
onMounted(() => {
  if (!fixturesGenerated.value) generateFixtures()
})

// Training system
const training = ref({
  intensity: 'medium', // low, medium, high
  focus: 'balanced', // balanced, attack, defense, fitness
  lastTrainingDay: 0
})

// Chat system
const chatPerson = ref(null) // Currently selected person to chat with
const chatHistory = ref({}) // { personId: [{ from: 'user'|'person', message: '', timestamp: '' }] }
const chatInput = ref('')

// Inbox system
const inboxFilter = ref('all')
const inboxSearch = ref('')
const selectedMessage = ref(null)
const inboxSortBy = ref('date') // date, priority, from
const showArchived = ref(false)
const replyText = ref('')
const showReplyBox = ref(false)

const inboxFilterLabel = computed(() => {
  const labels = {
    all: 'All Messages',
    unread: 'Unread Messages',
    starred: 'Starred',
    urgent: 'Urgent',
    match: 'Match Reports',
    news: 'News & Updates',
    staff: 'Staff Messages',
    finance: 'Financial Reports',
    transfer: 'Transfer News',
    board: 'Board Messages',
    media: 'Media & Press'
  }
  return labels[inboxFilter.value] || 'Messages'
})

const filteredInbox = computed(() => {
  let messages = [...inbox.value]

  // Filter archived
  if (!showArchived.value) {
    messages = messages.filter(m => !m.archived)
  }

  // Filter by type
  if (inboxFilter.value === 'unread') {
    messages = messages.filter(m => !m.read)
  } else if (inboxFilter.value === 'starred') {
    messages = messages.filter(m => m.starred)
  } else if (inboxFilter.value === 'urgent') {
    messages = messages.filter(m => m.priority === 'urgent')
  } else if (inboxFilter.value !== 'all') {
    messages = messages.filter(m => m.type === inboxFilter.value)
  }

  // Search filter
  if (inboxSearch.value.trim()) {
    const search = inboxSearch.value.toLowerCase()
    messages = messages.filter(m =>
      m.subject.toLowerCase().includes(search) ||
      m.message.toLowerCase().includes(search) ||
      m.from.toLowerCase().includes(search)
    )
  }

  // Sort
  if (inboxSortBy.value === 'priority') {
    const priorityOrder = { urgent: 0, high: 1, normal: 2, low: 3 }
    messages.sort((a, b) => (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2))
  } else if (inboxSortBy.value === 'from') {
    messages.sort((a, b) => a.from.localeCompare(b.from))
  }

  return messages
})

const urgentCount = computed(() => inbox.value.filter(m => m.priority === 'urgent' && !m.read).length)
const starredCount = computed(() => inbox.value.filter(m => m.starred).length)

const selectMessage = (message) => {
  selectedMessage.value = message
  markAsRead(message.id)
  showReplyBox.value = false
  replyText.value = ''
}

const markAllAsRead = () => {
  inbox.value.forEach(m => m.read = true)
}

const deleteAllRead = () => {
  inbox.value = inbox.value.filter(m => !m.read)
}

const toggleStar = (messageId) => {
  const msg = inbox.value.find(m => m.id === messageId)
  if (msg) msg.starred = !msg.starred
}

const archiveMessage = (messageId) => {
  const msg = inbox.value.find(m => m.id === messageId)
  if (msg) msg.archived = true
  if (selectedMessage.value?.id === messageId) selectedMessage.value = null
}

const sendReply = () => {
  if (!replyText.value.trim() || !selectedMessage.value) return

  // Add reply to conversation thread
  if (!selectedMessage.value.replies) selectedMessage.value.replies = []
  selectedMessage.value.replies.push({
    from: 'You',
    message: replyText.value,
    date: `Day ${calendar.value.currentDay}`
  })

  // Generate auto-response after a delay
  const originalFrom = selectedMessage.value.from
  setTimeout(() => {
    if (!selectedMessage.value?.replies) return
    const responses = [
      "Thanks for getting back to me, coach. I appreciate it.",
      "Understood. I'll keep that in mind.",
      "Good to hear from you. Let's discuss more soon.",
      "Thanks coach, that makes sense.",
      "I'll take that on board. Cheers!"
    ]
    selectedMessage.value.replies.push({
      from: originalFrom,
      message: responses[Math.floor(Math.random() * responses.length)],
      date: `Day ${calendar.value.currentDay}`
    })
  }, 1500)

  replyText.value = ''
  showReplyBox.value = false
}

const getMessageIcon = (type) => {
  const icons = {
    match: '🏉',
    news: '📰',
    staff: '👔',
    finance: '💰',
    transfer: '🔄',
    board: '🏛️',
    media: '📺',
    injury: '🏥',
    contract: '📝',
    scout: '🔍'
  }
  return icons[type] || '📧'
}

const getPriorityClass = (priority) => {
  return {
    urgent: 'priority-urgent',
    high: 'priority-high',
    normal: '',
    low: 'priority-low'
  }[priority] || ''
}

// Chat response templates
const chatResponses = {
  greeting: [
    "G'day coach! How can I help you?",
    "Hey boss, what's on your mind?",
    "Good to see you coach!",
    "Always happy to chat, coach."
  ],
  performance: [
    "I'm feeling good about my form lately!",
    "I think I can do better. I'm working hard in training.",
    "Thanks coach, I'll keep giving my all for the team.",
    "The boys and I are really clicking at the moment."
  ],
  morale: [
    "I'm loving it here, coach!",
    "Morale in the group is really high right now.",
    "We're all behind you, coach.",
    "The team spirit is fantastic!"
  ],
  transfer: [
    "I'm committed to this club, coach.",
    "This is where I want to be.",
    "Not interested in leaving, this is my team.",
    "I'm here for the long haul, coach."
  ],
  injury: [
    "I'm working with the physio to get back ASAP.",
    "Frustrating to be out, but I'll be back stronger.",
    "The recovery is going well, coach.",
    "Can't wait to get back out there!"
  ],
  tactics: [
    "I'm ready to play wherever you need me, coach.",
    "I think we're set up well tactically.",
    "The game plan is clear to all of us.",
    "Love the way we're playing at the moment."
  ],
  staff: [
    "The team is working really well together.",
    "I'm here to help the club succeed in any way I can.",
    "Communication with the players is excellent.",
    "Happy to be part of this coaching setup."
  ]
}

// News story templates for enhanced inbox
const newsTemplates = [
  { type: 'league', templates: [
    'The AFL season is heating up as teams battle for finals positions.',
    'Brownlow Medal race intensifies with several players in contention.',
    'Record crowds expected for this weekend\'s blockbuster matches.',
    'AFL Commission announces new rule changes for next season.',
    'Rising star nominations announced - several young guns impress.'
  ]},
  { type: 'rivalry', templates: [
    'Local derby coming up - fans excited for the clash!',
    'Historic rivalry renewed as two powerhouses prepare to meet.',
    'Trash talk heating up between rival coaches ahead of match.'
  ]},
  { type: 'sponsor', templates: [
    'Major sponsor interested in partnering with the club.',
    'Sponsorship revenue up 15% this quarter.',
    'New merchandise deal could boost club finances.'
  ]},
  { type: 'fan', templates: [
    'Fans celebrate team\'s recent form with street parade.',
    'Social media buzzing after latest victory.',
    'Fan engagement at all-time high this season.',
    'Supporters group raises funds for club facilities.'
  ]},
  { type: 'board', templates: [
    'Board pleased with direction of the club.',
    'Club president praises coaching staff and players.',
    'Long-term strategic plan unveiled by board.',
    'Board discusses facility upgrades for training ground.'
  ]},
  { type: 'rumor', templates: [
    'Transfer speculation: rival club eyeing one of our stars.',
    'Rumors of player discontent dismissed by management.',
    'Media reports link club with high-profile recruit.',
    'Opposition clubs reportedly interested in our young talent.'
  ]}
]

// Computed properties
const sortedStandings = computed(() => {
  return [...standings.value].sort((a, b) => {
    if (b.premiership !== a.premiership) return b.premiership - a.premiership
    if (b.percentage !== a.percentage) return b.percentage - a.percentage
    return b.pointsFor - a.pointsFor
  })
})

const teamOverall = computed(() => {
  const total = squad.value.reduce((sum, player) => sum + player.overall, 0)
  return Math.round(total / squad.value.length)
})

const topScorers = computed(() => {
  return [...squad.value]
    .filter(p => p.goals > 0)
    .sort((a, b) => b.goals - a.goals)
    .slice(0, 5)
})

const availableOpponents = computed(() => {
  return standings.value
    .filter(team => team.team !== teamName.value)
    .map(team => team.team)
})

const unreadMessages = computed(() => {
  return inbox.value.filter(msg => !msg.read).length
})

const totalWeeklyWages = computed(() => {
  const playerWages = squad.value.reduce((sum, player) => sum + (player.value * 0.001), 0) // 0.1% of value as weekly wage
  const staffWages = staff.value.reduce((sum, member) => sum + (member.salary / 52), 0) // Annual salary / 52 weeks
  return Math.round(playerWages + staffWages)
})

const weeklyBalance = computed(() => {
  return finances.value.weeklyIncome - totalWeeklyWages.value
})

// ============================================
// FINANCE DASHBOARD COMPUTED PROPERTIES
// ============================================

// Salary Cap System
const salaryCap = computed(() => {
  const total = 15000000 // $15M AFL salary cap
  const used = squad.value.reduce((sum, p) => sum + (p.value * 0.02), 0) // 2% of value as annual salary
  return {
    total,
    used,
    available: Math.max(0, total - used),
    usedPercent: Math.min(100, (used / total) * 100)
  }
})

// Transfer Budget
const transferBudget = computed(() => {
  return Math.max(0, budget.value * 0.3) // 30% of balance available for transfers
})

// Revenue Streams
const membershipCount = computed(() => {
  const clubRep = currentClub.value?.reputation || 50
  return Math.floor(20000 + (clubRep * 500) + Math.random() * 5000)
})

const membershipRevenue = computed(() => membershipCount.value * 150) // $150 per member

const sponsorshipRevenue = computed(() => {
  const clubRep = currentClub.value?.reputation || 50
  return Math.floor(2000000 + (clubRep * 50000))
})

const broadcastRevenue = computed(() => {
  return 8000000 // Fixed AFL distribution share
})

const commercialRevenue = computed(() => {
  const clubRep = currentClub.value?.reputation || 50
  return Math.floor(500000 + (clubRep * 20000))
})

const totalRevenue = computed(() => {
  return finances.value.matchDayRevenue + membershipRevenue.value +
         sponsorshipRevenue.value + broadcastRevenue.value + commercialRevenue.value
})

// Expense Calculations
const playerWagesAnnual = computed(() => {
  return squad.value.reduce((sum, p) => sum + (p.value * 0.02), 0)
})

const staffWagesAnnual = computed(() => {
  return staff.value.reduce((sum, s) => sum + s.salary, 0)
})

const facilitiesCost = computed(() => {
  return 2000000 // $2M facilities cost
})

const travelCost = computed(() => {
  return 1500000 // $1.5M travel budget
})

const adminCost = computed(() => {
  return 1000000 // $1M admin
})

const totalExpenses = computed(() => {
  return playerWagesAnnual.value + staffWagesAnnual.value +
         facilitiesCost.value + travelCost.value + adminCost.value
})

// Season Projection
const seasonProjection = computed(() => {
  const remainingWeeks = 52 - finances.value.week
  const weeklyNet = weeklyBalance.value
  return budget.value + (weeklyNet * remainingWeeks)
})

// Wage Breakdown
const sortedByWage = computed(() => {
  return [...squad.value].sort((a, b) => b.value - a.value)
})

const topPaidPlayers = computed(() => sortedByWage.value.slice(0, 5))

const topEarnersTotal = computed(() => {
  return sortedByWage.value.slice(0, 3).reduce((sum, p) => sum + (p.value * 0.02), 0)
})

const midTierTotal = computed(() => {
  return sortedByWage.value.slice(3, 13).reduce((sum, p) => sum + (p.value * 0.02), 0)
})

const rookiesTotal = computed(() => {
  return sortedByWage.value.slice(13).reduce((sum, p) => sum + (p.value * 0.02), 0)
})

const topEarnerPercent = computed(() => (topEarnersTotal.value / salaryCap.value.total) * 100)
const midTierPercent = computed(() => (midTierTotal.value / salaryCap.value.total) * 100)
const rookiePercent = computed(() => (rookiesTotal.value / salaryCap.value.total) * 100)

// Performance Metrics
const winRate = computed(() => {
  const team = standings.value.find(t => t.team === teamName.value)
  if (!team || team.played === 0) return 0
  return Math.round((team.won / team.played) * 100)
})

const avgAttendance = computed(() => {
  const team = standings.value.find(t => t.team === teamName.value)
  if (!team || team.played === 0) return 35000
  return Math.floor(finances.value.matchDayRevenue / 50 / Math.max(1, team.played))
})

const revenuePerGame = computed(() => {
  const team = standings.value.find(t => t.team === teamName.value)
  if (!team || team.played === 0) return 0
  return Math.floor(finances.value.matchDayRevenue / team.played)
})

// Enhanced Match Engine with Tactical Depth
const calculateTeamStrength = (isOurTeam) => {
  if (!isOurTeam) {
    // Opponent strength (70-85 range, can get from scout report)
    const opponent = currentMatch.value.opponent
    const scoutData = scoutReports.value[opponent]
    return scoutData ? scoutData.rating : 75
  }

  // Calculate our team strength based on multiple factors
  const availablePlayers = squad.value.filter(p => !p.injured && !p.suspended)

  let strength = 0
  let playerCount = 0

  availablePlayers.forEach(player => {
    // Base from overall rating
    let playerStrength = player.overall

    // Form modifier (-10 to +10)
    playerStrength += (player.form - 7) * 3

    // Morale modifier (-5 to +5)
    playerStrength += (player.morale - 75) / 5

    // Fitness modifier (-10 to 0)
    if (player.fitness < 90) {
      playerStrength -= (90 - player.fitness) / 5
    }

    strength += playerStrength
    playerCount++
  })

  return playerCount > 0 ? strength / playerCount : 70
}

const getTacticalModifier = (attacking) => {
  let modifier = 0

  // Formation impact
  if (attacking) {
    if (tactics.value.formation === 'Attacking') modifier += 0.15
    if (tactics.value.formation === 'Defensive') modifier -= 0.1
  } else {
    if (tactics.value.formation === 'Defensive') modifier += 0.15
    if (tactics.value.formation === 'Attacking') modifier -= 0.1
  }

  // Playing style impact
  if (attacking) {
    if (tactics.value.playingStyle === 'Direct') modifier += 0.1
    if (tactics.value.playingStyle === 'Counter-Attack') modifier += 0.05
  }

  // Tempo impact
  if (tactics.value.tempo === 'Fast') modifier += 0.05
  if (tactics.value.tempo === 'Slow') modifier -= 0.05

  // Pressing impact on defense
  if (!attacking) {
    if (tactics.value.pressing === 'High') modifier += 0.1
    if (tactics.value.pressing === 'Low') modifier -= 0.05
  }

  return 1 + modifier
}

const simulateMatchTick = () => {
  const ourStrength = calculateTeamStrength(true)
  const opponentStrength = calculateTeamStrength(false)

  // Apply tactical modifiers
  const ourAttack = ourStrength * getTacticalModifier(true)
  const ourDefense = ourStrength * getTacticalModifier(false)
  const oppAttack = opponentStrength * (1 + (Math.random() * 0.2 - 0.1)) // Small random variance
  const oppDefense = opponentStrength * (1 + (Math.random() * 0.2 - 0.1))

  // Calculate possession chance (0-1)
  const totalStrength = ourStrength + opponentStrength
  const ourPossessionChance = ourStrength / totalStrength

  // Home advantage
  const homeBonus = currentMatch.value.isHome ? 0.05 : -0.05
  const adjustedChance = ourPossessionChance + homeBonus

  // Determine who has possession
  const wePossess = Math.random() < adjustedChance

  // Scoring attempt chance based on tactics and strength
  const baseChance = 0.04 // 4% per minute
  const attackingBonus = wePossess ?
    (ourAttack / oppDefense) * baseChance :
    (oppAttack / ourDefense) * baseChance

  return {
    scoringChance: attackingBonus,
    wePossess: wePossess,
    ourAttack,
    ourDefense,
    oppAttack,
    oppDefense
  }
}

// ============================================
// NEW MATCH DAY FUNCTIONS
// ============================================

// Available players for selection (not injured/suspended)
const availablePlayers = computed(() => {
  return squad.value.filter(p => !p.injured && !p.suspended)
})

// Auto-select best available team
const autoSelectTeam = () => {
  const available = [...availablePlayers.value]

  // Sort by overall rating
  available.sort((a, b) => b.overall - a.overall)

  // Fill on field first (up to 18), then interchange (up to 4),
  // then emergencies with whatever remains - works for any squad size
  selectedTeam.value.onField = available.slice(0, 18)
  selectedTeam.value.interchange = available.slice(18, 22)
  selectedTeam.value.emergencies = available.slice(22)
}

// Toggle player selection
const togglePlayerSelection = (player) => {
  const onFieldIdx = selectedTeam.value.onField.findIndex(p => p.id === player.id)
  const interchangeIdx = selectedTeam.value.interchange.findIndex(p => p.id === player.id)
  const emergencyIdx = selectedTeam.value.emergencies.findIndex(p => p.id === player.id)

  if (onFieldIdx !== -1) {
    // Move from on field to interchange if space
    selectedTeam.value.onField.splice(onFieldIdx, 1)
    if (selectedTeam.value.interchange.length < 4) {
      selectedTeam.value.interchange.push(player)
    }
  } else if (interchangeIdx !== -1) {
    // Move from interchange to emergency
    selectedTeam.value.interchange.splice(interchangeIdx, 1)
    if (selectedTeam.value.emergencies.length < 4) {
      selectedTeam.value.emergencies.push(player)
    }
  } else if (emergencyIdx !== -1) {
    // Remove from emergencies
    selectedTeam.value.emergencies.splice(emergencyIdx, 1)
  } else {
    // Add to on field if space, else interchange, else emergencies
    if (selectedTeam.value.onField.length < 18) {
      selectedTeam.value.onField.push(player)
    } else if (selectedTeam.value.interchange.length < 4) {
      selectedTeam.value.interchange.push(player)
    } else if (selectedTeam.value.emergencies.length < 4) {
      selectedTeam.value.emergencies.push(player)
    }
  }
}

// Get player selection status
const getPlayerSelectionStatus = (player) => {
  if (selectedTeam.value.onField.find(p => p.id === player.id)) return 'onField'
  if (selectedTeam.value.interchange.find(p => p.id === player.id)) return 'interchange'
  if (selectedTeam.value.emergencies.find(p => p.id === player.id)) return 'emergency'
  return 'notSelected'
}

// Initialize match day - go to pre-match screen
const initMatchDay = (opponentName) => {
  if (!opponentName) {
    opponentName = availableOpponents.value[Math.floor(Math.random() * availableOpponents.value.length)]
  }

  // Find opponent club data
  const opponentClub = aflClubs.value.find(c => c.name === opponentName) || {
    name: opponentName,
    reputation: 60,
    colors: { primary: '#333', secondary: '#666' }
  }

  // Generate opponent squad for stats tracking
  const opponentPlayers = generateOpponentSquad(opponentClub)

  // Determine venue
  const isHome = Math.random() > 0.5
  const venue = isHome ? (currentClub.value?.homeGround || 'MCG') : opponentClub.homeGround || 'MCG'

  // Weather conditions
  const weatherOptions = ['Fine', 'Overcast', 'Light Rain', 'Heavy Rain', 'Windy', 'Hot', 'Cold']
  const weather = weatherOptions[Math.floor(Math.random() * weatherOptions.length)]

  // Calculate attendance
  const baseAttendance = isHome ? 35000 : 25000
  const reputationBonus = ((currentClub.value?.reputation || 50) + opponentClub.reputation) * 100
  const attendance = Math.floor(baseAttendance + reputationBonus + Math.random() * 15000)

  currentMatch.value = {
    active: false,
    opponent: opponentName,
    opponentClub: opponentClub,
    homeTeam: isHome ? teamName.value : opponentName,
    awayTeam: isHome ? opponentName : teamName.value,
    homeGoals: 0,
    homeBehinds: 0,
    awayGoals: 0,
    awayBehinds: 0,
    quarter: 1,
    minute: 0,
    events: [],
    isHome: isHome,
    possession: { home: 0, away: 0 },
    momentum: 0,
    paused: false,
    quarterScores: {
      home: [0, 0, 0, 0],
      away: [0, 0, 0, 0]
    },
    playerStats: {},
    opponentPlayers: opponentPlayers,
    bestOnGround: null,
    attendance: attendance,
    weather: weather,
    venue: venue
  }

  // Initialize player stats
  squad.value.forEach(p => {
    currentMatch.value.playerStats[p.id] = {
      disposals: 0,
      kicks: 0,
      handballs: 0,
      marks: 0,
      tackles: 0,
      goals: 0,
      behinds: 0,
      rating: 5.0
    }
  })

  // Reset captain's address
  selectedCaptainAddress.value = null

  // Reset match tactics to balanced
  matchTactics.value = {
    attack: 50,
    defense: 50,
    tempo: 50,
    intensity: 50,
    focus: 50
  }

  // Auto-select team
  autoSelectTeam()

  // Go to pre-match screen
  matchDayState.value = 'PRE_MATCH'
}

// Generate opponent squad for stats
const generateOpponentSquad = (club) => {
  const positions = ['FF', 'FF', 'CHF', 'HFF', 'HFF', 'RK', 'C', 'RV', 'RR', 'W', 'W', 'FB', 'CHB', 'HBF', 'HBF', 'FB', 'INT', 'INT']
  const firstNames = ['Josh', 'Sam', 'Ben', 'Chris', 'Matt', 'Luke', 'Adam', 'Tom', 'Jake', 'Zac', 'Nick', 'Cam', 'Dan', 'Will', 'Alex', 'Ryan', 'Jack', 'Max']
  const lastNames = ['Smith', 'Jones', 'Brown', 'Williams', 'Taylor', 'Wilson', 'Johnson', 'White', 'Martin', 'Anderson', 'Thompson', 'Walker', 'Harris', 'Clark', 'Lewis', 'Young', 'Hall', 'King']

  const clubStrength = (club.reputation || 60) / 100

  return positions.map((pos, idx) => {
    const baseOverall = 60 + Math.floor(clubStrength * 25) + Math.floor(Math.random() * 15)
    return {
      id: 1000 + idx,
      name: `${firstNames[idx % firstNames.length]} ${lastNames[idx % lastNames.length]}`,
      position: pos,
      overall: Math.min(95, Math.max(55, baseOverall))
    }
  })
}

// Confirm team selection and move to captain's address
const confirmTeamSelection = () => {
  if (selectedTeam.value.onField.length < 18) {
    alert('You need to select at least 18 players for the starting team!')
    return
  }
  matchDayState.value = 'TEAM_SELECTION'
}

// Select captain's address and start match
const selectCaptainAddress = (address) => {
  selectedCaptainAddress.value = address

  // Apply captain's address effects
  if (address.effect.focus) matchTactics.value.focus = Math.min(100, Math.max(0, matchTactics.value.focus + address.effect.focus))
  if (address.effect.intensity) matchTactics.value.intensity = Math.min(100, Math.max(0, matchTactics.value.intensity + address.effect.intensity))

  // Add event to match log
  currentMatch.value.events.unshift({
    minute: 0,
    quarter: 0,
    type: 'address',
    message: `📢 Coach's message: "${address.text}"`
  })

  // Start the match!
  startMatchSimulation()
}

// Start the actual match simulation
const startMatchSimulation = () => {
  currentMatch.value.active = true
  matchDayState.value = 'PLAYING'

  // Add match start event
  currentMatch.value.events.unshift({
    minute: 0,
    quarter: 1,
    type: 'start',
    message: `🏟️ Welcome to ${currentMatch.value.venue}! ${currentMatch.value.attendance.toLocaleString()} fans here today. Weather: ${currentMatch.value.weather}. ${currentMatch.value.homeTeam} vs ${currentMatch.value.awayTeam}. First bounce!`
  })

  runMatchSimulation()
}

// Main match simulation loop
const runMatchSimulation = () => {
  if (matchInterval) clearInterval(matchInterval)

  matchInterval = setInterval(() => {
    if (!currentMatch.value.active || currentMatch.value.paused) return

    // Check for quarter break
    if (currentMatch.value.minute > 0 && currentMatch.value.minute % 30 === 0 && currentMatch.value.quarter < 5) {
      // Quarter just ended
      const qtr = currentMatch.value.quarter

      // Record quarter scores
      const homeQtrScore = currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds
      const awayQtrScore = currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds
      currentMatch.value.quarterScores.home[qtr - 1] = homeQtrScore
      currentMatch.value.quarterScores.away[qtr - 1] = awayQtrScore

      if (qtr < 4) {
        // Quarter time break - pause for tactical adjustments
        currentMatch.value.events.unshift({
          minute: currentMatch.value.minute,
          quarter: qtr,
          type: 'quarter',
          message: `🔔 SIREN! End of Quarter ${qtr}. ${currentMatch.value.homeTeam} ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeQtrScore}) leads ${currentMatch.value.awayTeam} ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayQtrScore})`
        })

        currentMatch.value.paused = true
        matchDayState.value = 'QUARTER_BREAK'
        quarterBreakActions.value = []
        return
      }
    }

    // Check for full time
    if (currentMatch.value.minute >= 120) {
      clearInterval(matchInterval)
      matchInterval = null
      endMatchSimulation()
      return
    }

    // Advance the clock
    currentMatch.value.minute++
    currentMatch.value.quarter = Math.min(4, Math.ceil(currentMatch.value.minute / 30))

    // Simulate this minute
    simulateMinute()

  }, simulationSpeed.value)
}

// Simulate one minute of play
const simulateMinute = () => {
  const matchState = simulateMatchTick()

  // Track possession
  if (matchState.wePossess) {
    if (currentMatch.value.isHome) {
      currentMatch.value.possession.home++
    } else {
      currentMatch.value.possession.away++
    }
  } else {
    if (currentMatch.value.isHome) {
      currentMatch.value.possession.away++
    } else {
      currentMatch.value.possession.home++
    }
  }

  // Random match events
  const eventRoll = Math.random()

  // Scoring attempt (most common significant event)
  if (eventRoll < matchState.scoringChance) {
    handleScoringAttempt(matchState)
  }
  // Contested ball / clearance
  else if (eventRoll < 0.15) {
    handleContestEvent(matchState)
  }
  // Tackle / pressure
  else if (eventRoll < 0.20) {
    handleTackleEvent(matchState)
  }
  // Mark
  else if (eventRoll < 0.25) {
    handleMarkEvent(matchState)
  }
  // Injury (rare)
  else if (eventRoll > 0.998) {
    handleInjuryEvent()
  }

  // Update player stats periodically for general play
  if (Math.random() < 0.3) {
    updateGeneralStats(matchState)
  }
}

// Handle a scoring attempt
const handleScoringAttempt = (matchState) => {
  const isOurTeam = matchState.wePossess
  const scoringTeam = isOurTeam ? teamName.value : currentMatch.value.opponent
  const isHomeScore = (isOurTeam && currentMatch.value.isHome) || (!isOurTeam && !currentMatch.value.isHome)

  // Goal vs behind based on kicking skill and pressure
  let goalChance = 0.55 // Base 55% conversion

  if (isOurTeam) {
    // Our team - use actual player stats
    const activePlayers = selectedTeam.value.onField.concat(selectedTeam.value.interchange)
    const avgKicking = activePlayers.reduce((sum, p) => sum + p.attributes.kicking, 0) / activePlayers.length
    goalChance = 0.45 + (avgKicking / 100) * 0.3 // 45-75%

    // Tactical adjustments
    goalChance += (matchTactics.value.focus - 50) / 200 // -0.25 to +0.25

    // Form/fitness affect accuracy
    const avgForm = activePlayers.reduce((sum, p) => sum + p.form, 0) / activePlayers.length
    goalChance += (avgForm - 6.5) / 20 // Form bonus/penalty
  } else {
    // Opponent - use their club strength
    const oppStrength = currentMatch.value.opponentClub?.reputation || 60
    goalChance = 0.45 + (oppStrength / 100) * 0.3
  }

  const isGoal = Math.random() < goalChance

  if (isOurTeam) {
    // Select realistic scorer from our team
    const scorers = selectedTeam.value.onField.filter(p =>
      ['FF', 'CHF', 'HFF', 'RV', 'RR', 'C', 'W'].includes(p.position)
    )

    // Weight by form and position appropriateness
    const weights = scorers.map(p => {
      let weight = p.form
      if (['FF', 'CHF', 'HFF'].includes(p.position)) weight *= 1.5 // Forwards score more
      return weight
    })
    const totalWeight = weights.reduce((sum, w) => sum + w, 0)
    let random = Math.random() * totalWeight
    let scorer = scorers[0]

    for (let i = 0; i < scorers.length; i++) {
      random -= weights[i]
      if (random <= 0) {
        scorer = scorers[i]
        break
      }
    }

    if (isGoal) {
      if (isHomeScore) currentMatch.value.homeGoals++
      else currentMatch.value.awayGoals++

      scorer.goals++
      currentMatch.value.playerStats[scorer.id].goals++
      currentMatch.value.playerStats[scorer.id].rating = Math.min(10, currentMatch.value.playerStats[scorer.id].rating + 0.3)

      // Update momentum
      currentMatch.value.momentum += isHomeScore ? 12 : -12
      currentMatch.value.momentum = Math.max(-100, Math.min(100, currentMatch.value.momentum))

      // Commentary
      const commentary = commentaryPool.goal[Math.floor(Math.random() * commentaryPool.goal.length)]
        .replace('{player}', scorer.name)

      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        quarter: currentMatch.value.quarter,
        type: 'goal',
        team: scoringTeam,
        player: scorer.name,
        message: `⚽ GOAL! ${commentary}`
      })

      // Morale boost
      scorer.morale = Math.min(100, scorer.morale + 3)
      scorer.form = Math.min(10, scorer.form + 0.1)
    } else {
      if (isHomeScore) currentMatch.value.homeBehinds++
      else currentMatch.value.awayBehinds++

      scorer.behinds++
      currentMatch.value.playerStats[scorer.id].behinds++

      const commentary = commentaryPool.behind[Math.floor(Math.random() * commentaryPool.behind.length)]
        .replace('{player}', scorer.name)

      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        quarter: currentMatch.value.quarter,
        type: 'behind',
        team: scoringTeam,
        player: scorer.name,
        message: commentary
      })
    }
  } else {
    // Opponent scores
    const oppPlayer = currentMatch.value.opponentPlayers[Math.floor(Math.random() * 6)] // Pick from forwards

    if (isGoal) {
      if (isHomeScore) currentMatch.value.homeGoals++
      else currentMatch.value.awayGoals++

      currentMatch.value.momentum += isHomeScore ? 12 : -12
      currentMatch.value.momentum = Math.max(-100, Math.min(100, currentMatch.value.momentum))

      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        quarter: currentMatch.value.quarter,
        type: 'goal',
        team: scoringTeam,
        message: `⚽ GOAL to ${scoringTeam}! ${oppPlayer.name} converts.`
      })
    } else {
      if (isHomeScore) currentMatch.value.homeBehinds++
      else currentMatch.value.awayBehinds++

      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        quarter: currentMatch.value.quarter,
        type: 'behind',
        team: scoringTeam,
        message: `Behind to ${scoringTeam}. ${oppPlayer.name}'s shot drifts wide.`
      })
    }
  }
}

// Handle contested ball events
const handleContestEvent = (matchState) => {
  const player = selectedTeam.value.onField[Math.floor(Math.random() * selectedTeam.value.onField.length)]
  if (!player) return

  currentMatch.value.playerStats[player.id].disposals++

  if (Math.random() < 0.3) { // 30% chance to show clearance event
    const commentary = commentaryPool.clearance[Math.floor(Math.random() * commentaryPool.clearance.length)]
      .replace('{player}', player.name)

    currentMatch.value.events.unshift({
      minute: currentMatch.value.minute,
      quarter: currentMatch.value.quarter,
      type: 'clearance',
      player: player.name,
      message: commentary
    })

    currentMatch.value.playerStats[player.id].rating = Math.min(10, currentMatch.value.playerStats[player.id].rating + 0.05)
  }
}

// Handle tackle events
const handleTackleEvent = (matchState) => {
  const player = selectedTeam.value.onField[Math.floor(Math.random() * selectedTeam.value.onField.length)]
  if (!player) return

  currentMatch.value.playerStats[player.id].tackles++

  if (Math.random() < 0.2) { // 20% chance to show tackle event
    const commentary = commentaryPool.tackle[Math.floor(Math.random() * commentaryPool.tackle.length)]
      .replace('{player}', player.name)

    currentMatch.value.events.unshift({
      minute: currentMatch.value.minute,
      quarter: currentMatch.value.quarter,
      type: 'tackle',
      player: player.name,
      message: commentary
    })

    currentMatch.value.playerStats[player.id].rating = Math.min(10, currentMatch.value.playerStats[player.id].rating + 0.05)
  }
}

// Handle mark events
const handleMarkEvent = (matchState) => {
  const player = selectedTeam.value.onField[Math.floor(Math.random() * selectedTeam.value.onField.length)]
  if (!player) return

  currentMatch.value.playerStats[player.id].marks++

  if (Math.random() < 0.25) { // 25% chance to show mark event
    const commentary = commentaryPool.mark[Math.floor(Math.random() * commentaryPool.mark.length)]
      .replace('{player}', player.name)

    currentMatch.value.events.unshift({
      minute: currentMatch.value.minute,
      quarter: currentMatch.value.quarter,
      type: 'mark',
      player: player.name,
      message: commentary
    })

    currentMatch.value.playerStats[player.id].rating = Math.min(10, currentMatch.value.playerStats[player.id].rating + 0.05)
  }
}

// Handle injury events
const handleInjuryEvent = () => {
  const healthyPlayers = selectedTeam.value.onField.filter(p => !p.injured)
  if (healthyPlayers.length === 0) return

  const player = healthyPlayers[Math.floor(Math.random() * healthyPlayers.length)]

  // Fitness affects injury risk
  const injuryChance = (100 - player.fitness) / 100
  if (Math.random() > injuryChance) return // Avoided injury

  player.injured = true
  player.injuryDaysRemaining = Math.floor(Math.random() * 21) + 7 // 1-4 weeks

  const commentary = commentaryPool.injury[Math.floor(Math.random() * commentaryPool.injury.length)]
    .replace('{player}', player.name)

  currentMatch.value.events.unshift({
    minute: currentMatch.value.minute,
    quarter: currentMatch.value.quarter,
    type: 'injury',
    player: player.name,
    message: `🚑 ${commentary}`
  })

  // Move player off field if we have interchange
  if (selectedTeam.value.interchange.length > 0) {
    const replacement = selectedTeam.value.interchange.shift()
    const idx = selectedTeam.value.onField.findIndex(p => p.id === player.id)
    if (idx !== -1) {
      selectedTeam.value.onField[idx] = replacement

      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        quarter: currentMatch.value.quarter,
        type: 'sub',
        message: `🔄 ${replacement.name} comes on for the injured ${player.name}`
      })
    }
  }
}

// Update general stats for players
const updateGeneralStats = (matchState) => {
  const player = selectedTeam.value.onField[Math.floor(Math.random() * selectedTeam.value.onField.length)]
  if (!player || !currentMatch.value.playerStats[player.id]) return

  // Random stat updates
  if (Math.random() < 0.4) {
    currentMatch.value.playerStats[player.id].kicks++
    currentMatch.value.playerStats[player.id].disposals++
  }
  if (Math.random() < 0.3) {
    currentMatch.value.playerStats[player.id].handballs++
    currentMatch.value.playerStats[player.id].disposals++
  }
}

// Resume from quarter break
const resumeFromQuarterBreak = () => {
  currentMatch.value.quarter++
  currentMatch.value.minute++ // advance past the boundary so the break doesn't re-trigger
  currentMatch.value.paused = false
  matchDayState.value = 'PLAYING'

  // Apply quarter break actions
  quarterBreakActions.value.forEach(action => {
    const actionDef = availableQuarterActions.find(a => a.id === action)
    if (actionDef && actionDef.effect) {
      if (actionDef.effect.attack) matchTactics.value.attack = Math.min(100, Math.max(0, matchTactics.value.attack + actionDef.effect.attack))
      if (actionDef.effect.defense) matchTactics.value.defense = Math.min(100, Math.max(0, matchTactics.value.defense + actionDef.effect.defense))
      if (actionDef.effect.tempo) matchTactics.value.tempo = Math.min(100, Math.max(0, matchTactics.value.tempo + actionDef.effect.tempo))
      if (actionDef.effect.intensity) matchTactics.value.intensity = Math.min(100, Math.max(0, matchTactics.value.intensity + actionDef.effect.intensity))
      if (actionDef.effect.morale) {
        selectedTeam.value.onField.forEach(p => {
          p.morale = Math.min(100, Math.max(0, p.morale + actionDef.effect.morale))
        })
      }
    }
  })

  currentMatch.value.events.unshift({
    minute: currentMatch.value.minute,
    quarter: currentMatch.value.quarter,
    type: 'quarter_start',
    message: `🔔 Quarter ${currentMatch.value.quarter} underway!`
  })

  runMatchSimulation()
}

// Toggle quarter break action
const toggleQuarterAction = (actionId) => {
  const idx = quarterBreakActions.value.indexOf(actionId)
  if (idx !== -1) {
    quarterBreakActions.value.splice(idx, 1)
  } else if (quarterBreakActions.value.length < 2) { // Max 2 actions per break
    quarterBreakActions.value.push(actionId)
  }
}

// Make live substitution
const makeSubstitution = (offPlayer, onPlayer) => {
  const offIdx = selectedTeam.value.onField.findIndex(p => p.id === offPlayer.id)
  const onIdx = selectedTeam.value.interchange.findIndex(p => p.id === onPlayer.id)

  if (offIdx === -1 || onIdx === -1) return

  // Swap players
  selectedTeam.value.onField[offIdx] = onPlayer
  selectedTeam.value.interchange[onIdx] = offPlayer

  currentMatch.value.events.unshift({
    minute: currentMatch.value.minute,
    quarter: currentMatch.value.quarter,
    type: 'sub',
    message: `🔄 Substitution: ${onPlayer.name} on, ${offPlayer.name} to the bench`
  })
}

// End match simulation
const endMatchSimulation = () => {
  currentMatch.value.active = false

  // Record final quarter score
  const finalHomeScore = currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds
  const finalAwayScore = currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds
  currentMatch.value.quarterScores.home[3] = finalHomeScore
  currentMatch.value.quarterScores.away[3] = finalAwayScore

  // Calculate best on ground
  let bestPlayer = null
  let bestRating = 0

  selectedTeam.value.onField.concat(selectedTeam.value.interchange).forEach(player => {
    const stats = currentMatch.value.playerStats[player.id]
    if (stats && stats.rating > bestRating) {
      bestRating = stats.rating
      bestPlayer = player
    }
  })

  currentMatch.value.bestOnGround = bestPlayer

  // Determine result
  const weWon = (currentMatch.value.isHome && finalHomeScore > finalAwayScore) ||
                (!currentMatch.value.isHome && finalAwayScore > finalHomeScore)
  const weLost = (currentMatch.value.isHome && finalHomeScore < finalAwayScore) ||
                 (!currentMatch.value.isHome && finalAwayScore < finalHomeScore)

  // Update standings
  const ourTeam = standings.value.find(t => t.team === teamName.value)
  const opponentTeam = standings.value.find(t => t.team === currentMatch.value.opponent)

  const ourScore = currentMatch.value.isHome ? finalHomeScore : finalAwayScore
  const theirScore = currentMatch.value.isHome ? finalAwayScore : finalHomeScore

  if (ourTeam) {
    ourTeam.played++
    ourTeam.pointsFor += ourScore
    ourTeam.pointsAgainst += theirScore

    if (weWon) {
      ourTeam.won++
      ourTeam.premiership += 4
      manager.value.wins++
    } else if (weLost) {
      ourTeam.lost++
      manager.value.losses++
    } else {
      ourTeam.drawn++
      ourTeam.premiership += 2
      manager.value.draws++
    }

    ourTeam.percentage = ourTeam.pointsAgainst > 0 ? (ourTeam.pointsFor / ourTeam.pointsAgainst * 100) : 100
  }

  if (opponentTeam) {
    opponentTeam.played++
    opponentTeam.pointsFor += theirScore
    opponentTeam.pointsAgainst += ourScore

    if (weLost) {
      opponentTeam.won++
      opponentTeam.premiership += 4
    } else if (weWon) {
      opponentTeam.lost++
    } else {
      opponentTeam.drawn++
      opponentTeam.premiership += 2
    }

    opponentTeam.percentage = opponentTeam.pointsAgainst > 0 ? (opponentTeam.pointsFor / opponentTeam.pointsAgainst * 100) : 100
  }

  // Update player match counts and form
  selectedTeam.value.onField.concat(selectedTeam.value.interchange).forEach(player => {
    player.matches++
    const stats = currentMatch.value.playerStats[player.id]
    if (stats) {
      // Update form based on match performance
      const performanceBonus = (stats.rating - 6) / 10
      player.form = Math.min(10, Math.max(4, player.form + performanceBonus))
      player.formHistory.push(player.form)
      if (player.formHistory.length > 10) player.formHistory.shift()
    }
  })

  // Add match revenue
  const matchRevenue = currentMatch.value.attendance * 50
  finances.value.matchDayRevenue += matchRevenue
  budget.value += matchRevenue

  // Final siren event
  const resultText = weWon ? '🏆 VICTORY!' : weLost ? '😞 Defeat.' : '🤝 Draw!'
  currentMatch.value.events.unshift({
    minute: 120,
    quarter: 4,
    type: 'fulltime',
    message: `🔔 FULL TIME! ${resultText} ${currentMatch.value.homeTeam} ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${finalHomeScore}) - ${currentMatch.value.awayTeam} ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${finalAwayScore})`
  })

  matchDayState.value = 'POST_MATCH'
}

// Go to press conference
const goToPressConference = () => {
  // Select appropriate questions based on result
  const weWon = (currentMatch.value.isHome && (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds) > (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds)) ||
                (!currentMatch.value.isHome && (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds) > (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds))

  const context = weWon ? 'win' : 'loss'

  // Pick 3 questions - 1 context-specific, 2 general
  const contextQuestions = pressQuestionPool.filter(q => q.context === context)
  const generalQuestions = pressQuestionPool.filter(q => q.context === 'general')

  const selectedQuestions = []
  if (contextQuestions.length > 0) {
    selectedQuestions.push(contextQuestions[Math.floor(Math.random() * contextQuestions.length)])
  }

  const shuffledGeneral = [...generalQuestions].sort(() => 0.5 - Math.random())
  selectedQuestions.push(...shuffledGeneral.slice(0, 3 - selectedQuestions.length))

  pressConferenceQuestions.value = selectedQuestions
  pressConferenceAnswers.value = []
  currentPressQuestion.value = 0

  matchDayState.value = 'PRESS_CONFERENCE'
}

// Answer press conference question
const answerPressQuestion = (answerIdx) => {
  const question = pressConferenceQuestions.value[currentPressQuestion.value]
  const answer = question.answers[answerIdx]

  pressConferenceAnswers.value.push({
    question: question.q,
    answer: answer.text,
    effect: answer.effect
  })

  // Apply effects
  if (answer.effect.media) {
    manager.value.reputation = Math.min(100, Math.max(0, manager.value.reputation + answer.effect.media / 10))
  }
  if (answer.effect.playerMorale) {
    selectedTeam.value.onField.forEach(p => {
      p.morale = Math.min(100, Math.max(0, p.morale + answer.effect.playerMorale / 2))
    })
  }
  if (answer.effect.bestPlayerMorale && currentMatch.value.bestOnGround) {
    currentMatch.value.bestOnGround.morale = Math.min(100, currentMatch.value.bestOnGround.morale + answer.effect.bestPlayerMorale)
  }

  currentPressQuestion.value++

  // Check if conference is over
  if (currentPressQuestion.value >= pressConferenceQuestions.value.length) {
    finishMatchDay()
  }
}

// Skip press conference
const skipPressConference = () => {
  // Small reputation hit for skipping
  manager.value.reputation = Math.max(0, manager.value.reputation - 2)
  finishMatchDay()
}

// Finish match day and return to main game
const finishMatchDay = () => {
  // Generate match report inbox message
  const weWon = (currentMatch.value.isHome && (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds) > (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds)) ||
                (!currentMatch.value.isHome && (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds) > (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds))
  const weLost = !weWon && ((currentMatch.value.isHome && (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds) < (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds)) ||
                (!currentMatch.value.isHome && (currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds) < (currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds)))

  const result = weWon ? 'Victory' : weLost ? 'Defeat' : 'Draw'
  const homeScore = currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds
  const awayScore = currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds

  addInboxMessage({
    from: 'Match Report',
    subject: `${result} vs ${currentMatch.value.opponent}`,
    message: `Final Score: ${currentMatch.value.homeTeam} ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeScore}) - ${currentMatch.value.awayTeam} ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayScore}). Best on Ground: ${currentMatch.value.bestOnGround?.name || 'N/A'}. Attendance: ${currentMatch.value.attendance.toLocaleString()}.`,
    type: 'match',
    priority: 'high'
  })

  // Reset match day state
  matchDayState.value = 'IDLE'
  activeTab.value = 'dashboard'
}

// Pause/resume match
const toggleMatchPause = () => {
  currentMatch.value.paused = !currentMatch.value.paused
}

// Start a random match immediately (skips pre-match screens)
const startRandomMatch = () => {
  const opponentName = availableOpponents.value[Math.floor(Math.random() * availableOpponents.value.length)]
  initMatchDay(opponentName)
  startMatchSimulation()
}

// OLD startMatch kept for compatibility with fixture system
const startMatch = (opponentName) => {
  initMatchDay(opponentName)
}

const simulateMatch = () => {
  if (!currentMatch.value.active) return

  const interval = setInterval(() => {
    // AFL match is 4 quarters of 30 minutes each (120 minutes total)
    if (currentMatch.value.minute >= 120) {
      clearInterval(interval)
      endMatch()
      return
    }

    currentMatch.value.minute++

    // Update quarter display
    currentMatch.value.quarter = Math.ceil(currentMatch.value.minute / 30)

    // Quarter time breaks
    const minuteInQuarter = currentMatch.value.minute % 30
    if (minuteInQuarter === 0 && currentMatch.value.quarter < 5) {
      currentMatch.value.events.unshift({
        minute: currentMatch.value.minute,
        type: 'quarter',
        message: `🔔 End of Quarter ${currentMatch.value.quarter - 1}`
      })
    }

    // Get tactical match state
    const matchState = simulateMatchTick()

    // Track possession
    if (matchState.wePossess) {
      if (currentMatch.value.isHome) {
        currentMatch.value.possession.home++
      } else {
        currentMatch.value.possession.away++
      }
    } else {
      if (currentMatch.value.isHome) {
        currentMatch.value.possession.away++
      } else {
        currentMatch.value.possession.home++
      }
    }

    // Scoring attempt based on tactical engine
    if (Math.random() < matchState.scoringChance) {
      const isOurTeam = matchState.wePossess
      const scoringTeam = isOurTeam ? teamName.value : currentMatch.value.opponent
      const isHomeScore = (isOurTeam && currentMatch.value.isHome) || (!isOurTeam && !currentMatch.value.isHome)

      // Goal vs behind based on player skill and pressure
      const kickingQuality = isOurTeam ?
        squad.value.reduce((sum, p) => sum + p.attributes.kicking, 0) / squad.value.length :
        65 // opponent average

      const goalChance = (kickingQuality / 100) * 0.75 // 70-75% for goals normally
      const isGoal = Math.random() < goalChance

      if (isOurTeam) {
        // Our team scores - select realistic scorer based on position and form
        const scorers = squad.value.filter(p =>
          ['FF', 'CHF', 'HFF', 'RV', 'RR'].includes(p.position) &&
          !p.injured && !p.suspended
        )

        // Weight by form
        const weights = scorers.map(p => p.form)
        const totalWeight = weights.reduce((sum, w) => sum + w, 0)
        let random = Math.random() * totalWeight
        let scorer = scorers[0]

        for (let i = 0; i < scorers.length; i++) {
          random -= weights[i]
          if (random <= 0) {
            scorer = scorers[i]
            break
          }
        }

        if (isGoal) {
          if (isHomeScore) currentMatch.value.homeGoals++
          else currentMatch.value.awayGoals++
          scorer.goals++

          // Update form and morale after goal
          scorer.form = Math.min(10, scorer.form + 0.1)
          scorer.morale = Math.min(100, scorer.morale + 3)

          // Update momentum
          currentMatch.value.momentum += isHomeScore ? 10 : -10

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'goal',
            team: scoringTeam,
            player: scorer.name,
            message: `🏉 GOAL! ${scorer.name} kicks a beauty! (Form: ${scorer.form.toFixed(1)})`
          })
        } else {
          if (isHomeScore) currentMatch.value.homeBehinds++
          else currentMatch.value.awayBehinds++
          scorer.behinds++

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'behind',
            team: scoringTeam,
            player: scorer.name,
            message: `Behind to ${scorer.name}`
          })
        }
      } else {
        // Opponent scores
        if (isGoal) {
          if (isHomeScore) currentMatch.value.homeGoals++
          else currentMatch.value.awayGoals++

          // Update momentum
          currentMatch.value.momentum += isHomeScore ? 10 : -10

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'goal',
            team: scoringTeam,
            message: `🏉 Goal to ${scoringTeam}`
          })
        } else {
          if (isHomeScore) currentMatch.value.homeBehinds++
          else currentMatch.value.awayBehinds++

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'behind',
            team: scoringTeam,
            message: `Behind to ${scoringTeam}`
          })
        }
      }
    }

    // Match injury chance (very rare, based on fitness)
    if (Math.random() > 0.999) {
      const healthyPlayers = squad.value.filter(p => !p.injured && p.fitness < 100)
      if (healthyPlayers.length > 0) {
        const player = healthyPlayers[Math.floor(Math.random() * healthyPlayers.length)]
        player.injured = true
        player.injuryDaysRemaining = Math.floor(Math.random() * 7) + 3 // 3-10 days

        currentMatch.value.events.unshift({
          minute: currentMatch.value.minute,
          quarter: currentMatch.value.quarter,
          type: 'injury',
          player: player.name,
          message: `🚑 ${player.name} is injured!`
        })
      }
    }

    // Discipline - cards based on pressing intensity
    const cardChance = tactics.value.pressing === 'High' ? 0.0015 : 0.0008
    if (Math.random() < cardChance) {
      const player = squad.value[Math.floor(Math.random() * squad.value.length)]
      if (!player.injured && !player.suspended) {
        const isRed = Math.random() < 0.15 // 15% chance of red card

        if (isRed) {
          player.redCards++
          player.suspended = true
          player.suspensionDaysRemaining = 21 // 3 weeks
          player.morale = Math.max(30, player.morale - 20)

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'red-card',
            player: player.name,
            message: `🟥 RED CARD! ${player.name} sent off!`
          })
        } else {
          player.yellowCards++
          player.morale = Math.max(40, player.morale - 5)

          // 2 yellows = suspension
          if (player.yellowCards >= 2) {
            player.suspended = true
            player.suspensionDaysRemaining = 7
          }

          currentMatch.value.events.unshift({
            minute: currentMatch.value.minute,
            quarter: currentMatch.value.quarter,
            type: 'yellow-card',
            player: player.name,
            message: `🟨 Yellow card for ${player.name}`
          })
        }
      }
    }
  }, simulationSpeed.value)
}

const endMatch = () => {
  currentMatch.value.active = false

  // Calculate AFL scores (goals * 6 + behinds)
  const homeTotal = currentMatch.value.homeGoals * 6 + currentMatch.value.homeBehinds
  const awayTotal = currentMatch.value.awayGoals * 6 + currentMatch.value.awayBehinds

  // Update fixture with final scores
  const matchFixture = fixtures.value.find(f =>
    f.homeTeam === currentMatch.value.homeTeam &&
    f.awayTeam === currentMatch.value.awayTeam &&
    f.played
  )
  if (matchFixture) {
    matchFixture.homeScore = homeTotal
    matchFixture.awayScore = awayTotal
  }

  // Update player stats - ALL players who participated get match count
  squad.value.forEach(player => {
    if (!player.injured && !player.suspended) {
      player.matches++
      // Update form history every match
      player.formHistory.push(player.form)
      if (player.formHistory.length > 10) {
        player.formHistory.shift() // Keep only last 10 matches
      }
    }
  })

  // Update standings
  const ourTeam = standings.value.find(t => t.team === teamName.value)
  const opponentTeam = standings.value.find(t => t.team === currentMatch.value.opponent)

  const ourScore = currentMatch.value.isHome ? homeTotal : awayTotal
  const theirScore = currentMatch.value.isHome ? awayTotal : homeTotal

  // Update our team
  ourTeam.played++
  ourTeam.pointsFor += ourScore
  ourTeam.pointsAgainst += theirScore

  // Update opponent
  opponentTeam.played++
  opponentTeam.pointsFor += theirScore
  opponentTeam.pointsAgainst += ourScore

  if (ourScore > theirScore) {
    ourTeam.won++
    ourTeam.premiership += 4 // 4 premiership points for a win
    opponentTeam.lost++
    currentMatch.value.events.unshift({
      type: 'result',
      message: `🏆 Victory! Final: ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeTotal}) - ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayTotal})`
    })
  } else if (ourScore < theirScore) {
    ourTeam.lost++
    opponentTeam.won++
    opponentTeam.premiership += 4
    currentMatch.value.events.unshift({
      type: 'result',
      message: `😞 Defeat. Final: ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeTotal}) - ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayTotal})`
    })
  } else {
    ourTeam.drawn++
    ourTeam.premiership += 2 // 2 premiership points for a draw
    opponentTeam.drawn++
    opponentTeam.premiership += 2
    currentMatch.value.events.unshift({
      type: 'result',
      message: `🤝 Draw! Final: ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeTotal}) - ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayTotal})`
    })
  }

  // Calculate percentage (AFL style: pointsFor / pointsAgainst * 100) - FIXED: store as number
  ourTeam.percentage = ourTeam.pointsAgainst > 0 ? (ourTeam.pointsFor / ourTeam.pointsAgainst * 100) : 100
  opponentTeam.percentage = opponentTeam.pointsAgainst > 0 ? (opponentTeam.pointsFor / opponentTeam.pointsAgainst * 100) : 100

  // Add match day revenue
  const attendance = Math.floor(Math.random() * 30000) + 20000
  const matchRevenue = attendance * 50 // $50 per ticket
  finances.value.matchDayRevenue += matchRevenue
  budget.value += matchRevenue

  // Generate match report for inbox
  const result = ourScore > theirScore ? 'Victory' : ourScore < theirScore ? 'Defeat' : 'Draw'
  addInboxMessage({
    from: 'Match Report',
    subject: `${result} vs ${currentMatch.value.opponent}`,
    message: `Final Score: ${currentMatch.value.homeGoals}.${currentMatch.value.homeBehinds} (${homeTotal}) - ${currentMatch.value.awayGoals}.${currentMatch.value.awayBehinds} (${awayTotal}). Attendance: ${attendance.toLocaleString()}. Revenue: $${matchRevenue.toLocaleString()}`,
    type: 'match'
  })
}

const healAllPlayers = () => {
  squad.value.forEach(player => {
    player.injured = false
  })
}

const resetSeason = () => {
  // Reset standings
  standings.value.forEach(team => {
    team.played = 0
    team.won = 0
    team.drawn = 0
    team.lost = 0
    team.pointsFor = 0
    team.pointsAgainst = 0
    team.percentage = 100
    team.premiership = 0
  })

  // Reset player stats
  squad.value.forEach(player => {
    player.goals = 0
    player.behinds = 0
    player.matches = 0
    player.injured = false
  })

  currentMatch.value = {
    active: false,
    opponent: '',
    homeTeam: teamName.value,
    awayTeam: '',
    homeGoals: 0,
    homeBehinds: 0,
    awayGoals: 0,
    awayBehinds: 0,
    quarter: 1,
    minute: 0,
    events: [],
    isHome: true
  }
}

// Inbox/Media functions
const addInboxMessage = (messageData) => {
  inbox.value.unshift({
    id: nextInboxId.value++,
    date: `Week ${finances.value.week}`,
    read: false,
    ...messageData
  })
}

const markAsRead = (messageId) => {
  const message = inbox.value.find(m => m.id === messageId)
  if (message) {
    message.read = true
  }
}

const deleteMessage = (messageId) => {
  const index = inbox.value.findIndex(m => m.id === messageId)
  if (index !== -1) {
    inbox.value.splice(index, 1)
  }
}

// Staff management functions
const fireStaff = (staffId) => {
  const staffIndex = staff.value.findIndex(s => s.id === staffId)
  if (staffIndex !== -1) {
    const staffMember = staff.value[staffIndex]
    staff.value.splice(staffIndex, 1)
    addInboxMessage({
      from: 'HR Department',
      subject: `${staffMember.name} Released`,
      message: `${staffMember.name} (${staffMember.role}) has been released from their contract.`,
      type: 'staff'
    })
  }
}

const boostStaffMorale = (staffId) => {
  const staffMember = staff.value.find(s => s.id === staffId)
  if (staffMember && budget.value >= 10000) {
    budget.value -= 10000
    staffMember.morale = Math.min(100, staffMember.morale + 10)
    addInboxMessage({
      from: 'HR Department',
      subject: 'Staff Bonus Paid',
      message: `You paid a $10,000 bonus to ${staffMember.name}. Their morale improved!`,
      type: 'staff'
    })
  }
}

// Financial functions
const processWeeklyFinances = () => {
  finances.value.week++

  // Deduct weekly wages
  budget.value -= totalWeeklyWages.value
  finances.value.totalExpenses += totalWeeklyWages.value

  // Add weekly income
  budget.value += finances.value.weeklyIncome
  finances.value.totalIncome += finances.value.weeklyIncome

  // Generate weekly report
  addInboxMessage({
    from: 'Finance Department',
    subject: `Week ${finances.value.week} Financial Report`,
    message: `Income: $${finances.value.weeklyIncome.toLocaleString()}\nWages: $${totalWeeklyWages.value.toLocaleString()}\nNet: $${weeklyBalance.value.toLocaleString()}\n\nCurrent Balance: $${budget.value.toLocaleString()}`,
    type: 'finance'
  })

  // Generate random news/events
  generateRandomNews()
}

// Chat functions
const selectChatPerson = (person, type) => {
  chatPerson.value = { ...person, type }
  const personKey = `${type}-${person.id}`

  // Initialize chat history if doesn't exist
  if (!chatHistory.value[personKey]) {
    chatHistory.value[personKey] = [{
      from: 'person',
      message: type === 'player'
        ? chatResponses.greeting[Math.floor(Math.random() * chatResponses.greeting.length)]
        : chatResponses.staff[Math.floor(Math.random() * chatResponses.staff.length)],
      timestamp: new Date().toLocaleTimeString()
    }]
  }
}

const sendChatMessage = () => {
  if (!chatInput.value.trim() || !chatPerson.value) return

  const personKey = `${chatPerson.value.type}-${chatPerson.value.id}`
  const message = chatInput.value.trim()

  // Add user message
  chatHistory.value[personKey].push({
    from: 'user',
    message: message,
    timestamp: new Date().toLocaleTimeString()
  })

  // Generate response based on message content
  setTimeout(() => {
    const response = generateChatResponse(message, chatPerson.value)
    chatHistory.value[personKey].push({
      from: 'person',
      message: response,
      timestamp: new Date().toLocaleTimeString()
    })
  }, 500 + Math.random() * 1000) // Simulate typing delay

  chatInput.value = ''
}

const generateChatResponse = (userMessage, person) => {
  const msg = userMessage.toLowerCase()

  // Check message content and return appropriate response
  if (msg.includes('hi') || msg.includes('hello') || msg.includes('hey')) {
    return chatResponses.greeting[Math.floor(Math.random() * chatResponses.greeting.length)]
  } else if (msg.includes('perform') || msg.includes('form') || msg.includes('play')) {
    return chatResponses.performance[Math.floor(Math.random() * chatResponses.performance.length)]
  } else if (msg.includes('morale') || msg.includes('feel') || msg.includes('happy')) {
    return chatResponses.morale[Math.floor(Math.random() * chatResponses.morale.length)]
  } else if (msg.includes('transfer') || msg.includes('leave') || msg.includes('stay')) {
    return chatResponses.transfer[Math.floor(Math.random() * chatResponses.transfer.length)]
  } else if (msg.includes('injury') || msg.includes('injured') || msg.includes('hurt')) {
    if (person.type === 'player' && person.injured) {
      return chatResponses.injury[Math.floor(Math.random() * chatResponses.injury.length)]
    }
    return "Thankfully I'm feeling fit and healthy, coach!"
  } else if (msg.includes('tactic') || msg.includes('strategy') || msg.includes('game plan')) {
    return chatResponses.tactics[Math.floor(Math.random() * chatResponses.tactics.length)]
  } else if (person.type === 'staff') {
    return chatResponses.staff[Math.floor(Math.random() * chatResponses.staff.length)]
  }

  // Default responses
  const defaultResponses = [
    "Absolutely, coach!",
    "I'll do my best for the team.",
    "Thanks for the chat, coach.",
    "Good point, I'll keep that in mind.",
    "That's what I'm here for!",
    "Let's get after it, coach!",
    "The team comes first, always.",
    "I appreciate you checking in, coach."
  ]

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
}

// Enhanced news generation
const generateRandomNews = () => {
  // 30% chance to generate a news story each week
  if (Math.random() < 0.3) {
    const category = newsTemplates[Math.floor(Math.random() * newsTemplates.length)]
    const template = category.templates[Math.floor(Math.random() * category.templates.length)]

    const subjects = {
      league: 'AFL News',
      rivalry: 'Match Preview',
      sponsor: 'Commercial Department',
      fan: 'Fan Relations',
      board: 'Board of Directors',
      rumor: 'Transfer Rumors'
    }

    addInboxMessage({
      from: subjects[category.type] || 'AFL Media',
      subject: template.substring(0, 50) + (template.length > 50 ? '...' : ''),
      message: template,
      type: 'news'
    })
  }

  // Random player/staff messages
  if (Math.random() < 0.2) {
    const randomPlayer = squad.value[Math.floor(Math.random() * squad.value.length)]
    const messages = [
      `Coach, just wanted to let you know I'm feeling really good in training!`,
      `Thanks for the faith you've shown in me. I won't let you down!`,
      `The boys and I are ready to give everything for the club.`,
      `Training has been intense but we're all benefiting from it.`
    ]

    addInboxMessage({
      from: randomPlayer.name,
      subject: 'Quick Message',
      message: messages[Math.floor(Math.random() * messages.length)],
      type: 'news'
    })
  }
}

// Calendar and Fixture functions
const generateFixtures = () => {
  if (fixturesGenerated.value) return

  const opponents = availableOpponents.value
  const allFixtures = []
  let matchId = 1

  // Generate proper round-robin fixtures - each team plays each other twice (home and away)
  // First half: play each opponent once
  opponents.forEach((opponent, index) => {
    const round = index + 1
    const matchDay = (round - 1) * calendar.value.daysPerRound + 7

    allFixtures.push({
      id: matchId++,
      round: round,
      day: matchDay,
      homeTeam: teamName.value,
      awayTeam: opponent,
      played: false,
      homeScore: 0,
      awayScore: 0
    })
  })

  // Second half: play each opponent again with reversed home/away
  opponents.forEach((opponent, index) => {
    const round = opponents.length + index + 1
    const matchDay = (round - 1) * calendar.value.daysPerRound + 7

    allFixtures.push({
      id: matchId++,
      round: round,
      day: matchDay,
      homeTeam: opponent,
      awayTeam: teamName.value,
      played: false,
      homeScore: 0,
      awayScore: 0
    })
  })

  fixtures.value = allFixtures
  fixturesGenerated.value = true
}

const upcomingFixtures = computed(() => {
  return fixtures.value
    .filter(f => !f.played && f.day >= calendar.value.currentDay)
    .sort((a, b) => a.day - b.day)
    .slice(0, 5)
})

const nextMatch = computed(() => {
  return upcomingFixtures.value[0] || null
})

// Helper function to get relative time description
const getRelativeTime = (targetDay) => {
  const daysUntil = targetDay - calendar.value.currentDay
  if (daysUntil === 0) return 'Today'
  if (daysUntil === 1) return 'Tomorrow'
  if (daysUntil === -1) return 'Yesterday'
  if (daysUntil > 0) return `In ${daysUntil} days`
  return `${Math.abs(daysUntil)} days ago`
}

// Helper function to get week number from day
const getWeekNumber = (day) => {
  return Math.ceil(day / 7)
}

// Calculate season progress percentage
const seasonProgress = computed(() => {
  const totalDays = calendar.value.totalRounds * calendar.value.daysPerRound
  return Math.round((calendar.value.currentDay / totalDays) * 100)
})

// Calendar view options
const calendarViewMode = ref('compact') // 'compact', 'detailed', 'grid'
const showPlayedMatches = ref(true)
const filterView = ref('all') // 'all', 'home', 'away', 'yourTeam'

// Get filtered fixtures based on view
const filteredFixtures = computed(() => {
  let filtered = fixtures.value

  if (filterView.value === 'home') {
    filtered = filtered.filter(f => f.homeTeam === teamName.value)
  } else if (filterView.value === 'away') {
    filtered = filtered.filter(f => f.awayTeam === teamName.value)
  } else if (filterView.value === 'yourTeam') {
    filtered = filtered.filter(f => f.homeTeam === teamName.value || f.awayTeam === teamName.value)
  }

  return filtered
})

// Quick navigation functions
const jumpToNextMatch = () => {
  // Use the day-sync engine so skipped days are properly simulated
  continueGame()
}

const jumpToRound = (round) => {
  const targetDay = (round - 1) * calendar.value.daysPerRound + 1
  calendar.value.currentDay = targetDay
  calendar.value.currentRound = round
  addMessage(`📅 Jumped to Round ${round}, Day ${targetDay}`)
}

// Get all fixtures grouped by round
const fixturesByRound = computed(() => {
  const grouped = {}
  filteredFixtures.value.forEach(fixture => {
    if (!grouped[fixture.round]) {
      grouped[fixture.round] = []
    }
    grouped[fixture.round].push(fixture)
  })
  return grouped
})

// Get round statistics
const getRoundStats = (round) => {
  const roundFixtures = fixturesByRound.value[round] || []
  const yourMatches = roundFixtures.filter(f =>
    f.played && (f.homeTeam === teamName.value || f.awayTeam === teamName.value)
  )

  if (yourMatches.length === 0) return null

  let goalsFor = 0
  let goalsAgainst = 0

  yourMatches.forEach(m => {
    if (m.homeTeam === teamName.value) {
      goalsFor += m.homeScore
      goalsAgainst += m.awayScore
    } else {
      goalsFor += m.awayScore
      goalsAgainst += m.homeScore
    }
  })

  return { goalsFor, goalsAgainst, played: yourMatches.length }
}

// Get team form (last 5 matches)
const teamForm = computed(() => {
  const playedMatches = fixtures.value
    .filter(f => f.played && (f.homeTeam === teamName.value || f.awayTeam === teamName.value))
    .slice(-5)

  return playedMatches.map(m => {
    const isHome = m.homeTeam === teamName.value
    const ourScore = isHome ? m.homeScore : m.awayScore
    const theirScore = isHome ? m.awayScore : m.homeScore

    if (ourScore > theirScore) return 'W'
    if (ourScore < theirScore) return 'L'
    return 'D'
  })
})

// Calendar statistics
const calendarStats = computed(() => {
  const yourMatches = fixtures.value.filter(f =>
    f.played && (f.homeTeam === teamName.value || f.awayTeam === teamName.value)
  )

  let wins = 0, losses = 0, draws = 0
  let goalsFor = 0, goalsAgainst = 0

  yourMatches.forEach(m => {
    const isHome = m.homeTeam === teamName.value
    const ourScore = isHome ? m.homeScore : m.awayScore
    const theirScore = isHome ? m.awayScore : m.homeScore

    goalsFor += ourScore
    goalsAgainst += theirScore

    if (ourScore > theirScore) wins++
    else if (ourScore < theirScore) losses++
    else draws++
  })

  return {
    played: yourMatches.length,
    wins,
    draws,
    losses,
    goalsFor,
    goalsAgainst,
    goalDiff: goalsFor - goalsAgainst
  }
})

const simulateDay = () => {
  calendar.value.currentDay++

  // Update player states - Football Manager style
  squad.value.forEach(player => {
    // Injury recovery
    if (player.injuryDaysRemaining > 0) {
      player.injuryDaysRemaining--
      if (player.injuryDaysRemaining === 0) {
        player.injured = false
        addInboxMessage({
          from: 'Medical Team',
          subject: `${player.name} Returns from Injury`,
          message: `Good news! ${player.name} has fully recovered and is available for selection.`,
          type: 'news'
        })
      }
    }

    // Suspension countdown
    if (player.suspensionDaysRemaining > 0) {
      player.suspensionDaysRemaining--
      if (player.suspensionDaysRemaining === 0) {
        player.suspended = false
        addInboxMessage({
          from: 'Competition',
          subject: `${player.name} Suspension Served`,
          message: `${player.name} has served their suspension and is now available for selection.`,
          type: 'news'
        })
      }
    }

    // Fitness recovery (when not injured)
    if (!player.injured && player.fitness < 100) {
      player.fitness = Math.min(100, player.fitness + 2)
    }

    // Morale changes (drift towards 75 naturally)
    if (player.morale > 75) {
      player.morale = Math.max(75, player.morale - 1)
    } else if (player.morale < 75) {
      player.morale = Math.min(75, player.morale + 1)
    }
  })

  // Check if there's a match today
  const todayMatch = fixtures.value.find(f => f.day === calendar.value.currentDay && !f.played)

  if (todayMatch) {
    // Generate scout report if not exists
    const opponent = todayMatch.homeTeam === teamName.value ? todayMatch.awayTeam : todayMatch.homeTeam
    if (!scoutReports.value[opponent]) {
      generateScoutReport(opponent)
    }

    // Auto-play the match
    const isHome = todayMatch.homeTeam === teamName.value
    currentMatch.value.isHome = isHome
    startMatch(isHome ? todayMatch.awayTeam : todayMatch.homeTeam)
    todayMatch.played = true

    addInboxMessage({
      from: 'Match Day',
      subject: `Match Day: ${todayMatch.homeTeam} vs ${todayMatch.awayTeam}`,
      message: `Today's match is being played. Check the Match tab for live updates!`,
      type: 'match'
    })
  }

  // Training improvements (every 3 days)
  if (calendar.value.currentDay % 3 === 0) {
    applyTraining()
  }

  // Day events — FM-style engine rolls its own chances each day (~35% one, ~8% a second)
  generateRandomEvent()

  // Update current round
  calendar.value.currentRound = Math.ceil(calendar.value.currentDay / calendar.value.daysPerRound)

  // Update board confidence based on league position
  updateBoardConfidence()

  // Generate news occasionally
  if (Math.random() < 0.1) {
    generateRandomNews()
  }

  // Weekly finance rollover — anchored to the calendar (every 7th day)
  if (calendar.value.currentDay % 7 === 0) {
    processWeeklyFinances()
  }

  return todayMatch || null
}

const simulateWeek = () => {
  for (let i = 0; i < 7; i++) {
    simulateDay()
  }

  addInboxMessage({
    from: 'Weekly Summary',
    subject: `Week ${Math.ceil(calendar.value.currentDay / 7)} Complete`,
    message: `Another week in the books! Current day: ${calendar.value.currentDay}, Round: ${calendar.value.currentRound}`,
    type: 'news'
  })
}

const applyTraining = () => {
  const intensityBonus = {
    low: 0.05,
    medium: 0.1,
    high: 0.15
  }

  const bonus = intensityBonus[training.value.intensity]
  const improvedPlayers = []

  squad.value.forEach(player => {
    if (!player.injured && !player.suspended && player.fitness > 80) {
      // Attribute improvements based on training focus
      if (Math.random() < bonus) {
        let improvedAttr = null
        switch (training.value.focus) {
          case 'attack':
            if (player.attributes.kicking < 99) {
              player.attributes.kicking++
              improvedAttr = 'Kicking'
            }
            break
          case 'defense':
            if (player.attributes.marking < 99) {
              player.attributes.marking++
              improvedAttr = 'Marking'
            }
            break
          case 'fitness':
            if (player.attributes.endurance < 99) {
              player.attributes.endurance++
              improvedAttr = 'Endurance'
            }
            if (player.attributes.pace < 99 && Math.random() < 0.5) {
              player.attributes.pace++
              improvedAttr = improvedAttr ? `${improvedAttr} & Pace` : 'Pace'
            }
            break
          case 'balanced':
            // Small chance to improve random attribute
            const attrs = ['pace', 'marking', 'kicking', 'endurance']
            const attr = attrs[Math.floor(Math.random() * attrs.length)]
            if (player.attributes[attr] < 99) {
              player.attributes[attr]++
              improvedAttr = attr.charAt(0).toUpperCase() + attr.slice(1)
            }
            break
        }

        // Update overall based on attributes
        const newOverall = Math.floor(
          (player.attributes.pace + player.attributes.marking +
           player.attributes.kicking + player.attributes.endurance) / 4
        )

        if (newOverall > player.overall || improvedAttr) {
          player.overall = newOverall
          improvedPlayers.push({ name: player.name, attr: improvedAttr })
        }
      }

      // Morale boost from good training
      if (Math.random() < 0.1) {
        player.morale = Math.min(100, player.morale + 2)
      }
    }

    // Fitness drain from high intensity training
    if (training.value.intensity === 'high' && !player.injured) {
      player.fitness = Math.max(70, player.fitness - 5)
    }
  })

  // Send training report
  training.value.lastTrainingDay = calendar.value.currentDay

  if (improvedPlayers.length > 0) {
    const playerList = improvedPlayers
      .map(p => `${p.name} (${p.attr})`)
      .join(', ')

    addInboxMessage({
      from: 'Training Staff',
      subject: '💪 Training Session Results',
      message: `Training session complete! ${improvedPlayers.length} player(s) improved: ${playerList}. Training focus: ${training.value.focus}, Intensity: ${training.value.intensity}.`,
      type: 'news'
    })
  }
}

// ============================================
// FM-STYLE DAY EVENT SYSTEM
// ============================================
// Each event: { id, weight, condition(ctx), run(ctx) }
// condition(ctx) gates eligibility for the day; run(ctx) posts an inbox mail
// AND applies at least one real state effect (stat/morale/budget/board).
const dayEventDefs = [
  {
    id: 'training-injury',
    weight: 2,
    condition: (ctx) => ctx.squad.value.some(p => !p.injured && !p.suspended),
    run: (ctx) => {
      const healthyPlayers = ctx.squad.value.filter(p => !p.injured && !p.suspended)
      const player = healthyPlayers[Math.floor(Math.random() * healthyPlayers.length)]
      const injuryDays = Math.floor(Math.random() * 14) + 7 // 7-21 days
      player.injured = true
      player.injuryDaysRemaining = injuryDays
      player.morale = Math.max(40, player.morale - 10)

      const injuryTypes = ['hamstring', 'knee', 'ankle', 'shoulder', 'back', 'calf']
      const injuryType = injuryTypes[Math.floor(Math.random() * injuryTypes.length)]

      ctx.addInboxMessage({
        from: 'Medical Team',
        subject: `Injury Update: ${player.name}`,
        message: `Unfortunately, ${player.name} has sustained a ${injuryType} injury in training. Expected return: ${injuryDays} days.`,
        type: 'news'
      })
    }
  },
  {
    id: 'injury-crisis',
    weight: 3,
    condition: (ctx) => ctx.squad.value.filter(p => p.injured).length >= 3,
    run: (ctx) => {
      const injuredPlayers = ctx.squad.value.filter(p => p.injured)
      const healthyPlayers = ctx.squad.value.filter(p => !p.injured && !p.suspended)
      // Frustration in the treatment room, extra load on the fit players
      injuredPlayers.forEach(p => { p.morale = Math.max(30, p.morale - 3) })
      healthyPlayers.forEach(p => { p.fitness = Math.max(70, p.fitness - 2) })

      const names = injuredPlayers.map(p => p.name).join(', ')
      ctx.addInboxMessage({
        from: 'Medical Team',
        subject: '⚠️ Injury List Concern',
        message: `Coach, we're worried about the growing injury list (${injuredPlayers.length} players: ${names}). The fit players are carrying extra load — consider managing training intensity carefully.`,
        type: 'news'
      })
    }
  },
  {
    id: 'form-boost',
    weight: 4,
    condition: (ctx) => ctx.squad.value.length > 0,
    run: (ctx) => {
      const player = ctx.squad.value[Math.floor(Math.random() * ctx.squad.value.length)]
      player.form = Math.min(10, player.form + 0.3)
      player.morale = Math.min(100, player.morale + 5)
      ctx.addInboxMessage({
        from: 'Performance Analysis',
        subject: `${player.name} Showing Great Form`,
        message: `${player.name} has been impressive in training this week! Form: ${player.form.toFixed(1)}/10`,
        type: 'news'
      })
    }
  },
  {
    id: 'morale-drop',
    weight: 3,
    condition: (ctx) => ctx.squad.value.length > 0,
    run: (ctx) => {
      const player = ctx.squad.value[Math.floor(Math.random() * ctx.squad.value.length)]
      player.morale = Math.max(30, player.morale - 10)
      ctx.addInboxMessage({
        from: player.name,
        subject: 'Squad Concerns',
        message: `Coach, I'm feeling a bit frustrated lately. My morale has dropped to ${player.morale}/100. Maybe we could have a private chat about it sometime?`,
        type: 'news'
      })
    }
  },
  {
    id: 'board-confidence',
    weight: 2,
    condition: (ctx) => {
      const ourTeam = ctx.standings.value.find(t => t.team === ctx.teamName.value)
      return !!ourTeam && ourTeam.played >= 3
    },
    run: (ctx) => {
      const recent = ctx.teamForm.value.slice(-3)
      const wins = recent.filter(r => r === 'W').length
      const losses = recent.filter(r => r === 'L').length
      const board = ctx.boardExpectations.value

      if (wins >= 2) {
        board.jobSecurity = Math.min(100, board.jobSecurity + 5)
        board.boardConfidence = 'Happy'
        ctx.addInboxMessage({
          from: 'Board of Directors',
          subject: 'Board Impressed with Recent Form',
          message: `The board has taken note of the team's strong recent results (${wins} wins from the last ${recent.length} matches). Confidence in your leadership is growing. Job security: ${board.jobSecurity}/100`,
          type: 'news'
        })
      } else if (losses >= 2) {
        board.jobSecurity = Math.max(0, board.jobSecurity - 5)
        board.boardConfidence = 'Concerned'
        ctx.addInboxMessage({
          from: 'Board of Directors',
          subject: 'Board Concerned with Recent Form',
          message: `The board is concerned by the team's recent results (${losses} losses from the last ${recent.length} matches). We expect a response in the coming rounds. Job security: ${board.jobSecurity}/100`,
          type: 'news'
        })
      } else {
        board.jobSecurity = Math.min(100, board.jobSecurity + 1)
        ctx.addInboxMessage({
          from: 'Board of Directors',
          subject: 'Board Monitoring Progress',
          message: `Results have been mixed lately. The board remains watchful but supportive. Job security: ${board.jobSecurity}/100`,
          type: 'news'
        })
      }
    }
  },
  {
    id: 'sponsor-bonus',
    weight: 1,
    condition: () => true,
    run: (ctx) => {
      const bonus = Math.floor(Math.random() * 200001) + 50000 // $50k-$250k
      ctx.budget.value += bonus
      ctx.finances.value.totalIncome += bonus
      ctx.addInboxMessage({
        from: 'Commercial Department',
        subject: 'Sponsor Bonus Payment',
        message: `Great news! One of our sponsors has paid a performance bonus of $${bonus.toLocaleString()} to the club.`,
        type: 'finance'
      })
    }
  },
  {
    id: 'fan-sentiment',
    weight: 2,
    condition: (ctx) => {
      const ourTeam = ctx.standings.value.find(t => t.team === ctx.teamName.value)
      return !!ourTeam && ourTeam.played >= 1
    },
    run: (ctx) => {
      const position = ctx.sortedStandings.value.findIndex(t => t.team === ctx.teamName.value) + 1

      if (position <= 4) {
        ctx.squad.value.forEach(p => { p.morale = Math.min(100, p.morale + 2) })
        ctx.addInboxMessage({
          from: 'Fan Relations',
          subject: 'Fans Buzzing',
          message: `The supporters are loving it! Sitting ${position}${getOrdinalSuffix(position)} on the ladder has the fanbase dreaming of finals. The boys can feel the energy at training.`,
          type: 'news'
        })
      } else if (position >= 7) {
        ctx.squad.value.forEach(p => { p.morale = Math.max(30, p.morale - 2) })
        ctx.addInboxMessage({
          from: 'Fan Relations',
          subject: 'Fan Frustration Growing',
          message: `The fans are getting restless with the club sitting ${position}${getOrdinalSuffix(position)} on the ladder. The playing group has taken the criticism to heart.`,
          type: 'news'
        })
      } else {
        const player = ctx.squad.value[Math.floor(Math.random() * ctx.squad.value.length)]
        player.morale = Math.min(100, player.morale + 1)
        ctx.addInboxMessage({
          from: 'Fan Relations',
          subject: 'Fans Want More',
          message: `The fanbase is neither thrilled nor furious with the club sitting ${position}${getOrdinalSuffix(position)}. ${player.name} copped a friendly rev-up from supporters this week and responded well.`,
          type: 'news'
        })
      }
    }
  },
  {
    id: 'milestone',
    weight: 2,
    condition: (ctx) => ctx.squad.value.some(p => p.matches === 5 || p.matches === 10),
    run: (ctx) => {
      const milestonePlayers = ctx.squad.value.filter(p => p.matches === 5 || p.matches === 10)
      const player = milestonePlayers[Math.floor(Math.random() * milestonePlayers.length)]
      player.morale = Math.min(100, player.morale + 8)
      player.form = Math.min(10, player.form + 0.2)
      ctx.addInboxMessage({
        from: 'Club Historian',
        subject: `${player.name} Reaches ${player.matches} Games`,
        message: `Congratulations to ${player.name} on reaching ${player.matches} senior appearances for the club! A terrific milestone — they're absolutely delighted.`,
        type: 'news'
      })
    }
  },
  {
    id: 'selection-headache',
    weight: 2,
    condition: (ctx) => ctx.squad.value.filter(p => !p.injured && !p.suspended && p.form >= 7).length >= 2,
    run: (ctx) => {
      const inForm = ctx.squad.value.filter(p => !p.injured && !p.suspended && p.form >= 7)
      const first = inForm[Math.floor(Math.random() * inForm.length)]
      const others = inForm.filter(p => p.id !== first.id)
      const second = others[Math.floor(Math.random() * others.length)]
      first.morale = Math.min(100, first.morale + 3)
      second.morale = Math.max(30, second.morale - 2)
      ctx.addInboxMessage({
        from: 'Assistant Coach',
        subject: 'Selection Dilemma',
        message: `Coach, both ${first.name} (form ${first.form.toFixed(1)}/10) and ${second.name} (form ${second.form.toFixed(1)}/10) are banging the door down for the same spot. ${first.name} is full of confidence, while ${second.name} is getting anxious about missing out. A good headache to have!`,
        type: 'news'
      })
    }
  },
  {
    id: 'weather-note',
    weight: 3,
    condition: () => true,
    run: (ctx) => {
      const conditions = [
        {
          note: `Heavy rain overnight has turned the track into a bit of a bog. The heavy going took a little out of the boys at training today.`,
          apply: () => ctx.squad.value.forEach(p => { if (!p.injured) p.fitness = Math.max(70, p.fitness - 1) })
        },
        {
          note: `Scorching heat at training today. The boys were drained a little by the conditions, but everyone got through the session.`,
          apply: () => ctx.squad.value.forEach(p => { if (!p.injured) p.fitness = Math.max(70, p.fitness - 1) })
        },
        {
          note: `Perfect conditions out on the track today — the surface looks an absolute picture. The playing group loved being out there.`,
          apply: () => {
            if (ctx.squad.value.length > 0) {
              const player = ctx.squad.value[Math.floor(Math.random() * ctx.squad.value.length)]
              player.morale = Math.min(100, player.morale + 1)
            }
          }
        }
      ]
      const picked = conditions[Math.floor(Math.random() * conditions.length)]
      picked.apply()
      ctx.addInboxMessage({
        from: 'Ground Staff',
        subject: 'Ground Conditions Update',
        message: picked.note,
        type: 'news'
      })
    }
  }
]

// Day event engine entry point — called once per simulated day from simulateDay()
const generateRandomEvent = () => {
  const ctx = {
    squad,
    calendar,
    standings,
    teamName,
    finances,
    budget,
    boardExpectations,
    teamForm,
    sortedStandings,
    addInboxMessage
  }

  // Only events whose condition passes are eligible today
  const eligible = dayEventDefs.filter(def => def.condition(ctx))
  if (eligible.length === 0) return

  // ~35% chance of one event per day
  if (Math.random() >= 0.35) return

  const pickWeighted = (defs) => {
    const totalWeight = defs.reduce((sum, def) => sum + def.weight, 0)
    let roll = Math.random() * totalWeight
    for (const def of defs) {
      roll -= def.weight
      if (roll <= 0) return def
    }
    return defs[defs.length - 1]
  }

  const first = pickWeighted(eligible)
  first.run(ctx)

  // ~8% chance of a second, different event on the same day
  if (Math.random() < 0.08) {
    const others = eligible.filter(def => def.id !== first.id)
    if (others.length > 0) {
      pickWeighted(others).run(ctx)
    }
  }
}

// Football Manager-style functions
const generateScoutReport = (opponent) => {
  const strengths = [
    'Strong in midfield',
    'Clinical finishers',
    'Solid defensive structure',
    'Excellent at set pieces',
    'High work rate',
    'Dangerous on counter-attacks',
    'Dominant in the air'
  ]

  const weaknesses = [
    'Vulnerable on the flanks',
    'Slow to defend transitions',
    'Lack pace in defense',
    'Struggle with high pressing',
    'Weak at defending set pieces',
    'Poor discipline (cards)',
    'Limited attacking options'
  ]

  const rating = Math.floor(Math.random() * 15) + 70 // 70-85

  const report = {
    strengths: [
      strengths[Math.floor(Math.random() * strengths.length)],
      strengths[Math.floor(Math.random() * strengths.length)]
    ],
    weaknesses: [
      weaknesses[Math.floor(Math.random() * weaknesses.length)],
      weaknesses[Math.floor(Math.random() * weaknesses.length)]
    ],
    rating: rating
  }

  scoutReports.value[opponent] = report

  addInboxMessage({
    from: 'Head Scout',
    subject: `Scout Report: ${opponent}`,
    message: `Rating: ${rating}/100\n\nStrengths:\n- ${report.strengths.join('\n- ')}\n\nWeaknesses:\n- ${report.weaknesses.join('\n- ')}`,
    type: 'news'
  })
}

const updateBoardConfidence = () => {
  const ourPosition = sortedStandings.value.findIndex(t => t.team === teamName.value) + 1

  // Update job security based on position vs expectations
  if (ourPosition <= boardExpectations.value.targetPosition) {
    boardExpectations.value.jobSecurity = Math.min(100, boardExpectations.value.jobSecurity + 2)
    boardExpectations.value.boardConfidence = 'Happy'
    boardExpectations.value.pressureLevel = 'Low'
  } else if (ourPosition > boardExpectations.value.minimumPosition) {
    boardExpectations.value.jobSecurity = Math.max(0, boardExpectations.value.jobSecurity - 3)
    boardExpectations.value.boardConfidence = 'Concerned'
    boardExpectations.value.pressureLevel = 'High'
  } else {
    boardExpectations.value.boardConfidence = 'Stable'
    boardExpectations.value.pressureLevel = 'Medium'
  }

  // Send board message on significant changes
  if (boardExpectations.value.jobSecurity < 40 && Math.random() < 0.2) {
    addInboxMessage({
      from: 'Board of Directors',
      subject: 'Performance Concerns',
      message: `The board is concerned about the team's current position (${ourPosition}). We expect improvement in the coming rounds. Job security: ${boardExpectations.value.jobSecurity}/100`,
      type: 'news'
    })
  } else if (boardExpectations.value.jobSecurity > 85 && Math.random() < 0.15) {
    addInboxMessage({
      from: 'Board of Directors',
      subject: 'Excellent Progress',
      message: `The board is delighted with the team's performance this season. Keep up the great work!`,
      type: 'news'
    })
  }
}

// Helper function for ordinal suffixes (1st, 2nd, 3rd, etc.)
const getOrdinalSuffix = (num) => {
  const j = num % 10
  const k = num % 100
  if (j === 1 && k !== 11) return 'st'
  if (j === 2 && k !== 12) return 'nd'
  if (j === 3 && k !== 13) return 'rd'
  return 'th'
}
</script>

<template>
  <div class="football-manager">

    <!-- ========== MAIN MENU ========== -->
    <div v-if="gameState === 'MENU'" class="game-screen menu-screen">
      <div class="menu-container">
        <div class="menu-logo">
          <span class="logo-afl">AFL</span>
          <h1>COACH</h1>
          <p class="menu-tagline">Build Your Legacy</p>
        </div>
        <div class="menu-buttons">
          <button @click="startNewCareer" class="menu-btn primary">
            <span class="btn-icon">🏈</span>
            <span class="btn-text">New Career</span>
          </button>
          <button class="menu-btn" disabled>
            <span class="btn-icon">📂</span>
            <span class="btn-text">Load Career</span>
          </button>
          <button class="menu-btn" disabled>
            <span class="btn-icon">⚙️</span>
            <span class="btn-text">Options</span>
          </button>
        </div>
        <div class="menu-footer">
          <p>Season {{ season }}</p>
        </div>
      </div>
    </div>

    <!-- ========== CREATE MANAGER ========== -->
    <div v-if="gameState === 'CREATE_MANAGER'" class="game-screen create-screen">
      <div class="create-container">
        <h1>Create Your Manager</h1>
        <p class="create-subtitle">Start your coaching journey</p>

        <div class="create-form">
          <div class="form-group">
            <label>Name</label>
            <input type="text" v-model="manager.name" placeholder="Enter your name" class="form-input" />
          </div>

          <div class="form-row">
            <div class="form-group">
              <label>Age</label>
              <select v-model="manager.age" class="form-input">
                <option v-for="age in Array.from({length: 40}, (_, i) => i + 25)" :key="age" :value="age">{{ age }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>Nationality</label>
              <select v-model="manager.nationality" class="form-input">
                <option>Australian</option>
                <option>Irish</option>
                <option>English</option>
                <option>American</option>
                <option>New Zealander</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>Coaching Badges (Level {{ manager.coachingBadges }})</label>
            <input type="range" v-model.number="manager.coachingBadges" min="1" max="4" class="form-slider" />
            <div class="badge-labels">
              <span :class="{ active: manager.coachingBadges >= 1 }">Level 1</span>
              <span :class="{ active: manager.coachingBadges >= 2 }">Level 2</span>
              <span :class="{ active: manager.coachingBadges >= 3 }">Level 3</span>
              <span :class="{ active: manager.coachingBadges >= 4 }">Level 4</span>
            </div>
            <p class="form-hint">Higher badges unlock better jobs, but you start with lower reputation.</p>
          </div>

          <div class="form-group">
            <label>Preferred Style</label>
            <div class="style-options">
              <button
                v-for="style in ['Attacking', 'Balanced', 'Defensive']"
                :key="style"
                @click="manager.preferredStyle = style"
                :class="['style-btn', { active: manager.preferredStyle === style }]">
                {{ style }}
              </button>
            </div>
          </div>

          <div class="starting-stats">
            <h3>Starting Profile</h3>
            <div class="stat-preview">
              <div class="stat-item">
                <span class="stat-label">Reputation</span>
                <span class="stat-value">{{ 25 - (manager.coachingBadges * 5) + 10 }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Available Jobs</span>
                <span class="stat-value">{{ aflClubs.filter(c => c.jobAvailable && (25 - (manager.coachingBadges * 5) + 10) >= c.minRepRequired).length }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="create-actions">
          <button @click="gameState = 'MENU'" class="btn-secondary">Back</button>
          <button @click="manager.reputation = 25 - (manager.coachingBadges * 5) + 10; createManager()" class="btn-primary">Start Career</button>
        </div>
      </div>
    </div>

    <!-- ========== JOB HUNT ========== -->
    <div v-if="gameState === 'JOB_HUNT'" class="game-screen jobhunt-screen">
      <div class="jobhunt-container">
        <header class="jobhunt-header">
          <div class="manager-card">
            <h2>{{ manager.name }}</h2>
            <div class="manager-stats">
              <span>Rep: {{ manager.reputation }}</span>
              <span>Badges: Level {{ manager.coachingBadges }}</span>
              <span>Style: {{ manager.preferredStyle }}</span>
            </div>
          </div>
          <h1>Job Centre</h1>
        </header>

        <!-- Browse Jobs -->
        <div v-if="jobApplication.stage === 'browse'" class="job-listings">
          <h3>Available Positions ({{ availableJobs.length }})</h3>
          <div v-if="availableJobs.length === 0" class="no-jobs">
            <p>No jobs available at your reputation level.</p>
            <p>Increase your reputation by taking a lower-tier role first.</p>
          </div>
          <div class="jobs-grid">
            <div v-for="club in availableJobs" :key="club.id" class="job-card" :style="{ borderColor: club.colors.primary }">
              <div class="job-header" :style="{ background: club.colors.primary }">
                <h3>{{ club.name }}</h3>
                <span class="job-abbrev">{{ club.abbrev }}</span>
              </div>
              <div class="job-body">
                <div class="job-info">
                  <p><strong>Home:</strong> {{ club.homeGround }}</p>
                  <p><strong>Budget:</strong> ${{ (club.budget / 1000000).toFixed(0) }}M</p>
                  <p><strong>Reputation:</strong> {{ club.reputation }}/100</p>
                  <p><strong>Board Patience:</strong> {{ club.boardPatience > 60 ? 'High' : club.boardPatience > 40 ? 'Medium' : 'Low' }}</p>
                </div>
                <button @click="applyForJob(club)" class="apply-btn" :style="{ background: club.colors.secondary, color: club.colors.primary }">
                  Apply Now
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Applied - Waiting -->
        <div v-if="jobApplication.stage === 'applied'" class="application-status">
          <div class="loading-card">
            <div class="spinner"></div>
            <h3>Application Submitted</h3>
            <p>{{ jobApplication.club.name }} is reviewing your application...</p>
          </div>
        </div>

        <!-- Interview -->
        <div v-if="jobApplication.stage === 'interview'" class="interview-screen">
          <div class="interview-card">
            <div class="interview-header" :style="{ background: jobApplication.club.colors.primary }">
              <h2>Interview: {{ jobApplication.club.name }}</h2>
              <p>Question {{ jobApplication.currentQuestion + 1 }} of {{ jobApplication.interviewQuestions.length }}</p>
            </div>
            <div class="interview-body">
              <h3>{{ jobApplication.interviewQuestions[jobApplication.currentQuestion].q }}</h3>
              <div class="answer-options">
                <button
                  v-for="(answer, idx) in jobApplication.interviewQuestions[jobApplication.currentQuestion].answers"
                  :key="idx"
                  @click="answerQuestion(idx)"
                  class="answer-btn">
                  {{ answer.text }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Job Offer -->
        <div v-if="jobApplication.stage === 'offer'" class="offer-screen">
          <div class="offer-card">
            <div class="offer-header" :style="{ background: jobApplication.club.colors.primary }">
              <h2>Job Offer!</h2>
            </div>
            <div class="offer-body">
              <h3>{{ jobApplication.club.name }}</h3>
              <p class="offer-congrats">Congratulations! The board has offered you the role of Senior Coach.</p>
              <div class="offer-details">
                <div class="offer-item">
                  <span class="offer-label">Salary</span>
                  <span class="offer-value">${{ (jobApplication.offerSalary / 1000).toFixed(0) }}k per year</span>
                </div>
                <div class="offer-item">
                  <span class="offer-label">Contract Length</span>
                  <span class="offer-value">{{ jobApplication.offerYears }} years</span>
                </div>
              </div>
              <div class="offer-actions">
                <button @click="declineJob" class="btn-secondary">Decline</button>
                <button @click="acceptJob" class="btn-primary">Accept Offer</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Rejected -->
        <div v-if="jobApplication.stage === 'rejected'" class="rejected-screen">
          <div class="rejected-card">
            <h2>Application Unsuccessful</h2>
            <p>{{ jobApplication.club.name }} has decided to pursue other candidates.</p>
            <button @click="declineJob" class="btn-primary">Back to Jobs</button>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== IN-GAME (FM-style layout) ========== -->
    <div v-if="gameState === 'IN_GAME'" class="game-screen ingame-screen fm-layout" :style="fmThemeVars">
      <aside class="fm-sidebar">
        <div class="fm-club">
          <div class="club-badge" :style="{ background: currentClub?.colors?.primary }">
            {{ currentClub?.abbrev }}
          </div>
          <div class="fm-club-info">
            <span class="fm-club-name">{{ currentClub?.name }}</span>
            <span class="fm-manager-name">{{ manager.name }}</span>
          </div>
        </div>

        <nav class="tabs fm-nav">
          <button @click="switchTab('dashboard')" class="tab-btn" :class="{ active: activeTab === 'dashboard' }">
            <span class="nav-icon">🏠</span><span class="nav-label">Dashboard</span>
          </button>
          <button @click="switchTab('squad')" class="tab-btn" :class="{ active: activeTab === 'squad' }">
            <span class="nav-icon">👥</span><span class="nav-label">Squad</span>
          </button>
          <button @click="switchTab('match')" class="tab-btn" :class="{ active: activeTab === 'match' }">
            <span class="nav-icon">🏈</span><span class="nav-label">Match</span>
          </button>
          <button @click="switchTab('standings')" class="tab-btn" :class="{ active: activeTab === 'standings' }">
            <span class="nav-icon">🏆</span><span class="nav-label">Standings</span>
          </button>
          <button @click="switchTab('stats')" class="tab-btn" :class="{ active: activeTab === 'stats' }">
            <span class="nav-icon">📊</span><span class="nav-label">Stats</span>
          </button>
          <button @click="switchTab('inbox')" class="tab-btn" :class="{ active: activeTab === 'inbox' }">
            <span class="nav-icon">📬</span><span class="nav-label">Inbox</span>
            <span v-if="unreadMessages > 0" class="badge">{{ unreadMessages }}</span>
          </button>
          <button @click="switchTab('staff')" class="tab-btn" :class="{ active: activeTab === 'staff' }">
            <span class="nav-icon">👔</span><span class="nav-label">Staff</span>
          </button>
          <button @click="switchTab('finances')" class="tab-btn" :class="{ active: activeTab === 'finances' }">
            <span class="nav-icon">💰</span><span class="nav-label">Finances</span>
          </button>
          <button @click="switchTab('chat')" class="tab-btn" :class="{ active: activeTab === 'chat' }">
            <span class="nav-icon">💬</span><span class="nav-label">Chat</span>
          </button>
          <button @click="switchTab('calendar')" class="tab-btn" :class="{ active: activeTab === 'calendar' }">
            <span class="nav-icon">📅</span><span class="nav-label">Calendar</span>
          </button>
          <button @click="switchTab('tactics')" class="tab-btn" :class="{ active: activeTab === 'tactics' }">
            <span class="nav-icon">🎯</span><span class="nav-label">Tactics</span>
          </button>
          <button @click="switchTab('board')" class="tab-btn" :class="{ active: activeTab === 'board' }">
            <span class="nav-icon">🏛️</span><span class="nav-label">Board</span>
          </button>
        </nav>

        <div class="fm-sidebar-footer">
          <span>Season {{ season }}</span>
        </div>
      </aside>

      <div class="fm-main">
        <header class="manager-header fm-topbar">
          <div class="header-left">
            <div class="header-info">
              <h1>{{ teamName }}</h1>
              <p class="header-subtitle">Coach: {{ manager.name }} | Season {{ season }}</p>
            </div>
          </div>
          <div class="fm-date">
            📅 {{ formattedDate }}
            <span class="round-chip">Round {{ calendar.currentRound }}</span>
          </div>
          <div class="header-stats">
            <span class="stat">Team: {{ teamOverall }}</span>
            <span class="stat">Budget: ${{ (currentClub?.budget / 1000000 || 0).toFixed(1) }}M</span>
            <span class="stat" :class="{ warning: boardExpectations.jobSecurity < 50 }">Security: {{ boardExpectations.jobSecurity }}%</span>
            <button class="fm-continue" @click="continueGame" :disabled="isContinuing || currentMatch.active">
              {{ isContinuing ? 'Syncing…' : 'Continue ▶' }}
            </button>
          </div>
        </header>
        <div v-if="isContinuing" class="fm-syncbar"></div>

        <main class="fm-content">

    <!-- Dashboard Tab -->
    <div v-if="activeTab === 'dashboard'" class="tab-content">
      <div class="dashboard-grid">
        <!-- Quick Stats -->
        <div class="dashboard-card quick-stats">
          <h3>📊 Season Overview</h3>
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-value">{{ sortedStandings.findIndex(t => t.team === teamName) + 1 }}{{ getOrdinalSuffix(sortedStandings.findIndex(t => t.team === teamName) + 1) }}</div>
              <div class="stat-label">League Position</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ boardExpectations.jobSecurity }}%</div>
              <div class="stat-label">Job Security</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ teamOverall }}</div>
              <div class="stat-label">Team Rating</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">Day {{ calendar.currentDay }}</div>
              <div class="stat-label">Season Progress</div>
            </div>
          </div>
        </div>

        <!-- Next Match -->
        <div class="dashboard-card next-match-preview" v-if="nextMatch">
          <h3>🏉 Next Match</h3>
          <div class="match-teams">
            <span class="team">{{ nextMatch.homeTeam }}</span>
            <span class="vs">vs</span>
            <span class="team">{{ nextMatch.awayTeam }}</span>
          </div>
          <p class="match-info">Day {{ nextMatch.day }} • Round {{ nextMatch.round }}</p>
          <p class="days-away">{{ nextMatch.day - calendar.currentDay }} days away</p>
          <button @click="activeTab = 'calendar'" class="quick-action-btn">View Calendar</button>
        </div>

        <!-- Key Players -->
        <div class="dashboard-card key-players">
          <h3>⭐ Key Players</h3>
          <div class="player-list">
            <div v-for="player in squad.slice().sort((a, b) => b.form - a.form).slice(0, 3)" :key="player.id" class="key-player">
              <span class="player-name">{{ player.name }}</span>
              <span class="player-pos">{{ player.position }}</span>
              <span class="player-form" :class="{
                excellent: player.form >= 8,
                good: player.form >= 7 && player.form < 8,
                average: player.form < 7
              }">{{ player.form.toFixed(1) }}</span>
            </div>
          </div>
        </div>

        <!-- Recent Form -->
        <div class="dashboard-card recent-form">
          <h3>📈 Recent Results</h3>
          <div v-if="fixtures.filter(f => f.played).length === 0" class="empty">
            No matches played yet
          </div>
          <div v-else class="form-guide">
            <div v-for="fixture in fixtures.filter(f => f.played).slice(-5).reverse()" :key="fixture.id" class="form-result">
              <span class="opponent">{{ fixture.homeTeam === teamName ? fixture.awayTeam : fixture.homeTeam }}</span>
              <span class="result-badge" :class="{
                win: (fixture.homeTeam === teamName && fixture.homeScore > fixture.awayScore) ||
                     (fixture.awayTeam === teamName && fixture.awayScore > fixture.homeScore),
                loss: (fixture.homeTeam === teamName && fixture.homeScore < fixture.awayScore) ||
                      (fixture.awayTeam === teamName && fixture.awayScore < fixture.homeScore),
                draw: fixture.homeScore === fixture.awayScore
              }">
                {{ (fixture.homeTeam === teamName && fixture.homeScore > fixture.awayScore) ||
                   (fixture.awayTeam === teamName && fixture.awayScore > fixture.homeScore) ? 'W' :
                   fixture.homeScore === fixture.awayScore ? 'D' : 'L' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Squad Status -->
        <div class="dashboard-card squad-status">
          <h3>👥 Squad Status</h3>
          <div class="status-grid">
            <div class="status-item">
              <span class="status-number">{{ squad.filter(p => !p.injured && !p.suspended).length }}</span>
              <span class="status-label">Available</span>
            </div>
            <div class="status-item injured">
              <span class="status-number">{{ squad.filter(p => p.injured).length }}</span>
              <span class="status-label">Injured</span>
            </div>
            <div class="status-item suspended">
              <span class="status-number">{{ squad.filter(p => p.suspended).length }}</span>
              <span class="status-label">Suspended</span>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="dashboard-card quick-actions">
          <h3>⚡ Quick Actions</h3>
          <button @click="simulateDay" class="action-btn-dash">Simulate Day</button>
          <button @click="simulateWeek" class="action-btn-dash">Simulate Week</button>
          <button @click="activeTab = 'tactics'" class="action-btn-dash">Adjust Tactics</button>
          <button @click="activeTab = 'squad'" class="action-btn-dash">View Squad</button>
        </div>
      </div>
    </div>

    <!-- Squad Tab -->
    <div v-if="activeTab === 'squad'" class="tab-content">
      <div class="squad-controls">
        <button @click="healAllPlayers" class="action-btn">🏥 Heal All Players</button>
      </div>

      <div class="squad-grid">
        <div
          v-for="player in squad"
          :key="player.id"
          class="player-card fm-style"
          :class="{ injured: player.injured, suspended: player.suspended }">
          <div class="player-header">
            <span class="player-position">{{ player.position }}</span>
            <span class="player-overall">{{ player.overall }}</span>
          </div>
          <h3>{{ player.name }}</h3>
          <div class="player-stats">
            <span>Age: {{ player.age }}</span>
            <span>Value: ${{ (player.value / 1000000).toFixed(1) }}M</span>
          </div>

          <!-- FM-style metrics -->
          <div class="fm-metrics">
            <div class="metric">
              <span class="metric-label">Form</span>
              <span class="metric-value" :class="{
                good: player.form >= 7.5,
                average: player.form >= 6.5 && player.form < 7.5,
                poor: player.form < 6.5
              }">{{ player.form.toFixed(1) }}</span>
            </div>
            <div class="metric">
              <span class="metric-label">Morale</span>
              <span class="metric-value" :class="{
                good: player.morale >= 80,
                average: player.morale >= 60 && player.morale < 80,
                poor: player.morale < 60
              }">{{ player.morale }}</span>
            </div>
            <div class="metric">
              <span class="metric-label">Fitness</span>
              <span class="metric-value" :class="{
                good: player.fitness >= 90,
                average: player.fitness >= 75 && player.fitness < 90,
                poor: player.fitness < 75
              }">{{ player.fitness }}%</span>
            </div>
          </div>

          <!-- Attributes -->
          <div class="player-attributes">
            <div class="attr-item">
              <span class="attr-label">Pace</span>
              <span class="attr-val">{{ player.attributes.pace }}</span>
            </div>
            <div class="attr-item">
              <span class="attr-label">Mark</span>
              <span class="attr-val">{{ player.attributes.marking }}</span>
            </div>
            <div class="attr-item">
              <span class="attr-label">Kick</span>
              <span class="attr-val">{{ player.attributes.kicking }}</span>
            </div>
            <div class="attr-item">
              <span class="attr-label">End</span>
              <span class="attr-val">{{ player.attributes.endurance }}</span>
            </div>
          </div>

          <div class="player-performance">
            <span>🏉 {{ player.goals }}</span>
            <span>📊 {{ player.behinds }}</span>
            <span>🎮 {{ player.matches }}</span>
            <span v-if="player.yellowCards > 0">🟨 {{ player.yellowCards }}</span>
            <span v-if="player.redCards > 0">🟥 {{ player.redCards }}</span>
          </div>

          <div v-if="player.injured" class="status-badge injury">
            🚑 INJURED ({{ player.injuryDaysRemaining }} days)
          </div>
          <div v-if="player.suspended" class="status-badge suspension">
            ⛔ SUSPENDED ({{ player.suspensionDaysRemaining }} days)
          </div>
        </div>
      </div>
    </div>

    <!-- Match Tab - Complete Match Day Experience -->
    <div v-if="activeTab === 'match'" class="tab-content match-day-container">

      <!-- IDLE STATE - Select opponent to start match day -->
      <div v-if="matchDayState === 'IDLE'" class="match-setup">
        <h2>🏟️ Match Day</h2>

        <!-- Scout Reports -->
        <div v-if="Object.keys(scoutReports).length > 0" class="scout-reports-section">
          <h3>📋 Opposition Scouting</h3>
          <div class="scout-reports">
            <div v-for="(report, team) in scoutReports" :key="team" class="scout-report-card">
              <h4>{{ team }}</h4>
              <div class="scout-rating">
                <span class="rating-label">Team Rating:</span>
                <span class="rating-value" :class="{
                  'rating-high': report.rating >= 80,
                  'rating-medium': report.rating >= 70 && report.rating < 80,
                  'rating-low': report.rating < 70
                }">{{ report.rating }}/100</span>
              </div>
            </div>
          </div>
        </div>

        <h3>Select Opponent</h3>
        <div class="opponent-select">
          <button
            v-for="opponent in availableOpponents"
            :key="opponent"
            @click="initMatchDay(opponent)"
            class="opponent-btn">
            vs {{ opponent }}
          </button>
        </div>
        <button @click="startRandomMatch()" class="action-btn random-match">
          ⚡ Random Match
        </button>
      </div>

      <!-- PRE-MATCH STATE - Team Selection -->
      <div v-if="matchDayState === 'PRE_MATCH'" class="pre-match-screen">
        <div class="match-header">
          <div class="match-info">
            <h2>{{ currentMatch.homeTeam }} vs {{ currentMatch.awayTeam }}</h2>
            <div class="match-details">
              <span>🏟️ {{ currentMatch.venue }}</span>
              <span>☀️ {{ currentMatch.weather }}</span>
              <span>👥 {{ currentMatch.attendance.toLocaleString() }} expected</span>
            </div>
          </div>
        </div>

        <div class="team-selection-panel">
          <h3>📋 Team Selection</h3>
          <p>Select your starting 18 + 4 interchange</p>

          <div class="selection-summary">
            <span :class="{ complete: selectedTeam.onField.length === 18 }">
              On Field: {{ selectedTeam.onField.length }}/18
            </span>
            <span :class="{ complete: selectedTeam.interchange.length === 4 }">
              Interchange: {{ selectedTeam.interchange.length }}/4
            </span>
            <span>Emergencies: {{ selectedTeam.emergencies.length }}</span>
          </div>

          <div class="player-selection-grid">
            <div
              v-for="player in availablePlayers"
              :key="player.id"
              class="player-select-card"
              :class="getPlayerSelectionStatus(player)"
              @click="togglePlayerSelection(player)">
              <div class="player-select-info">
                <span class="player-name">{{ player.name }}</span>
                <span class="player-pos">{{ player.position }}</span>
              </div>
              <div class="player-select-stats">
                <span class="overall">{{ player.overall }}</span>
                <span class="form" :class="{ hot: player.form >= 7.5, cold: player.form < 6 }">
                  {{ player.form.toFixed(1) }}
                </span>
                <span class="fitness" :class="{ low: player.fitness < 80 }">
                  {{ player.fitness }}%
                </span>
              </div>
              <div class="selection-badge">
                <span v-if="getPlayerSelectionStatus(player) === 'onField'">STARTING</span>
                <span v-else-if="getPlayerSelectionStatus(player) === 'interchange'">BENCH</span>
                <span v-else-if="getPlayerSelectionStatus(player) === 'emergency'">EMG</span>
              </div>
            </div>
          </div>

          <div v-if="availablePlayers.length < 18" class="selection-warning">
            ⚠️ Only {{ availablePlayers.length }} players are fit for selection (injuries/suspensions). You need at least 18 to field a team — Confirm Team stays disabled until more players recover.
          </div>

          <div class="selection-actions">
            <button @click="autoSelectTeam" class="action-btn secondary">
              🤖 Auto Select Best Team
            </button>
            <button
              @click="confirmTeamSelection"
              class="action-btn primary"
              :disabled="selectedTeam.onField.length < 18">
              Confirm Team ➡️
            </button>
          </div>
        </div>
      </div>

      <!-- TEAM_SELECTION STATE - Captain's Address -->
      <div v-if="matchDayState === 'TEAM_SELECTION'" class="captains-address-screen">
        <div class="match-header">
          <h2>🎤 Captain's Address</h2>
          <p>Choose your pre-match message to the team — the match starts straight after</p>
        </div>

        <div class="selected-team-preview">
          <h3>Your Team</h3>
          <div class="team-preview-grid">
            <div v-for="player in selectedTeam.onField" :key="player.id" class="preview-player">
              {{ player.name }} ({{ player.position }})
            </div>
          </div>
          <div class="interchange-preview">
            <strong>Bench:</strong>
            <span v-for="player in selectedTeam.interchange" :key="player.id">
              {{ player.name }}
            </span>
          </div>
        </div>

        <div class="address-options">
          <button
            v-for="address in captainAddressOptions"
            :key="address.id"
            @click="selectCaptainAddress(address)"
            class="address-option">
            <span class="address-text">"{{ address.text }}"</span>
            <span class="address-effect">
              <span v-if="address.effect.focus > 0">+Focus</span>
              <span v-if="address.effect.focus < 0">-Focus</span>
              <span v-if="address.effect.intensity > 0">+Intensity</span>
              <span v-if="address.effect.intensity < 0">-Intensity</span>
            </span>
          </button>
        </div>
      </div>

      <!-- PLAYING STATE - Live Match -->
      <div v-if="matchDayState === 'PLAYING'" class="live-match-screen">
        <div class="live-scoreboard scoreboard">
          <div class="team-score home" :class="{ winning: currentMatch.homeGoals * 6 + currentMatch.homeBehinds > currentMatch.awayGoals * 6 + currentMatch.awayBehinds }">
            <h2>{{ currentMatch.homeTeam }}</h2>
            <div class="score-big">
              {{ currentMatch.homeGoals }}.{{ currentMatch.homeBehinds }}
              <span class="total">({{ currentMatch.homeGoals * 6 + currentMatch.homeBehinds }})</span>
            </div>
          </div>
          <div class="match-clock">
            <div class="quarter-display">Q{{ currentMatch.quarter }}</div>
            <div class="time-display">{{ currentMatch.minute % 30 || 30 }}'</div>
            <div class="match-controls">
              <button @click="toggleMatchPause" class="control-btn">
                {{ currentMatch.paused ? '▶️ Resume' : '⏸️ Pause' }}
              </button>
            </div>
          </div>
          <div class="team-score away" :class="{ winning: currentMatch.awayGoals * 6 + currentMatch.awayBehinds > currentMatch.homeGoals * 6 + currentMatch.homeBehinds }">
            <h2>{{ currentMatch.awayTeam }}</h2>
            <div class="score-big">
              {{ currentMatch.awayGoals }}.{{ currentMatch.awayBehinds }}
              <span class="total">({{ currentMatch.awayGoals * 6 + currentMatch.awayBehinds }})</span>
            </div>
          </div>
        </div>

        <!-- 3D Match View -->
        <MatchViewer3D :match="currentMatch" :home-color="currentClub?.colors?.primary || '#cc2031'" :away-color="opponentMatchColor" />

        <!-- Quarter Scores -->
        <div class="quarter-scores">
          <div class="qtr-header">
            <span></span>
            <span>Q1</span>
            <span>Q2</span>
            <span>Q3</span>
            <span>Q4</span>
          </div>
          <div class="qtr-row home">
            <span>{{ currentMatch.homeTeam }}</span>
            <span v-for="(score, idx) in currentMatch.quarterScores.home" :key="'h'+idx">
              {{ idx < currentMatch.quarter ? score : '-' }}
            </span>
          </div>
          <div class="qtr-row away">
            <span>{{ currentMatch.awayTeam }}</span>
            <span v-for="(score, idx) in currentMatch.quarterScores.away" :key="'a'+idx">
              {{ idx < currentMatch.quarter ? score : '-' }}
            </span>
          </div>
        </div>

        <!-- Live Stats -->
        <div class="live-match-stats">
          <div class="stat-row">
            <span class="stat-label">Possession</span>
            <div class="stat-bar-wrapper">
              <div class="stat-bar-fill home" :style="{ width: ((currentMatch.possession.home / Math.max(1, currentMatch.possession.home + currentMatch.possession.away)) * 100) + '%' }"></div>
            </div>
            <span class="stat-values">
              {{ Math.round((currentMatch.possession.home / Math.max(1, currentMatch.possession.home + currentMatch.possession.away)) * 100) }}% -
              {{ Math.round((currentMatch.possession.away / Math.max(1, currentMatch.possession.home + currentMatch.possession.away)) * 100) }}%
            </span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Momentum</span>
            <div class="momentum-bar">
              <div class="momentum-marker" :style="{ left: ((currentMatch.momentum + 100) / 2) + '%' }"></div>
            </div>
          </div>
        </div>

        <!-- Live Interchange -->
        <div class="live-interchange">
          <h4>🔄 Interchange</h4>
          <div class="bench-players">
            <div v-for="player in selectedTeam.interchange" :key="player.id" class="bench-player">
              {{ player.name }} ({{ player.position }})
            </div>
          </div>
        </div>

        <!-- Match Commentary -->
        <div class="match-commentary">
          <h3>📻 Live Commentary</h3>
          <div class="commentary-feed">
            <div
              v-for="(event, index) in currentMatch.events.slice(0, 15)"
              :key="index"
              class="commentary-item"
              :class="event.type">
              <span class="event-time">{{ event.minute }}'</span>
              <span class="event-text">{{ event.message }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- QUARTER_BREAK STATE - Tactical Adjustments -->
      <div v-if="matchDayState === 'QUARTER_BREAK'" class="quarter-break-screen">
        <div class="break-header">
          <h2>⏱️ Quarter Time Break</h2>
          <div class="break-score">
            {{ currentMatch.homeTeam }} {{ currentMatch.homeGoals }}.{{ currentMatch.homeBehinds }} ({{ currentMatch.homeGoals * 6 + currentMatch.homeBehinds }})
            -
            {{ currentMatch.awayTeam }} {{ currentMatch.awayGoals }}.{{ currentMatch.awayBehinds }} ({{ currentMatch.awayGoals * 6 + currentMatch.awayBehinds }})
          </div>
        </div>

        <div class="tactical-panel">
          <h3>📋 Tactical Adjustments</h3>
          <p>Select up to 2 adjustments for the next quarter</p>

          <div class="tactical-options">
            <button
              v-for="action in availableQuarterActions"
              :key="action.id"
              @click="toggleQuarterAction(action.id)"
              class="tactical-btn"
              :class="{ selected: quarterBreakActions.includes(action.id) }">
              {{ action.text }}
            </button>
          </div>

          <div class="current-tactics">
            <h4>Current Tactics</h4>
            <div class="tactic-bars">
              <div class="tactic-item">
                <span>Attack</span>
                <div class="tactic-bar"><div :style="{ width: matchTactics.attack + '%' }"></div></div>
                <span>{{ matchTactics.attack }}</span>
              </div>
              <div class="tactic-item">
                <span>Defense</span>
                <div class="tactic-bar"><div :style="{ width: matchTactics.defense + '%' }"></div></div>
                <span>{{ matchTactics.defense }}</span>
              </div>
              <div class="tactic-item">
                <span>Tempo</span>
                <div class="tactic-bar"><div :style="{ width: matchTactics.tempo + '%' }"></div></div>
                <span>{{ matchTactics.tempo }}</span>
              </div>
              <div class="tactic-item">
                <span>Intensity</span>
                <div class="tactic-bar"><div :style="{ width: matchTactics.intensity + '%' }"></div></div>
                <span>{{ matchTactics.intensity }}</span>
              </div>
            </div>
          </div>
        </div>

        <button @click="resumeFromQuarterBreak" class="action-btn primary large">
          ▶️ Start Quarter {{ currentMatch.quarter + 1 }}
        </button>
      </div>

      <!-- POST_MATCH STATE - Match Summary -->
      <div v-if="matchDayState === 'POST_MATCH'" class="post-match-screen">
        <div class="final-result">
          <h2>🔔 Full Time</h2>
          <div class="final-scoreboard">
            <div class="final-team home">
              <h3>{{ currentMatch.homeTeam }}</h3>
              <div class="final-score">
                {{ currentMatch.homeGoals }}.{{ currentMatch.homeBehinds }}
                <span>({{ currentMatch.homeGoals * 6 + currentMatch.homeBehinds }})</span>
              </div>
            </div>
            <div class="vs-divider">vs</div>
            <div class="final-team away">
              <h3>{{ currentMatch.awayTeam }}</h3>
              <div class="final-score">
                {{ currentMatch.awayGoals }}.{{ currentMatch.awayBehinds }}
                <span>({{ currentMatch.awayGoals * 6 + currentMatch.awayBehinds }})</span>
              </div>
            </div>
          </div>
        </div>

        <div class="match-summary">
          <div class="summary-section">
            <h3>⭐ Best on Ground</h3>
            <div class="bog-player" v-if="currentMatch.bestOnGround">
              <span class="bog-name">{{ currentMatch.bestOnGround.name }}</span>
              <span class="bog-stats">
                Rating: {{ currentMatch.playerStats[currentMatch.bestOnGround.id]?.rating.toFixed(1) }}
              </span>
            </div>
          </div>

          <div class="summary-section">
            <h3>📊 Player Ratings</h3>
            <div class="player-ratings">
              <div
                v-for="player in selectedTeam.onField.concat(selectedTeam.interchange).sort((a, b) => (currentMatch.playerStats[b.id]?.rating || 0) - (currentMatch.playerStats[a.id]?.rating || 0)).slice(0, 10)"
                :key="player.id"
                class="rating-row">
                <span class="rating-name">{{ player.name }}</span>
                <span class="rating-pos">{{ player.position }}</span>
                <span class="rating-value" :class="{
                  excellent: currentMatch.playerStats[player.id]?.rating >= 8,
                  good: currentMatch.playerStats[player.id]?.rating >= 7,
                  average: currentMatch.playerStats[player.id]?.rating >= 5.5,
                  poor: currentMatch.playerStats[player.id]?.rating < 5.5
                }">
                  {{ currentMatch.playerStats[player.id]?.rating.toFixed(1) }}
                </span>
                <span class="rating-stats">
                  {{ currentMatch.playerStats[player.id]?.disposals || 0 }}D
                  {{ currentMatch.playerStats[player.id]?.marks || 0 }}M
                  {{ currentMatch.playerStats[player.id]?.tackles || 0 }}T
                  {{ currentMatch.playerStats[player.id]?.goals || 0 }}G
                </span>
              </div>
            </div>
          </div>

          <div class="summary-section">
            <h3>📈 Match Stats</h3>
            <div class="match-stats-final">
              <p>Attendance: {{ currentMatch.attendance.toLocaleString() }}</p>
              <p>Venue: {{ currentMatch.venue }}</p>
              <p>Weather: {{ currentMatch.weather }}</p>
            </div>
          </div>
        </div>

        <div class="post-match-actions">
          <button @click="goToPressConference" class="action-btn primary">
            🎤 Press Conference
          </button>
          <button @click="finishMatchDay" class="action-btn secondary">
            Skip to Results ➡️
          </button>
        </div>
      </div>

      <!-- PRESS_CONFERENCE STATE -->
      <div v-if="matchDayState === 'PRESS_CONFERENCE'" class="press-conference-screen">
        <div class="press-header">
          <h2>🎤 Post-Match Press Conference</h2>
          <p>Question {{ currentPressQuestion + 1 }} of {{ pressConferenceQuestions.length }}</p>
        </div>

        <div class="press-question" v-if="pressConferenceQuestions[currentPressQuestion]">
          <div class="journalist">
            <span class="journalist-icon">🎙️</span>
            <p class="question-text">"{{ pressConferenceQuestions[currentPressQuestion].q }}"</p>
          </div>

          <div class="answer-options">
            <button
              v-for="(answer, idx) in pressConferenceQuestions[currentPressQuestion].answers"
              :key="idx"
              @click="answerPressQuestion(idx)"
              class="answer-btn">
              "{{ answer.text }}"
            </button>
          </div>
        </div>

        <button @click="skipPressConference" class="skip-btn">
          Skip Conference (small reputation penalty)
        </button>
      </div>

    </div>

    <!-- Standings Tab -->
    <div v-if="activeTab === 'standings'" class="tab-content">
      <div class="standings-controls">
        <button @click="resetSeason" class="action-btn">🔄 Reset Season</button>
      </div>

      <table class="standings-table">
        <thead>
          <tr>
            <th>Pos</th>
            <th>Team</th>
            <th>P</th>
            <th>W</th>
            <th>D</th>
            <th>L</th>
            <th>PF</th>
            <th>PA</th>
            <th>%</th>
            <th>Pts</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(team, index) in sortedStandings"
            :key="team.team"
            :class="{ 'our-team': team.team === teamName }">
            <td>{{ index + 1 }}</td>
            <td class="team-name">{{ team.team }}</td>
            <td>{{ team.played }}</td>
            <td>{{ team.won }}</td>
            <td>{{ team.drawn }}</td>
            <td>{{ team.lost }}</td>
            <td>{{ team.pointsFor }}</td>
            <td>{{ team.pointsAgainst }}</td>
            <td :class="{ positive: team.percentage > 100, negative: team.percentage < 100 }">
              {{ team.percentage }}
            </td>
            <td class="points">{{ team.premiership }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Statistics Tab -->
    <div v-if="activeTab === 'stats'" class="tab-content">
      <div class="stats-section">
        <h2>Top Goal Kickers</h2>
        <div v-if="topScorers.length === 0" class="empty-state">
          No goals kicked yet. Play some matches!
        </div>
        <div v-else class="top-scorers">
          <div
            v-for="(player, index) in topScorers"
            :key="player.id"
            class="scorer-row">
            <span class="rank">{{ index + 1 }}</span>
            <span class="scorer-name">{{ player.name }}</span>
            <span class="scorer-position">{{ player.position }}</span>
            <span class="scorer-goals">🏉 {{ player.goals }}</span>
          </div>
        </div>

        <h2 style="margin-top: 2rem;">Squad Overview</h2>
        <div class="squad-overview">
          <div class="overview-stat">
            <h3>{{ squad.length }}</h3>
            <p>Players</p>
          </div>
          <div class="overview-stat">
            <h3>{{ teamOverall }}</h3>
            <p>Team Rating</p>
          </div>
          <div class="overview-stat">
            <h3>{{ squad.filter(p => p.injured).length }}</h3>
            <p>Injured</p>
          </div>
          <div class="overview-stat">
            <h3>${{ (squad.reduce((sum, p) => sum + p.value, 0) / 1000000).toFixed(0) }}M</h3>
            <p>Squad Value</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Inbox Tab -->
    <div v-if="activeTab === 'inbox'" class="tab-content inbox-tab">
      <div class="inbox-container">
        <!-- Sidebar -->
        <div class="inbox-sidebar">
          <div class="inbox-logo">
            <span class="logo-icon">📬</span>
            <span class="logo-text">Club Mail</span>
          </div>

          <div class="inbox-folders">
            <div class="folder-section-label">Main</div>
            <button
              @click="inboxFilter = 'all'"
              :class="['folder-btn', { active: inboxFilter === 'all' }]">
              <span class="folder-icon">📥</span>
              <span class="folder-name">Inbox</span>
              <span class="folder-count" v-if="inbox.filter(m => !m.archived).length">{{ inbox.filter(m => !m.archived).length }}</span>
            </button>
            <button
              @click="inboxFilter = 'unread'"
              :class="['folder-btn', { active: inboxFilter === 'unread' }]">
              <span class="folder-icon">🔵</span>
              <span class="folder-name">Unread</span>
              <span class="folder-count unread-count" v-if="unreadMessages">{{ unreadMessages }}</span>
            </button>
            <button
              @click="inboxFilter = 'starred'"
              :class="['folder-btn', { active: inboxFilter === 'starred' }]">
              <span class="folder-icon">⭐</span>
              <span class="folder-name">Starred</span>
              <span class="folder-count" v-if="starredCount">{{ starredCount }}</span>
            </button>
            <button
              @click="inboxFilter = 'urgent'"
              :class="['folder-btn urgent-folder', { active: inboxFilter === 'urgent' }]">
              <span class="folder-icon">🚨</span>
              <span class="folder-name">Urgent</span>
              <span class="folder-count urgent-count" v-if="urgentCount">{{ urgentCount }}</span>
            </button>

            <div class="folder-section-label">Categories</div>
            <button
              @click="inboxFilter = 'match'"
              :class="['folder-btn', { active: inboxFilter === 'match' }]">
              <span class="folder-icon">🏉</span>
              <span class="folder-name">Match</span>
            </button>
            <button
              @click="inboxFilter = 'board'"
              :class="['folder-btn', { active: inboxFilter === 'board' }]">
              <span class="folder-icon">🏛️</span>
              <span class="folder-name">Board</span>
            </button>
            <button
              @click="inboxFilter = 'transfer'"
              :class="['folder-btn', { active: inboxFilter === 'transfer' }]">
              <span class="folder-icon">🔄</span>
              <span class="folder-name">Transfers</span>
            </button>
            <button
              @click="inboxFilter = 'staff'"
              :class="['folder-btn', { active: inboxFilter === 'staff' }]">
              <span class="folder-icon">👔</span>
              <span class="folder-name">Staff</span>
            </button>
            <button
              @click="inboxFilter = 'finance'"
              :class="['folder-btn', { active: inboxFilter === 'finance' }]">
              <span class="folder-icon">💰</span>
              <span class="folder-name">Finance</span>
            </button>
            <button
              @click="inboxFilter = 'media'"
              :class="['folder-btn', { active: inboxFilter === 'media' }]">
              <span class="folder-icon">📺</span>
              <span class="folder-name">Media</span>
            </button>
            <button
              @click="inboxFilter = 'news'"
              :class="['folder-btn', { active: inboxFilter === 'news' }]">
              <span class="folder-icon">📰</span>
              <span class="folder-name">News</span>
            </button>
          </div>

          <div class="inbox-actions-sidebar">
            <label class="archive-toggle">
              <input type="checkbox" v-model="showArchived" />
              <span>Show Archived</span>
            </label>
            <button @click="markAllAsRead" class="sidebar-action-btn">
              <span>✓</span> Mark All Read
            </button>
            <button @click="deleteAllRead" class="sidebar-action-btn danger">
              <span>🗑️</span> Clear Read
            </button>
          </div>
        </div>

        <!-- Main Content -->
        <div class="inbox-main">
          <div class="inbox-toolbar">
            <div class="toolbar-left">
              <h2>{{ inboxFilterLabel }}</h2>
              <span class="message-count">{{ filteredInbox.length }} messages</span>
            </div>
            <div class="toolbar-right">
              <select v-model="inboxSortBy" class="sort-select">
                <option value="date">Sort by Date</option>
                <option value="priority">Sort by Priority</option>
                <option value="from">Sort by Sender</option>
              </select>
              <div class="inbox-search">
                <span class="search-icon">🔍</span>
                <input
                  type="text"
                  v-model="inboxSearch"
                  placeholder="Search..."
                  class="inbox-search-input"
                />
              </div>
            </div>
          </div>

          <div class="inbox-list-new">
            <div v-if="filteredInbox.length === 0" class="inbox-empty">
              <div class="empty-icon">📭</div>
              <h3>No messages</h3>
              <p>{{ inboxFilter === 'all' ? 'Your inbox is empty' : 'No messages in this category' }}</p>
            </div>

            <div
              v-for="message in filteredInbox"
              :key="message.id"
              class="message-row"
              :class="[
                { unread: !message.read },
                { selected: selectedMessage?.id === message.id },
                { starred: message.starred },
                getPriorityClass(message.priority)
              ]"
              @click="selectMessage(message)">
              <div class="message-actions-left">
                <button @click.stop="toggleStar(message.id)" class="star-btn" :class="{ active: message.starred }">
                  {{ message.starred ? '★' : '☆' }}
                </button>
              </div>
              <div class="message-priority-indicator" v-if="message.priority === 'urgent' || message.priority === 'high'">
                <span v-if="message.priority === 'urgent'" class="priority-dot urgent"></span>
                <span v-else class="priority-dot high"></span>
              </div>
              <div class="message-type-icon">
                {{ getMessageIcon(message.type) }}
              </div>
              <div class="message-content-preview">
                <div class="message-top-row">
                  <span class="message-from-new">{{ message.from }}</span>
                  <span class="message-date-new">{{ message.date }}</span>
                </div>
                <div class="message-subject-new">
                  <span v-if="message.priority === 'urgent'" class="urgent-tag">URGENT</span>
                  {{ message.subject }}
                </div>
                <div class="message-snippet">{{ message.message.substring(0, 100) }}{{ message.message.length > 100 ? '...' : '' }}</div>
              </div>
              <div class="message-actions-right">
                <button @click.stop="archiveMessage(message.id)" class="action-icon-btn" title="Archive">📁</button>
                <button @click.stop="deleteMessage(message.id)" class="action-icon-btn delete" title="Delete">🗑️</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Message Detail -->
        <div class="inbox-detail" :class="{ 'has-message': selectedMessage }">
          <div v-if="!selectedMessage" class="detail-empty">
            <div class="empty-detail-icon">✉️</div>
            <h3>Select a message</h3>
            <p>Choose a message from the list to read it</p>
          </div>

          <div v-else class="detail-content">
            <div class="detail-header">
              <div class="detail-from">
                <div class="sender-avatar">{{ getMessageIcon(selectedMessage.type) }}</div>
                <div class="sender-info">
                  <h3>{{ selectedMessage.from }}</h3>
                  <span class="detail-date">{{ selectedMessage.date }}</span>
                </div>
              </div>
              <div class="detail-header-actions">
                <button @click="toggleStar(selectedMessage.id)" class="header-action-btn" :class="{ starred: selectedMessage.starred }">
                  {{ selectedMessage.starred ? '★' : '☆' }}
                </button>
                <button @click="archiveMessage(selectedMessage.id)" class="header-action-btn">📁</button>
                <button @click="selectedMessage = null" class="close-detail-btn">×</button>
              </div>
            </div>

            <div class="detail-subject-bar">
              <h2 class="detail-subject">
                <span v-if="selectedMessage.priority === 'urgent'" class="urgent-badge">URGENT</span>
                <span v-else-if="selectedMessage.priority === 'high'" class="high-badge">HIGH PRIORITY</span>
                {{ selectedMessage.subject }}
              </h2>
              <span class="detail-type-tag">{{ selectedMessage.type }}</span>
            </div>

            <div class="detail-body">
              <div class="message-content">
                <p>{{ selectedMessage.message }}</p>
              </div>

              <!-- Replies Thread -->
              <div v-if="selectedMessage.replies?.length" class="replies-thread">
                <div class="thread-divider">
                  <span>Conversation ({{ selectedMessage.replies.length }})</span>
                </div>
                <div
                  v-for="(reply, idx) in selectedMessage.replies"
                  :key="idx"
                  class="reply-bubble"
                  :class="{ 'from-you': reply.from === 'You' }">
                  <div class="reply-header">
                    <strong>{{ reply.from }}</strong>
                    <span class="reply-date">{{ reply.date }}</span>
                  </div>
                  <p>{{ reply.message }}</p>
                </div>
              </div>
            </div>

            <div class="detail-footer">
              <div v-if="!showReplyBox" class="footer-actions">
                <button @click="showReplyBox = true" class="reply-btn primary">
                  ↩️ Reply
                </button>
                <button @click="deleteMessage(selectedMessage.id); selectedMessage = null" class="reply-btn danger">
                  🗑️ Delete
                </button>
              </div>

              <div v-else class="reply-box">
                <textarea
                  v-model="replyText"
                  placeholder="Type your reply..."
                  class="reply-textarea"
                  rows="3"
                ></textarea>
                <div class="reply-box-actions">
                  <button @click="showReplyBox = false" class="reply-btn cancel">Cancel</button>
                  <button @click="sendReply" class="reply-btn primary" :disabled="!replyText.trim()">
                    Send Reply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Staff Tab -->
    <div v-if="activeTab === 'staff'" class="tab-content">
      <div class="staff-header">
        <h2>Coaching Staff</h2>
        <p class="staff-count">{{ staff.length }} staff members</p>
      </div>

      <div class="staff-grid">
        <div
          v-for="member in staff"
          :key="member.id"
          class="staff-card">
          <div class="staff-header-info">
            <h3>{{ member.name }}</h3>
            <span class="staff-role">{{ member.role }}</span>
          </div>
          <div class="staff-stats">
            <div class="stat-item">
              <span class="stat-label">Rating</span>
              <span class="stat-value">{{ member.rating }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Morale</span>
              <span class="stat-value" :class="{ low: member.morale < 50, medium: member.morale >= 50 && member.morale < 75, high: member.morale >= 75 }">
                {{ member.morale }}%
              </span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Salary</span>
              <span class="stat-value">${{ (member.salary / 1000).toFixed(0) }}k/yr</span>
            </div>
          </div>
          <div class="staff-actions">
            <button @click="boostStaffMorale(member.id)" class="action-btn small">
              Bonus ($10k)
            </button>
            <button @click="fireStaff(member.id)" class="action-btn small danger">
              Release
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Finances Tab - Professional Dashboard -->
    <div v-if="activeTab === 'finances'" class="tab-content finances-dashboard finance-summary">
      <div class="finances-header">
        <div class="header-left">
          <h2>💰 Financial Overview</h2>
          <span class="season-badge">Season {{ season }} - Week {{ finances.week }}</span>
        </div>
        <button @click="processWeeklyFinances" class="action-btn primary">
          Advance Week ➡️
        </button>
      </div>

      <!-- Key Metrics Row -->
      <div class="finance-metrics">
        <div class="metric-card balance">
          <div class="metric-icon">💵</div>
          <div class="metric-content">
            <span class="metric-label">Current Balance</span>
            <span class="metric-value">${{ (budget / 1000000).toFixed(2) }}M</span>
            <span class="metric-trend" :class="weeklyBalance >= 0 ? 'up' : 'down'">
              {{ weeklyBalance >= 0 ? '↑' : '↓' }} ${{ Math.abs(weeklyBalance / 1000).toFixed(0) }}k/week
            </span>
          </div>
        </div>

        <div class="metric-card salary-cap">
          <div class="metric-icon">📊</div>
          <div class="metric-content">
            <span class="metric-label">Salary Cap Usage</span>
            <span class="metric-value">{{ salaryCap.usedPercent.toFixed(0) }}%</span>
            <div class="cap-bar">
              <div class="cap-fill" :style="{ width: salaryCap.usedPercent + '%' }" :class="{ warning: salaryCap.usedPercent > 90, danger: salaryCap.usedPercent > 100 }"></div>
            </div>
            <span class="metric-sub">${{ (salaryCap.used / 1000000).toFixed(1) }}M / ${{ (salaryCap.total / 1000000).toFixed(1) }}M</span>
          </div>
        </div>

        <div class="metric-card transfer">
          <div class="metric-icon">🔄</div>
          <div class="metric-content">
            <span class="metric-label">Transfer Budget</span>
            <span class="metric-value">${{ (transferBudget / 1000000).toFixed(1) }}M</span>
            <span class="metric-sub">Available for signings</span>
          </div>
        </div>

        <div class="metric-card projection">
          <div class="metric-icon">📈</div>
          <div class="metric-content">
            <span class="metric-label">Season Projection</span>
            <span class="metric-value" :class="seasonProjection >= 0 ? 'positive' : 'negative'">
              {{ seasonProjection >= 0 ? '+' : '' }}${{ (seasonProjection / 1000000).toFixed(1) }}M
            </span>
            <span class="metric-sub">End of season estimate</span>
          </div>
        </div>
      </div>

      <!-- Revenue & Expenses Grid -->
      <div class="finance-grid">
        <!-- Revenue Breakdown -->
        <div class="finance-panel revenue-panel">
          <h3>📥 Revenue Streams</h3>
          <div class="revenue-list">
            <div class="revenue-item">
              <div class="revenue-info">
                <span class="revenue-icon">🎟️</span>
                <div>
                  <span class="revenue-name">Match Day Revenue</span>
                  <span class="revenue-desc">Gate receipts, catering, merchandise</span>
                </div>
              </div>
              <span class="revenue-amount">${{ (finances.matchDayRevenue / 1000).toFixed(0) }}k</span>
            </div>
            <div class="revenue-item">
              <div class="revenue-info">
                <span class="revenue-icon">👥</span>
                <div>
                  <span class="revenue-name">Membership Revenue</span>
                  <span class="revenue-desc">{{ membershipCount.toLocaleString() }} members</span>
                </div>
              </div>
              <span class="revenue-amount">${{ (membershipRevenue / 1000).toFixed(0) }}k</span>
            </div>
            <div class="revenue-item">
              <div class="revenue-info">
                <span class="revenue-icon">🤝</span>
                <div>
                  <span class="revenue-name">Sponsorship</span>
                  <span class="revenue-desc">Major & minor sponsors</span>
                </div>
              </div>
              <span class="revenue-amount">${{ (sponsorshipRevenue / 1000).toFixed(0) }}k</span>
            </div>
            <div class="revenue-item">
              <div class="revenue-info">
                <span class="revenue-icon">📺</span>
                <div>
                  <span class="revenue-name">Broadcasting Rights</span>
                  <span class="revenue-desc">AFL distribution</span>
                </div>
              </div>
              <span class="revenue-amount">${{ (broadcastRevenue / 1000).toFixed(0) }}k</span>
            </div>
            <div class="revenue-item">
              <div class="revenue-info">
                <span class="revenue-icon">🏪</span>
                <div>
                  <span class="revenue-name">Commercial Revenue</span>
                  <span class="revenue-desc">Licensing, merchandise, other</span>
                </div>
              </div>
              <span class="revenue-amount">${{ (commercialRevenue / 1000).toFixed(0) }}k</span>
            </div>
            <div class="revenue-total">
              <span>Total Season Revenue</span>
              <span>${{ (totalRevenue / 1000000).toFixed(2) }}M</span>
            </div>
          </div>
        </div>

        <!-- Expenses Breakdown -->
        <div class="finance-panel expenses-panel">
          <h3>📤 Expenses</h3>
          <div class="expense-list">
            <div class="expense-item">
              <div class="expense-info">
                <span class="expense-icon">⚽</span>
                <div>
                  <span class="expense-name">Player Salaries</span>
                  <span class="expense-desc">{{ squad.length }} contracted players</span>
                </div>
              </div>
              <span class="expense-amount">-${{ (playerWagesAnnual / 1000000).toFixed(2) }}M</span>
            </div>
            <div class="expense-item">
              <div class="expense-info">
                <span class="expense-icon">👔</span>
                <div>
                  <span class="expense-name">Staff Salaries</span>
                  <span class="expense-desc">{{ staff.length }} staff members</span>
                </div>
              </div>
              <span class="expense-amount">-${{ (staffWagesAnnual / 1000).toFixed(0) }}k</span>
            </div>
            <div class="expense-item">
              <div class="expense-info">
                <span class="expense-icon">🏟️</span>
                <div>
                  <span class="expense-name">Facilities</span>
                  <span class="expense-desc">Training ground, equipment</span>
                </div>
              </div>
              <span class="expense-amount">-${{ (facilitiesCost / 1000).toFixed(0) }}k</span>
            </div>
            <div class="expense-item">
              <div class="expense-info">
                <span class="expense-icon">✈️</span>
                <div>
                  <span class="expense-name">Travel & Accommodation</span>
                  <span class="expense-desc">Away games, pre-season camps</span>
                </div>
              </div>
              <span class="expense-amount">-${{ (travelCost / 1000).toFixed(0) }}k</span>
            </div>
            <div class="expense-item">
              <div class="expense-info">
                <span class="expense-icon">📋</span>
                <div>
                  <span class="expense-name">Admin & Operations</span>
                  <span class="expense-desc">General club operations</span>
                </div>
              </div>
              <span class="expense-amount">-${{ (adminCost / 1000).toFixed(0) }}k</span>
            </div>
            <div class="expense-total">
              <span>Total Season Expenses</span>
              <span>-${{ (totalExpenses / 1000000).toFixed(2) }}M</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Wage Bill Breakdown -->
      <div class="finance-panel wage-panel">
        <h3>💼 Salary Cap Breakdown</h3>
        <div class="wage-breakdown">
          <div class="wage-category">
            <span class="wage-cat-name">Top Earners (3)</span>
            <div class="wage-bar-container">
              <div class="wage-bar" :style="{ width: topEarnerPercent + '%' }"></div>
            </div>
            <span class="wage-cat-amount">${{ (topEarnersTotal / 1000000).toFixed(1) }}M</span>
          </div>
          <div class="wage-category">
            <span class="wage-cat-name">Mid Tier (10)</span>
            <div class="wage-bar-container">
              <div class="wage-bar mid" :style="{ width: midTierPercent + '%' }"></div>
            </div>
            <span class="wage-cat-amount">${{ (midTierTotal / 1000000).toFixed(1) }}M</span>
          </div>
          <div class="wage-category">
            <span class="wage-cat-name">Rookies & Others</span>
            <div class="wage-bar-container">
              <div class="wage-bar low" :style="{ width: rookiePercent + '%' }"></div>
            </div>
            <span class="wage-cat-amount">${{ (rookiesTotal / 1000000).toFixed(1) }}M</span>
          </div>
          <div class="wage-category available">
            <span class="wage-cat-name">Cap Space Available</span>
            <div class="wage-bar-container">
              <div class="wage-bar space" :style="{ width: (100 - salaryCap.usedPercent) + '%' }"></div>
            </div>
            <span class="wage-cat-amount">${{ (salaryCap.available / 1000000).toFixed(1) }}M</span>
          </div>
        </div>

        <!-- Top Paid Players -->
        <div class="top-earners">
          <h4>Top 5 Earners</h4>
          <div class="earner-list">
            <div v-for="(player, idx) in topPaidPlayers" :key="player.id" class="earner-row">
              <span class="earner-rank">{{ idx + 1 }}</span>
              <span class="earner-name">{{ player.name }}</span>
              <span class="earner-pos">{{ player.position }}</span>
              <span class="earner-salary">${{ (player.value * 0.02 / 1000).toFixed(0) }}k/week</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Financial History / P&L -->
      <div class="finance-panel history-panel">
        <h3>📊 Season Summary</h3>
        <div class="summary-grid">
          <div class="summary-stat">
            <span class="summary-label">Games Played</span>
            <span class="summary-value">{{ standings.find(t => t.team === teamName)?.played || 0 }}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">Win Rate</span>
            <span class="summary-value">{{ winRate }}%</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">Average Attendance</span>
            <span class="summary-value">{{ avgAttendance.toLocaleString() }}</span>
          </div>
          <div class="summary-stat">
            <span class="summary-label">Revenue per Game</span>
            <span class="summary-value">${{ (revenuePerGame / 1000).toFixed(0) }}k</span>
          </div>
        </div>

        <div class="profit-summary">
          <div class="profit-row">
            <span>Total Revenue (YTD)</span>
            <span class="positive">${{ (finances.totalIncome / 1000000).toFixed(2) }}M</span>
          </div>
          <div class="profit-row">
            <span>Total Expenses (YTD)</span>
            <span class="negative">-${{ (finances.totalExpenses / 1000000).toFixed(2) }}M</span>
          </div>
          <div class="profit-row total">
            <span>Net Profit/Loss</span>
            <span :class="(finances.totalIncome - finances.totalExpenses) >= 0 ? 'positive' : 'negative'">
              {{ (finances.totalIncome - finances.totalExpenses) >= 0 ? '+' : '' }}${{ ((finances.totalIncome - finances.totalExpenses) / 1000000).toFixed(2) }}M
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Chat Tab -->
    <div v-if="activeTab === 'chat'" class="tab-content">
      <div class="chat-container">
        <!-- Contact List -->
        <div class="chat-sidebar">
          <h3>Players</h3>
          <div class="contact-list">
            <div
              v-for="player in squad"
              :key="`player-${player.id}`"
              class="contact-item"
              :class="{ active: chatPerson?.type === 'player' && chatPerson?.id === player.id }"
              @click="selectChatPerson(player, 'player')">
              <div class="contact-info">
                <span class="contact-name">{{ player.name }}</span>
                <span class="contact-role">{{ player.position }}</span>
              </div>
              <span class="contact-status" :class="{ injured: player.injured }">
                {{ player.injured ? '🚑' : '✓' }}
              </span>
            </div>
          </div>

          <h3 style="margin-top: 1.5rem;">Staff</h3>
          <div class="contact-list">
            <div
              v-for="member in staff"
              :key="`staff-${member.id}`"
              class="contact-item"
              :class="{ active: chatPerson?.type === 'staff' && chatPerson?.id === member.id }"
              @click="selectChatPerson(member, 'staff')">
              <div class="contact-info">
                <span class="contact-name">{{ member.name }}</span>
                <span class="contact-role">{{ member.role }}</span>
              </div>
              <span class="contact-status">👤</span>
            </div>
          </div>
        </div>

        <!-- Chat Window -->
        <div class="chat-window">
          <div v-if="!chatPerson" class="chat-empty">
            <h2>💬 Team Chat</h2>
            <p>Select a player or staff member to start chatting</p>
          </div>

          <div v-else class="chat-active">
            <div class="chat-header">
              <div>
                <h3>{{ chatPerson.name }}</h3>
                <span class="chat-subtitle">
                  {{ chatPerson.type === 'player' ? chatPerson.position : chatPerson.role }}
                </span>
              </div>
            </div>

            <div class="chat-messages">
              <div
                v-for="(msg, index) in chatHistory[`${chatPerson.type}-${chatPerson.id}`] || []"
                :key="index"
                class="message"
                :class="msg.from">
                <div class="message-bubble">
                  <p>{{ msg.message }}</p>
                  <span class="message-time">{{ msg.timestamp }}</span>
                </div>
              </div>
            </div>

            <div class="chat-input-container">
              <input
                v-model="chatInput"
                @keyup.enter="sendChatMessage"
                type="text"
                placeholder="Type a message..."
                class="chat-input"
              />
              <button @click="sendChatMessage" class="send-btn">Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Calendar Tab -->
    <div v-if="activeTab === 'calendar'" class="tab-content calendar-tab">
      <!-- Compact Header -->
      <div class="calendar-compact-header">
        <div class="header-left">
          <h2>Season {{ calendar.season }} Calendar</h2>
          <div class="current-info">
            <span class="info-pill">Day {{ calendar.currentDay }}</span>
            <span class="info-pill">Week {{ Math.ceil(calendar.currentDay / 7) }}</span>
            <span class="info-pill highlight">Round {{ calendar.currentRound }}/{{ calendar.totalRounds }}</span>
            <div class="mini-progress">
              <div class="mini-progress-fill" :style="{ width: seasonProgress + '%' }"></div>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button @click="generateFixtures" v-if="!fixturesGenerated" class="btn-primary">
            Generate Season
          </button>
          <button @click="jumpToNextMatch" v-if="nextMatch" class="btn-accent" title="Jump to next match">
            ⚡ To Next Match
          </button>
          <button @click="simulateDay" class="btn-secondary">+ Day</button>
          <button @click="simulateWeek" class="btn-secondary">+ Week</button>
        </div>
      </div>

      <!-- View Controls -->
      <div class="calendar-controls-bar">
        <div class="view-switcher">
          <button
            @click="calendarViewMode = 'compact'"
            :class="{ active: calendarViewMode === 'compact' }"
            class="view-btn">
            📋 Compact
          </button>
          <button
            @click="calendarViewMode = 'detailed'"
            :class="{ active: calendarViewMode === 'detailed' }"
            class="view-btn">
            📄 Detailed
          </button>
          <button
            @click="calendarViewMode = 'grid'"
            :class="{ active: calendarViewMode === 'grid' }"
            class="view-btn">
            📅 Grid
          </button>
        </div>

        <div class="filter-controls">
          <select v-model="filterView" class="filter-select">
            <option value="all">All Fixtures</option>
            <option value="yourTeam">Your Matches Only</option>
            <option value="home">Home Only</option>
            <option value="away">Away Only</option>
          </select>

          <label class="toggle-label">
            <input type="checkbox" v-model="showPlayedMatches" />
            <span>Show Played</span>
          </label>
        </div>
      </div>

      <!-- Next Match Quick View -->
      <div v-if="nextMatch && fixturesGenerated" class="next-match-compact">
        <div class="next-icon">⚡</div>
        <div class="next-content">
          <span class="next-label">Next Match</span>
          <span class="next-teams">
            <strong :class="{ 'is-your-team': nextMatch.homeTeam === teamName }">{{ nextMatch.homeTeam }}</strong>
            vs
            <strong :class="{ 'is-your-team': nextMatch.awayTeam === teamName }">{{ nextMatch.awayTeam }}</strong>
          </span>
        </div>
        <div class="next-timing">
          <span class="timing-text">{{ getRelativeTime(nextMatch.day) }}</span>
          <span class="timing-detail">Round {{ nextMatch.round }}</span>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="!fixturesGenerated" class="calendar-empty">
        <div class="empty-large">
          <div class="empty-icon-xl">📅</div>
          <h3>Season Not Started</h3>
          <p>Generate fixtures to begin the season and view your match schedule</p>
        </div>
      </div>

      <!-- Stats Sidebar -->
      <div v-if="fixturesGenerated" class="calendar-stats-bar">
        <div class="stats-container">
          <div class="stat-box">
            <div class="stat-icon">🏆</div>
            <div class="stat-content">
              <div class="stat-value">{{ calendarStats.wins }}</div>
              <div class="stat-label">Wins</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">🤝</div>
            <div class="stat-content">
              <div class="stat-value">{{ calendarStats.draws }}</div>
              <div class="stat-label">Draws</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">❌</div>
            <div class="stat-content">
              <div class="stat-value">{{ calendarStats.losses }}</div>
              <div class="stat-label">Losses</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">⚽</div>
            <div class="stat-content">
              <div class="stat-value">{{ calendarStats.goalsFor }}</div>
              <div class="stat-label">Scored</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">🥅</div>
            <div class="stat-content">
              <div class="stat-value">{{ calendarStats.goalsAgainst }}</div>
              <div class="stat-label">Conceded</div>
            </div>
          </div>
          <div class="stat-box">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
              <div class="stat-value" :class="{ 'positive': calendarStats.goalDiff > 0, 'negative': calendarStats.goalDiff < 0 }">
                {{ calendarStats.goalDiff > 0 ? '+' : '' }}{{ calendarStats.goalDiff }}
              </div>
              <div class="stat-label">Goal Diff</div>
            </div>
          </div>
          <div class="stat-box form-box">
            <div class="stat-icon">📈</div>
            <div class="stat-content">
              <div class="form-indicators">
                <span
                  v-for="(result, index) in teamForm"
                  :key="index"
                  :class="['form-result', result.toLowerCase()]">
                  {{ result }}
                </span>
                <span v-if="teamForm.length === 0" class="no-form">-</span>
              </div>
              <div class="stat-label">Form</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Calendar -->
      <div v-else class="calendar-body">

        <!-- COMPACT VIEW (Default - List by Round) -->
        <div v-if="calendarViewMode === 'compact'" class="view-compact">
          <!-- Round Navigator -->
          <div class="round-nav">
            <button
              v-for="r in calendar.totalRounds"
              :key="r"
              @click="jumpToRound(r)"
              :class="['round-btn', {
                'current': r === calendar.currentRound,
                'past': r < calendar.currentRound,
                'future': r > calendar.currentRound
              }]">
              {{ r }}
            </button>
          </div>

          <!-- Fixtures by Round -->
          <div class="rounds-list">
            <div v-for="round in Object.keys(fixturesByRound).sort((a,b) => Number(a) - Number(b))" :key="round" class="round-block">
              <div class="round-title">
                <span class="round-num">Round {{ round }}</span>
                <span class="round-progress">{{ fixturesByRound[round].filter(f => f.played).length }}/{{ fixturesByRound[round].length }}</span>
              </div>

              <div class="fixtures-compact">
                <div
                  v-for="fixture in fixturesByRound[round]"
                  :key="fixture.id"
                  v-show="showPlayedMatches || !fixture.played"
                  :class="['fixture-row', {
                    'next': nextMatch && fixture.id === nextMatch.id,
                    'played': fixture.played,
                    'your-match': fixture.homeTeam === teamName || fixture.awayTeam === teamName,
                    'won': fixture.played && ((fixture.homeTeam === teamName && fixture.homeScore > fixture.awayScore) || (fixture.awayTeam === teamName && fixture.awayScore > fixture.homeScore)),
                    'lost': fixture.played && ((fixture.homeTeam === teamName && fixture.homeScore < fixture.awayScore) || (fixture.awayTeam === teamName && fixture.awayScore < fixture.homeScore))
                  }]">

                  <div class="fix-day">D{{ fixture.day }}</div>

                  <div class="fix-match">
                    <span :class="['team', { 'you': fixture.homeTeam === teamName }]">{{ fixture.homeTeam }}</span>
                    <span class="vs">{{ fixture.played ? `${fixture.homeScore}-${fixture.awayScore}` : 'vs' }}</span>
                    <span :class="['team', { 'you': fixture.awayTeam === teamName }]">{{ fixture.awayTeam }}</span>
                  </div>

                  <div class="fix-status">
                    {{ fixture.played ? 'FT' : getRelativeTime(fixture.day) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- DETAILED VIEW (Card Style) -->
        <div v-if="calendarViewMode === 'detailed'" class="view-detailed">
          <div class="fixtures-detailed-list">
            <div
              v-for="fixture in filteredFixtures"
              :key="fixture.id"
              v-show="showPlayedMatches || !fixture.played"
              :class="['fixture-detail-card', {
                'next': nextMatch && fixture.id === nextMatch.id,
                'played': fixture.played,
                'won': fixture.played && ((fixture.homeTeam === teamName && fixture.homeScore > fixture.awayScore) || (fixture.awayTeam === teamName && fixture.awayScore > fixture.homeScore)),
                'lost': fixture.played && ((fixture.homeTeam === teamName && fixture.homeScore < fixture.awayScore) || (fixture.awayTeam === teamName && fixture.awayScore < fixture.homeScore))
              }]">

              <div class="detail-header">
                <div class="detail-badges">
                  <span class="badge">R{{ fixture.round }}</span>
                  <span class="badge">D{{ fixture.day }}</span>
                  <span class="badge">W{{ getWeekNumber(fixture.day) }}</span>
                </div>
                <div class="detail-status">
                  {{ fixture.played ? 'FINAL' : getRelativeTime(fixture.day).toUpperCase() }}
                </div>
              </div>

              <div class="detail-matchup">
                <div class="detail-team home">
                  <div :class="['team-name', { 'your-team': fixture.homeTeam === teamName }]">
                    {{ fixture.homeTeam }}
                  </div>
                  <div class="team-venue">HOME</div>
                  <div v-if="fixture.played" class="team-score">{{ fixture.homeScore }}</div>
                </div>

                <div class="detail-vs">
                  {{ fixture.played ? '—' : 'VS' }}
                </div>

                <div class="detail-team away">
                  <div :class="['team-name', { 'your-team': fixture.awayTeam === teamName }]">
                    {{ fixture.awayTeam }}
                  </div>
                  <div class="team-venue">AWAY</div>
                  <div v-if="fixture.played" class="team-score">{{ fixture.awayScore }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- GRID VIEW (Condensed Grid) -->
        <div v-if="calendarViewMode === 'grid'" class="view-grid">
          <div class="grid-rounds">
            <div v-for="round in Object.keys(fixturesByRound).sort((a,b) => Number(a) - Number(b))" :key="round" class="grid-round">
              <div class="grid-round-header">
                <h4>Round {{ round }}</h4>
              </div>

              <div class="grid-fixtures">
                <div
                  v-for="fixture in fixturesByRound[round]"
                  :key="fixture.id"
                  v-show="showPlayedMatches || !fixture.played"
                  :class="['grid-fix', {
                    'played': fixture.played,
                    'yours': fixture.homeTeam === teamName || fixture.awayTeam === teamName,
                    'next': nextMatch && fixture.id === nextMatch.id
                  }]">

                  <div class="grid-teams">
                    <span :class="{ 'you': fixture.homeTeam === teamName }">{{ fixture.homeTeam }}</span>
                    <span class="grid-v">v</span>
                    <span :class="{ 'you': fixture.awayTeam === teamName }">{{ fixture.awayTeam }}</span>
                  </div>

                  <div class="grid-info">
                    {{ fixture.played ? `${fixture.homeScore}-${fixture.awayScore}` : `D${fixture.day}` }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Tactics Tab -->
    <div v-if="activeTab === 'tactics'" class="tab-content tactics-tab">
      <!-- Tactics Header -->
      <div class="tactics-header-bar">
        <div class="tactics-title">
          <h2>⚽ Team Tactics</h2>
          <p>Configure your team's formation, playing style, and tactical approach</p>
        </div>
        <div class="quick-presets">
          <button @click="tactics.formation = 'Attacking'; tactics.playingStyle = 'Direct'; tactics.tempo = 'Fast'; tactics.pressing = 'High'" class="preset-btn attacking">
            🔴 All-Out Attack
          </button>
          <button @click="tactics.formation = 'Balanced'; tactics.playingStyle = 'Possession'; tactics.tempo = 'Medium'; tactics.pressing = 'Medium'" class="preset-btn balanced">
            🟡 Balanced
          </button>
          <button @click="tactics.formation = 'Defensive'; tactics.playingStyle = 'Counter-Attack'; tactics.tempo = 'Slow'; tactics.pressing = 'Low'" class="preset-btn defensive">
            🔵 Park the Bus
          </button>
        </div>
      </div>

      <div class="tactics-main-content">
        <!-- Visual Formation Display -->
        <div class="formation-visual">
          <div class="pitch">
            <div class="pitch-lines">
              <div class="center-circle"></div>
              <div class="center-line"></div>
              <div class="penalty-box top"></div>
              <div class="penalty-box bottom"></div>
            </div>

            <!-- Formation Indicator -->
            <div class="formation-badge">
              <span class="badge-icon">⚔️</span>
              <span class="badge-text">{{ tactics.formation }} Formation</span>
            </div>

            <!-- Player Positions (simplified visualization) -->
            <div class="positions-overlay">
              <!-- Attack positions -->
              <div class="position attack" style="top: 15%; left: 50%;">
                <div class="player-dot"></div>
                <span class="position-label">FWD</span>
              </div>

              <!-- Midfield -->
              <div class="position mid" style="top: 40%; left: 30%;">
                <div class="player-dot"></div>
              </div>
              <div class="position mid" style="top: 40%; left: 50%;">
                <div class="player-dot"></div>
              </div>
              <div class="position mid" style="top: 40%; left: 70%;">
                <div class="player-dot"></div>
              </div>

              <!-- Defense -->
              <div class="position def" style="top: 70%; left: 25%;">
                <div class="player-dot"></div>
              </div>
              <div class="position def" style="top: 70%; left: 50%;">
                <div class="player-dot"></div>
              </div>
              <div class="position def" style="top: 70%; left: 75%;">
                <div class="player-dot"></div>
              </div>

              <!-- Goalkeeper -->
              <div class="position gk" style="top: 90%; left: 50%;">
                <div class="player-dot"></div>
                <span class="position-label">GK</span>
              </div>
            </div>

            <!-- Tactical Instructions Overlay -->
            <div class="tactical-overlay">
              <div v-if="tactics.pressing === 'High'" class="press-indicator high">High Pressing</div>
              <div v-if="tactics.tempo === 'Fast'" class="tempo-arrows">⚡ Quick Tempo</div>
            </div>
          </div>

          <div class="formation-info">
            <h3>Formation Impact</h3>
            <div class="impact-meters">
              <div class="meter">
                <label>Attack</label>
                <div class="meter-bar">
                  <div class="meter-fill attack" :style="{ width: (tactics.formation === 'Attacking' ? 90 : tactics.formation === 'Balanced' ? 60 : 40) + '%' }"></div>
                </div>
              </div>
              <div class="meter">
                <label>Defense</label>
                <div class="meter-bar">
                  <div class="meter-fill defense" :style="{ width: (tactics.formation === 'Defensive' ? 90 : tactics.formation === 'Balanced' ? 60 : 40) + '%' }"></div>
                </div>
              </div>
              <div class="meter">
                <label>Possession</label>
                <div class="meter-bar">
                  <div class="meter-fill possession" :style="{ width: (tactics.playingStyle === 'Possession' ? 85 : tactics.playingStyle === 'Direct' ? 40 : 65) + '%' }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tactical Controls -->
        <div class="tactics-controls-modern">
          <div class="control-group">
            <div class="control-header">
              <span class="control-icon">🎯</span>
              <h3>Formation</h3>
            </div>
            <div class="button-group">
              <button
                @click="tactics.formation = 'Attacking'"
                :class="['tactic-btn', { active: tactics.formation === 'Attacking' }]">
                <span class="btn-label">Attacking</span>
                <span class="btn-desc">More forwards</span>
              </button>
              <button
                @click="tactics.formation = 'Balanced'"
                :class="['tactic-btn', { active: tactics.formation === 'Balanced' }]">
                <span class="btn-label">Balanced</span>
                <span class="btn-desc">Equal focus</span>
              </button>
              <button
                @click="tactics.formation = 'Defensive'"
                :class="['tactic-btn', { active: tactics.formation === 'Defensive' }]">
                <span class="btn-label">Defensive</span>
                <span class="btn-desc">Solid back line</span>
              </button>
            </div>
          </div>

          <div class="control-group">
            <div class="control-header">
              <span class="control-icon">⚡</span>
              <h3>Playing Style</h3>
            </div>
            <div class="button-group">
              <button
                @click="tactics.playingStyle = 'Possession'"
                :class="['tactic-btn', { active: tactics.playingStyle === 'Possession' }]">
                <span class="btn-label">Possession</span>
                <span class="btn-desc">Control ball</span>
              </button>
              <button
                @click="tactics.playingStyle = 'Counter-Attack'"
                :class="['tactic-btn', { active: tactics.playingStyle === 'Counter-Attack' }]">
                <span class="btn-label">Counter</span>
                <span class="btn-desc">Fast breaks</span>
              </button>
              <button
                @click="tactics.playingStyle = 'Direct'"
                :class="['tactic-btn', { active: tactics.playingStyle === 'Direct' }]">
                <span class="btn-label">Direct</span>
                <span class="btn-desc">Vertical play</span>
              </button>
            </div>
          </div>

          <div class="control-group">
            <div class="control-header">
              <span class="control-icon">⏱️</span>
              <h3>Tempo</h3>
            </div>
            <div class="button-group">
              <button
                @click="tactics.tempo = 'Slow'"
                :class="['tactic-btn', { active: tactics.tempo === 'Slow' }]">
                <span class="btn-label">Slow</span>
                <span class="btn-desc">Controlled</span>
              </button>
              <button
                @click="tactics.tempo = 'Medium'"
                :class="['tactic-btn', { active: tactics.tempo === 'Medium' }]">
                <span class="btn-label">Medium</span>
                <span class="btn-desc">Balanced</span>
              </button>
              <button
                @click="tactics.tempo = 'Fast'"
                :class="['tactic-btn', { active: tactics.tempo === 'Fast' }]">
                <span class="btn-label">Fast</span>
                <span class="btn-desc">High intensity</span>
              </button>
            </div>
          </div>

          <div class="control-group">
            <div class="control-header">
              <span class="control-icon">🔥</span>
              <h3>Pressing</h3>
            </div>
            <div class="button-group">
              <button
                @click="tactics.pressing = 'Low'"
                :class="['tactic-btn', { active: tactics.pressing === 'Low' }]">
                <span class="btn-label">Low</span>
                <span class="btn-desc">Sit deep</span>
              </button>
              <button
                @click="tactics.pressing = 'Medium'"
                :class="['tactic-btn', { active: tactics.pressing === 'Medium' }]">
                <span class="btn-label">Medium</span>
                <span class="btn-desc">Mid-block</span>
              </button>
              <button
                @click="tactics.pressing = 'High'"
                :class="['tactic-btn', { active: tactics.pressing === 'High' }]">
                <span class="btn-label">High</span>
                <span class="btn-desc">Aggressive</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tactics Summary (kept from original) -->
      <div class="tactics-summary">
          <h3>Current Tactical Setup</h3>
          <div class="tactic-chips">
            <span class="chip">{{ tactics.formation }}</span>
            <span class="chip">{{ tactics.playingStyle }}</span>
            <span class="chip">{{ tactics.tempo }} Tempo</span>
            <span class="chip">{{ tactics.pressing }} Pressing</span>
          </div>

          <!-- Tactical Impact Display -->
          <div class="tactical-impact">
            <h4>📊 Tactical Impact on Match Performance</h4>
            <div class="impact-grid">
              <div class="impact-stat">
                <span class="impact-label">Attack Modifier:</span>
                <span class="impact-value" :class="{
                  positive: getTacticalModifier(true) > 1,
                  negative: getTacticalModifier(true) < 1
                }">
                  {{ (getTacticalModifier(true) > 1 ? '+' : '') }}{{ ((getTacticalModifier(true) - 1) * 100).toFixed(0) }}%
                </span>
              </div>
              <div class="impact-stat">
                <span class="impact-label">Defense Modifier:</span>
                <span class="impact-value" :class="{
                  positive: getTacticalModifier(false) > 1,
                  negative: getTacticalModifier(false) < 1
                }">
                  {{ (getTacticalModifier(false) > 1 ? '+' : '') }}{{ ((getTacticalModifier(false) - 1) * 100).toFixed(0) }}%
                </span>
              </div>
            </div>
            <div class="impact-breakdown">
              <p><strong>Formation Effects:</strong></p>
              <ul>
                <li v-if="tactics.formation === 'Attacking'">+15% Attack, -10% Defense</li>
                <li v-if="tactics.formation === 'Defensive'">+15% Defense, -10% Attack</li>
                <li v-if="tactics.formation === 'Balanced'">No modifiers (balanced approach)</li>
              </ul>
              <p><strong>Style Effects:</strong></p>
              <ul>
                <li v-if="tactics.playingStyle === 'Direct'">+10% Attack</li>
                <li v-if="tactics.playingStyle === 'Counter-Attack'">+5% Attack</li>
                <li v-if="tactics.playingStyle === 'Possession'">No attack bonus (control-focused)</li>
              </ul>
              <p><strong>Other Effects:</strong></p>
              <ul>
                <li v-if="tactics.tempo === 'Fast'">+5% overall speed</li>
                <li v-if="tactics.tempo === 'Slow'">-5% overall speed</li>
                <li v-if="tactics.pressing === 'High'">+10% Defense, more cards</li>
                <li v-if="tactics.pressing === 'Low'">-5% Defense, fewer cards</li>
              </ul>
            </div>
          </div>

          <p class="tactics-note">
            These tactics will influence match outcomes based on player attributes and opposition strengths.
          </p>
        </div>
    </div>

    <!-- Board Tab -->
    <div v-if="activeTab === 'board'" class="tab-content">
      <div class="board-panel">
        <h2>📋 Board of Directors</h2>
        <p class="board-subtitle">Your relationship with the board and job security</p>

        <div class="board-overview">
          <div class="board-card job-security">
            <h3>Job Security</h3>
            <div class="security-meter">
              <div class="security-bar" :style="{ width: boardExpectations.jobSecurity + '%' }"></div>
            </div>
            <p class="security-value">{{ boardExpectations.jobSecurity }}/100</p>
            <p class="security-status" :class="{
              critical: boardExpectations.jobSecurity < 30,
              warning: boardExpectations.jobSecurity >= 30 && boardExpectations.jobSecurity < 60,
              safe: boardExpectations.jobSecurity >= 60
            }">
              <span v-if="boardExpectations.jobSecurity < 30">🔴 Critical - Job at risk!</span>
              <span v-else-if="boardExpectations.jobSecurity < 60">🟡 Moderate - Must improve</span>
              <span v-else>🟢 Secure - Board confident</span>
            </p>
          </div>

          <div class="board-card expectations">
            <h3>Season Expectations</h3>
            <div class="expectation-item">
              <span class="exp-label">Target Position:</span>
              <span class="exp-value">Top {{ boardExpectations.targetPosition }} (Finals)</span>
            </div>
            <div class="expectation-item">
              <span class="exp-label">Minimum Position:</span>
              <span class="exp-value">Above {{ boardExpectations.minimumPosition }}</span>
            </div>
            <div class="expectation-item">
              <span class="exp-label">Board Confidence:</span>
              <span class="exp-value" :class="{
                happy: boardExpectations.boardConfidence === 'Happy',
                stable: boardExpectations.boardConfidence === 'Stable',
                concerned: boardExpectations.boardConfidence === 'Concerned'
              }">
                {{ boardExpectations.boardConfidence }}
              </span>
            </div>
            <div class="expectation-item">
              <span class="exp-label">Pressure Level:</span>
              <span class="exp-value" :class="{
                low: boardExpectations.pressureLevel === 'Low',
                medium: boardExpectations.pressureLevel === 'Medium',
                high: boardExpectations.pressureLevel === 'High'
              }">
                {{ boardExpectations.pressureLevel }}
              </span>
            </div>
          </div>

          <div class="board-card current-position">
            <h3>Current League Position</h3>
            <p class="position-number">
              {{ sortedStandings.findIndex(t => t.team === teamName) + 1 }}
              <span class="position-suffix">{{ getOrdinalSuffix(sortedStandings.findIndex(t => t.team === teamName) + 1) }}</span>
            </p>
            <p class="position-detail">
              out of {{ sortedStandings.length }} teams
            </p>
            <p v-if="sortedStandings.findIndex(t => t.team === teamName) + 1 <= boardExpectations.targetPosition" class="position-status success">
              ✓ Meeting expectations
            </p>
            <p v-else-if="sortedStandings.findIndex(t => t.team === teamName) + 1 > boardExpectations.minimumPosition" class="position-status danger">
              ⚠ Below minimum requirement!
            </p>
            <p v-else class="position-status warning">
              Must improve to meet target
            </p>
          </div>
        </div>

        <div class="board-advice">
          <h3>💡 Board Advice</h3>
          <p v-if="boardExpectations.jobSecurity < 40">
            The board is seriously concerned about recent performances. Immediate improvement is required to secure your position.
          </p>
          <p v-else-if="boardExpectations.jobSecurity < 70">
            The board expects consistent results. Focus on climbing the ladder to relieve pressure.
          </p>
          <p v-else>
            The board is pleased with your progress. Maintain this level of performance to ensure continued support.
          </p>
        </div>
      </div>
    </div>
        </main>
      </div>
    </div><!-- end ingame-screen -->
  </div>
</template>

<style scoped>
/* ===== ROOT & VARIABLES ===== */
.football-manager {
  max-width: 100%;
  margin: 0 auto;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: #0a0a0a;
  min-height: 100vh;
}

/* ===== GAME SCREENS ===== */
.game-screen {
  min-height: 100vh;
}

/* ===== MENU SCREEN ===== */
.menu-screen {
  background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.menu-container {
  text-align: center;
  padding: 3rem;
}

.menu-logo {
  margin-bottom: 3rem;
}

.logo-afl {
  display: inline-block;
  background: linear-gradient(135deg, #f39c12, #e74c3c);
  color: white;
  font-size: 1.5rem;
  font-weight: 900;
  padding: 0.5rem 1.5rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  letter-spacing: 2px;
}

.menu-logo h1 {
  font-size: 5rem;
  font-weight: 900;
  color: white;
  margin: 0;
  letter-spacing: -3px;
  text-shadow: 0 4px 30px rgba(0,0,0,0.3);
}

.menu-tagline {
  color: rgba(255,255,255,0.6);
  font-size: 1.25rem;
  margin-top: 0.5rem;
}

.menu-buttons {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 300px;
  margin: 0 auto;
}

.menu-btn {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 2rem;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  border-radius: 12px;
  cursor: pointer;
  font-size: 1.1rem;
  font-weight: 500;
  transition: all 0.2s;
}

.menu-btn:hover:not(:disabled) {
  background: rgba(255,255,255,0.2);
  transform: translateY(-2px);
}

.menu-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.menu-btn.primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
}

.menu-btn.primary:hover {
  box-shadow: 0 8px 30px rgba(102,126,234,0.4);
}

.btn-icon {
  font-size: 1.5rem;
}

.menu-footer {
  margin-top: 3rem;
  color: rgba(255,255,255,0.4);
}

/* ===== CREATE MANAGER SCREEN ===== */
.create-screen {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.create-container {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 20px;
  padding: 3rem;
  max-width: 600px;
  width: 100%;
}

.create-container h1 {
  color: white;
  font-size: 2.5rem;
  margin: 0 0 0.5rem;
}

.create-subtitle {
  color: rgba(255,255,255,0.5);
  margin-bottom: 2rem;
}

.create-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  color: rgba(255,255,255,0.8);
  font-size: 0.9rem;
  font-weight: 500;
}

.form-input {
  padding: 0.875rem 1rem;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 10px;
  color: white;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
  background: rgba(255,255,255,0.12);
}

.form-input option {
  background: #1a1a2e;
  color: white;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-slider {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: rgba(255,255,255,0.1);
  appearance: none;
  cursor: pointer;
}

.form-slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  background: #667eea;
  border-radius: 50%;
  cursor: pointer;
}

.badge-labels {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
}

.badge-labels span {
  color: rgba(255,255,255,0.3);
  font-size: 0.8rem;
  transition: color 0.2s;
}

.badge-labels span.active {
  color: #667eea;
}

.form-hint {
  color: rgba(255,255,255,0.4);
  font-size: 0.8rem;
  margin-top: 0.5rem;
}

.style-options {
  display: flex;
  gap: 0.75rem;
}

.style-btn {
  flex: 1;
  padding: 0.875rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.15);
  color: rgba(255,255,255,0.7);
  border-radius: 10px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.style-btn:hover {
  background: rgba(255,255,255,0.1);
}

.style-btn.active {
  background: rgba(102,126,234,0.3);
  border-color: #667eea;
  color: white;
}

.starting-stats {
  background: rgba(0,0,0,0.3);
  border-radius: 12px;
  padding: 1.5rem;
  margin-top: 1rem;
}

.starting-stats h3 {
  color: rgba(255,255,255,0.6);
  font-size: 0.9rem;
  margin: 0 0 1rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-preview {
  display: flex;
  gap: 2rem;
}

.stat-preview .stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-preview .stat-label {
  color: rgba(255,255,255,0.5);
  font-size: 0.8rem;
}

.stat-preview .stat-value {
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

.create-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-secondary {
  flex: 1;
  padding: 1rem;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: rgba(255,255,255,0.15);
}

.btn-primary {
  flex: 2;
  padding: 1rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  color: white;
  border-radius: 10px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary:hover {
  box-shadow: 0 8px 25px rgba(102,126,234,0.4);
  transform: translateY(-2px);
}

/* ===== JOB HUNT SCREEN ===== */
.jobhunt-screen {
  background: linear-gradient(180deg, #0f2027 0%, #1a1a2e 100%);
  padding: 2rem;
}

.jobhunt-container {
  max-width: 1200px;
  margin: 0 auto;
}

.jobhunt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.jobhunt-header h1 {
  color: white;
  font-size: 2rem;
  margin: 0;
}

.manager-card {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 1rem 1.5rem;
}

.manager-card h2 {
  color: white;
  margin: 0 0 0.5rem;
  font-size: 1.25rem;
}

.manager-stats {
  display: flex;
  gap: 1rem;
  color: rgba(255,255,255,0.6);
  font-size: 0.875rem;
}

.job-listings h3 {
  color: rgba(255,255,255,0.7);
  font-size: 1rem;
  margin-bottom: 1.5rem;
}

.jobs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.job-card {
  background: rgba(255,255,255,0.03);
  border: 2px solid;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.2s;
}

.job-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.3);
}

.job-header {
  padding: 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.job-header h3 {
  color: white;
  margin: 0;
  font-size: 1.1rem;
}

.job-abbrev {
  background: rgba(255,255,255,0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  color: white;
  font-weight: 700;
  font-size: 0.8rem;
}

.job-body {
  padding: 1.25rem;
  background: rgba(0,0,0,0.3);
}

.job-info {
  margin-bottom: 1.25rem;
}

.job-info p {
  color: rgba(255,255,255,0.7);
  margin: 0.5rem 0;
  font-size: 0.9rem;
}

.job-info strong {
  color: rgba(255,255,255,0.5);
}

.apply-btn {
  width: 100%;
  padding: 0.875rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.apply-btn:hover {
  opacity: 0.9;
  transform: scale(1.02);
}

/* Loading card */
.loading-card {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 3rem;
  text-align: center;
  max-width: 400px;
  margin: 4rem auto;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255,255,255,0.1);
  border-top-color: #667eea;
  border-radius: 50%;
  margin: 0 auto 1.5rem;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-card h3 {
  color: white;
  margin: 0 0 0.5rem;
}

.loading-card p {
  color: rgba(255,255,255,0.6);
  margin: 0;
}

/* Interview */
.interview-card {
  max-width: 700px;
  margin: 2rem auto;
  background: rgba(255,255,255,0.03);
  border-radius: 16px;
  overflow: hidden;
}

.interview-header {
  padding: 1.5rem 2rem;
  color: white;
}

.interview-header h2 {
  margin: 0 0 0.25rem;
}

.interview-header p {
  margin: 0;
  opacity: 0.8;
}

.interview-body {
  padding: 2rem;
  background: rgba(0,0,0,0.3);
}

.interview-body h3 {
  color: white;
  font-size: 1.25rem;
  margin: 0 0 1.5rem;
  line-height: 1.5;
}

.answer-options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.answer-btn {
  padding: 1rem 1.25rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.15);
  color: rgba(255,255,255,0.9);
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.answer-btn:hover {
  background: rgba(102,126,234,0.2);
  border-color: #667eea;
}

/* Offer card */
.offer-card {
  max-width: 500px;
  margin: 4rem auto;
  background: rgba(255,255,255,0.03);
  border-radius: 16px;
  overflow: hidden;
}

.offer-header {
  padding: 1.5rem 2rem;
  text-align: center;
}

.offer-header h2 {
  color: white;
  margin: 0;
  font-size: 1.75rem;
}

.offer-body {
  padding: 2rem;
  background: rgba(0,0,0,0.3);
  text-align: center;
}

.offer-body h3 {
  color: white;
  font-size: 1.5rem;
  margin: 0 0 0.5rem;
}

.offer-congrats {
  color: rgba(255,255,255,0.7);
  margin-bottom: 2rem;
}

.offer-details {
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.offer-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.offer-item:last-child {
  border-bottom: none;
}

.offer-label {
  color: rgba(255,255,255,0.6);
}

.offer-value {
  color: white;
  font-weight: 600;
}

.offer-actions {
  display: flex;
  gap: 1rem;
}

.offer-actions .btn-secondary,
.offer-actions .btn-primary {
  flex: 1;
}

/* Rejected */
.rejected-card {
  max-width: 400px;
  margin: 4rem auto;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 3rem;
  text-align: center;
}

.rejected-card h2 {
  color: #e74c3c;
  margin: 0 0 1rem;
}

.rejected-card p {
  color: rgba(255,255,255,0.6);
  margin-bottom: 2rem;
}

.no-jobs {
  text-align: center;
  padding: 3rem;
  color: rgba(255,255,255,0.5);
}

/* ===== IN-GAME SCREEN ===== */
.ingame-screen {
  background: #f8f9fa;
}

.ingame-screen .manager-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.club-badge {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 900;
  font-size: 1.25rem;
}

.header-info h1 {
  margin: 0;
  font-size: 1.5rem;
}

.header-subtitle {
  margin: 0.25rem 0 0;
  opacity: 0.7;
  font-size: 0.9rem;
}

.header-stats .stat.warning {
  background: rgba(231,76,60,0.3);
  border-color: rgba(231,76,60,0.5);
}

/* ===== MODERN HEADER ===== */
.manager-header {
  background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
  color: white;
  padding: 2.5rem 3rem;
  margin: 0;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: sticky;
  top: 0;
  z-index: 100;
}

.manager-header h1 {
  margin: 0 0 1.25rem 0;
  font-size: 2.25rem;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.header-stats {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.header-stats .stat {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 0.625rem 1.25rem;
  border-radius: 8px;
  font-size: 0.9375rem;
  font-weight: 500;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.header-stats .stat:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

/* ===== MODERN TAB NAVIGATION ===== */
.tabs {
  display: flex;
  gap: 0;
  margin: 0;
  background: white;
  border-bottom: 1px solid #e9ecef;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #cbd5e0 #f1f3f5;
  position: sticky;
  top: 140px;
  z-index: 99;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.tabs::-webkit-scrollbar {
  height: 4px;
}

.tabs::-webkit-scrollbar-track {
  background: #f1f3f5;
}

.tabs::-webkit-scrollbar-thumb {
  background: #cbd5e0;
  border-radius: 2px;
}

.tabs button {
  padding: 1rem 1.5rem;
  border: none;
  background: transparent;
  color: #6c757d;
  cursor: pointer;
  font-size: 0.9375rem;
  font-weight: 500;
  border-bottom: 3px solid transparent;
  transition: all 0.2s ease;
  white-space: nowrap;
  position: relative;
}

.tabs button.active {
  color: #2c5364;
  border-bottom-color: #2c5364;
  font-weight: 600;
  background: linear-gradient(to bottom, rgba(44, 83, 100, 0.03), transparent);
}

.tabs button:hover:not(.active) {
  background: #f8f9fa;
  color: #495057;
}

/* ===== TAB CONTENT LAYOUT ===== */
.tab-content {
  padding: 2rem 3rem;
  animation: fadeIn 0.3s ease;
  background: #f8f9fa;
  min-height: calc(100vh - 250px);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== BADGE COMPONENT ===== */
.badge {
  background: #dc3545;
  color: white;
  border-radius: 10px;
  padding: 0.125rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  margin-left: 0.5rem;
  min-width: 18px;
  text-align: center;
  display: inline-block;
}

/* ===== SQUAD GRID ===== */
.squad-controls {
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.squad-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

/* ===== MODERN PLAYER CARDS ===== */
.player-card {
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 12px;
  padding: 1.25rem;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
  position: relative;
  overflow: hidden;
}

.player-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0f2027, #2c5364);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.player-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #2c5364;
}

.player-card:hover::before {
  opacity: 1;
}

.player-card.injured {
  background: #fff5f5;
  border-color: #ffc9c9;
  opacity: 0.85;
}

.player-card.injured::before {
  background: linear-gradient(90deg, #dc3545, #ff6b6b);
}

.player-card.suspended {
  background: #fffbf5;
  border-color: #ffe8cc;
  opacity: 0.85;
}

.player-card.suspended::before {
  background: linear-gradient(90deg, #fd7e14, #ffc107);
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.player-position {
  background: linear-gradient(135deg, #0f2027, #2c5364);
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 4px rgba(44, 83, 100, 0.2);
}

.player-overall {
  background: #ffd700;
  color: #1e3c72;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.9rem;
}

.player-card h3 {
  margin: 0.5rem 0;
  font-size: 1.1rem;
  color: #333;
}

.player-stats,
.player-performance {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: #666;
  margin-top: 0.5rem;
}

.player-performance {
  padding-top: 0.5rem;
  border-top: 1px solid #e0e0e0;
  font-weight: 600;
}

.injury-badge {
  background: #ff6b6b;
  color: white;
  padding: 0.5rem;
  text-align: center;
  border-radius: 4px;
  margin-top: 0.5rem;
  font-weight: 600;
  font-size: 0.85rem;
}

/* Match Simulation */
.match-setup {
  text-align: center;
  padding: 2rem;
}

.match-setup h2 {
  margin-bottom: 2rem;
  color: #333;
}

.opponent-select {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.opponent-btn {
  padding: 1.5rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
  transition: all 0.3s;
}

.opponent-btn:hover {
  background: #1e3c72;
  color: white;
  border-color: #1e3c72;
  transform: translateY(-2px);
}

.action-btn {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(30, 60, 114, 0.3);
}

.random-match {
  font-size: 1.2rem;
  padding: 1.5rem 3rem;
}

/* Scout Reports Styles */
.scout-reports-section {
  margin: 2rem 0;
  padding: 1.5rem;
  background: #f5f5f5;
  border-radius: 12px;
}

.scout-reports-section h3 {
  margin-bottom: 1.5rem;
  color: #333;
  text-align: center;
}

.scout-reports {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.scout-report-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.scout-report-card h4 {
  margin: 0 0 1rem 0;
  color: #1e3c72;
  font-size: 1.2rem;
  text-align: center;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 0.5rem;
}

.scout-rating {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding: 0.75rem;
  background: #f9f9f9;
  border-radius: 6px;
}

.rating-label {
  font-weight: 600;
  color: #666;
}

.rating-value {
  font-size: 1.5rem;
  font-weight: 700;
}

.rating-high {
  color: #4caf50;
}

.rating-medium {
  color: #ff9800;
}

.rating-low {
  color: #f44336;
}

.scout-detail {
  margin-bottom: 1rem;
}

.scout-detail strong {
  color: #333;
  display: block;
  margin-bottom: 0.5rem;
}

.scout-detail ul {
  margin: 0;
  padding-left: 1.5rem;
  list-style-type: disc;
}

.scout-detail li {
  color: #666;
  margin-bottom: 0.25rem;
  line-height: 1.4;
}

.match-simulation {
  padding: 1rem;
}

/* ===== MODERN MATCH SCOREBOARD ===== */
.scoreboard {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%);
  color: white;
  padding: 2.5rem 3rem;
  border-radius: 16px;
  margin-bottom: 2rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  position: relative;
  overflow: hidden;
}

.scoreboard::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: repeating-linear-gradient(
    45deg,
    transparent,
    transparent 10px,
    rgba(255,255,255,0.02) 10px,
    rgba(255,255,255,0.02) 20px
  );
  pointer-events: none;
}

.scoreboard .team {
  flex: 1;
  text-align: center;
  position: relative;
  z-index: 1;
}

.scoreboard .team h2 {
  margin: 0 0 1.25rem 0;
  font-size: 1.625rem;
  font-weight: 700;
  letter-spacing: -0.3px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.score-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.score-line {
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -2px;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.total-score {
  font-size: 1.625rem;
  opacity: 0.85;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.375rem 1rem;
  border-radius: 20px;
  backdrop-filter: blur(10px);
}

.match-time {
  flex: 0 0 140px;
  text-align: center;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem 1rem;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  position: relative;
  z-index: 1;
}

.quarter-label {
  font-size: 1.125rem;
  font-weight: 700;
  opacity: 0.9;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}

.minute {
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: -1px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.match-events {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
}

.match-events h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  color: #333;
}

.events-list {
  max-height: 400px;
  overflow-y: auto;
}

.event {
  display: flex;
  gap: 1rem;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  border-left: 4px solid #e0e0e0;
  background: #f9f9f9;
  border-radius: 4px;
}

.event.goal {
  border-left-color: #4caf50;
  background: #f1f8f4;
}

.event.behind {
  border-left-color: #2196f3;
  background: #f1f8ff;
}

.event.quarter {
  border-left-color: #ff9800;
  background: #fff8f1;
  font-weight: 600;
}

.event.injury {
  border-left-color: #ff6b6b;
  background: #fff5f5;
}

.event.result {
  border-left-color: #ffd700;
  background: #fffef5;
  font-weight: 600;
}

.event-minute {
  font-weight: 700;
  color: #1e3c72;
  min-width: 40px;
}

.event-message {
  flex: 1;
}

/* Standings Table */
.standings-controls {
  margin-bottom: 1.5rem;
}

/* ===== MODERN TABLES ===== */
.standings-table {
  width: 100%;
  background: white;
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #dee2e6;
}

.standings-table thead {
  background: linear-gradient(135deg, #212529, #343a40);
  color: white;
}

.standings-table th,
.standings-table td {
  padding: 1.125rem 1.25rem;
  text-align: left;
}

.standings-table th {
  font-weight: 700;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.8px;
  border-bottom: 2px solid #495057;
}

.standings-table tbody tr {
  border-bottom: 1px solid #e9ecef;
  transition: all 0.2s ease;
}

.standings-table tbody tr:last-child {
  border-bottom: none;
}

.standings-table tbody tr:hover {
  background: #f8f9fa;
  transform: scale(1.01);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.standings-table .our-team {
  background: linear-gradient(90deg, rgba(44, 83, 100, 0.08), transparent);
  font-weight: 700;
  border-left: 4px solid #2c5364;
}

.standings-table .our-team:hover {
  background: linear-gradient(90deg, rgba(44, 83, 100, 0.15), transparent);
}

.standings-table .team-name {
  font-weight: 600;
  color: #212529;
}

.standings-table .points {
  font-weight: 700;
  color: #2c5364;
  font-size: 1.125rem;
}

.standings-table .positive {
  color: #28a745;
  font-weight: 600;
}

.standings-table .negative {
  color: #dc3545;
  font-weight: 600;
}

/* Statistics */
.stats-section {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.stats-section h2 {
  color: #333;
  margin-top: 0;
  margin-bottom: 1.5rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #999;
  font-style: italic;
}

.top-scorers {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.scorer-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
  transition: all 0.3s;
}

.scorer-row:hover {
  border-color: #1e3c72;
  background: #f5f7fa;
}

.scorer-row .rank {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e3c72;
  min-width: 40px;
}

.scorer-row .scorer-name {
  flex: 1;
  font-weight: 600;
  color: #333;
}

.scorer-row .scorer-position {
  background: #1e3c72;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.scorer-row .scorer-goals {
  font-size: 1.2rem;
  font-weight: 700;
  color: #4caf50;
}

.squad-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.overview-stat {
  text-align: center;
  padding: 1.5rem;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border-radius: 8px;
}

.overview-stat h3 {
  margin: 0;
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

.overview-stat p {
  margin: 0;
  opacity: 0.9;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* Inbox Tab */
.inbox-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.inbox-header h2 {
  margin: 0;
  color: #333;
}

.unread-count {
  background: #ff6b6b;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.9rem;
}

.inbox-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.message-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s;
}

.message-card.unread {
  background: #f1f8ff;
  border-color: #2196f3;
  font-weight: 600;
}

.message-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: #666;
}

.message-from {
  font-weight: 600;
  color: #1e3c72;
}

.message-subject {
  margin: 0.5rem 0;
  color: #333;
  font-size: 1.1rem;
}

.message-preview {
  color: #666;
  line-height: 1.5;
  margin: 0.5rem 0;
  white-space: pre-line;
}

.message-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e0e0e0;
}

.message-type {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.type-news { background: #e3f2fd; color: #2196f3; }
.type-match { background: #e8f5e9; color: #4caf50; }
.type-staff { background: #fff8e1; color: #ff9800; }
.type-finance { background: #f3e5f5; color: #9c27b0; }

.delete-btn {
  padding: 0.5rem 1rem;
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.3s;
}

.delete-btn:hover {
  background: #ff5252;
  transform: translateY(-1px);
}

.badge {
  background: #ff6b6b;
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  margin-left: 0.5rem;
  font-weight: 700;
}

/* Staff Tab */
.staff-header {
  margin-bottom: 1.5rem;
}

.staff-header h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.staff-count {
  margin: 0;
  color: #666;
  font-size: 0.9rem;
}

.staff-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.staff-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
  transition: all 0.3s;
}

.staff-card:hover {
  border-color: #1e3c72;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.staff-header-info {
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e0e0e0;
}

.staff-header-info h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
  font-size: 1.2rem;
}

.staff-role {
  background: #1e3c72;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.staff-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.stat-label {
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 0.25rem;
  text-transform: uppercase;
}

.stat-value {
  font-size: 1.2rem;
  font-weight: 700;
  color: #333;
}

.stat-value.low { color: #ff6b6b; }
.stat-value.medium { color: #ff9800; }
.stat-value.high { color: #4caf50; }

.staff-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn.small {
  padding: 0.625rem 1rem;
  font-size: 0.85rem;
  flex: 1;
}

.action-btn.danger {
  background: #ff6b6b;
}

.action-btn.danger:hover {
  background: #ff5252;
}

/* Finances Tab */
.finances-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.finances-header h2 {
  margin: 0;
  color: #333;
}

.finance-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.finance-card {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 8px;
  text-align: center;
}

.finance-card h3 {
  margin: 0;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.finance-amount {
  margin: 0.5rem 0 0 0;
  font-size: 2.5rem;
  font-weight: 700;
}

.finance-label {
  margin: 0;
  opacity: 0.9;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.finance-breakdown {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 2rem;
}

.finance-breakdown h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  color: #333;
}

.finance-table {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.finance-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 6px;
}

.finance-row.total {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  font-weight: 600;
  font-size: 1.1rem;
}

.finance-row.total .finance-value {
  color: white;
}

.finance-value.positive {
  color: #4caf50;
  font-weight: 700;
}

.finance-value.negative {
  color: #ff6b6b;
  font-weight: 700;
}

h3.positive {
  color: #4caf50;
}

h3.negative {
  color: #ff6b6b;
}

/* Mobile Responsive Design */
@media (max-width: 768px) {
  .football-manager {
    padding: 0.5rem;
  }

  /* Header */
  .manager-header {
    padding: 1.5rem 1rem;
    margin-bottom: 1rem;
  }

  .manager-header h1 {
    font-size: 1.5rem;
    margin-bottom: 0.75rem;
  }

  .header-stats {
    gap: 0.5rem;
    font-size: 0.8rem;
  }

  .header-stats .stat {
    padding: 0.4rem 0.8rem;
    font-size: 0.75rem;
  }

  /* Tabs */
  .tabs {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    margin-bottom: 1rem;
    gap: 0.25rem;
  }

  .tabs::-webkit-scrollbar {
    display: none;
  }

  .tabs button {
    padding: 0.75rem 1.25rem;
    font-size: 0.85rem;
    white-space: nowrap;
    min-width: auto;
  }

  /* Squad Grid */
  .squad-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }

  .player-card {
    padding: 0.875rem;
  }

  .player-card h3 {
    font-size: 1rem;
  }

  .player-stats,
  .player-performance {
    font-size: 0.8rem;
  }

  /* Match Setup */
  .match-setup {
    padding: 1rem;
  }

  .match-setup h2 {
    font-size: 1.3rem;
    margin-bottom: 1.5rem;
  }

  .opponent-select {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
  }

  .opponent-btn {
    padding: 1.25rem;
    font-size: 0.95rem;
    min-height: 56px; /* Touch-friendly height */
  }

  .random-match {
    padding: 1.25rem 2rem;
    font-size: 1.1rem;
    min-height: 56px;
  }

  /* Scoreboard */
  .match-simulation {
    padding: 0.5rem;
  }

  .scoreboard {
    flex-direction: column;
    gap: 1rem;
    padding: 1.25rem;
  }

  .scoreboard .team h2 {
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
  }

  .score-line {
    font-size: 2.5rem;
  }

  .total-score {
    font-size: 1.3rem;
  }

  .match-time {
    flex: none;
    width: 100%;
    padding: 0.75rem;
  }

  .quarter-label {
    font-size: 1rem;
  }

  .minute {
    font-size: 1.5rem;
  }

  /* Match Events */
  .match-events {
    padding: 1rem;
    margin-top: 1rem;
  }

  .match-events h3 {
    font-size: 1.1rem;
    margin-bottom: 0.75rem;
  }

  .events-list {
    max-height: 300px;
  }

  .event {
    padding: 0.625rem;
    font-size: 0.85rem;
    flex-wrap: wrap;
  }

  .event-minute {
    min-width: 35px;
  }

  /* Standings Table */
  .standings-table {
    font-size: 0.8rem;
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    white-space: nowrap;
  }

  .standings-table thead,
  .standings-table tbody,
  .standings-table tr {
    display: table;
    width: 100%;
    table-layout: fixed;
  }

  .standings-table th,
  .standings-table td {
    padding: 0.75rem 0.5rem;
    font-size: 0.75rem;
  }

  .standings-table th:first-child,
  .standings-table td:first-child {
    width: 40px;
  }

  .standings-table .team-name {
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* Statistics */
  .stats-section {
    padding: 1rem;
  }

  .stats-section h2 {
    font-size: 1.3rem;
    margin-bottom: 1rem;
  }

  .scorer-row {
    padding: 0.875rem;
    font-size: 0.85rem;
    flex-wrap: wrap;
  }

  .scorer-row .rank {
    font-size: 1.3rem;
    min-width: 35px;
  }

  .scorer-row .scorer-goals {
    font-size: 1.1rem;
  }

  .squad-overview {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
  }

  .overview-stat {
    padding: 1.25rem;
  }

  .overview-stat h3 {
    font-size: 2rem;
  }

  .overview-stat p {
    font-size: 0.8rem;
  }

  /* Action Buttons */
  .action-btn {
    padding: 0.875rem 1.5rem;
    font-size: 0.95rem;
    min-height: 48px;
  }

  .squad-controls,
  .standings-controls {
    margin-bottom: 1rem;
  }

  /* New features mobile */
  .inbox-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .message-card {
    padding: 1rem;
  }

  .message-subject {
    font-size: 1rem;
  }

  .staff-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .staff-card {
    padding: 1.25rem;
  }

  .finances-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .finance-summary {
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }

  .finance-card h3 {
    font-size: 1.5rem;
  }

  .finance-amount {
    font-size: 2rem;
  }

  .finance-breakdown {
    padding: 1rem;
  }

  .finance-row {
    padding: 0.75rem;
    font-size: 0.85rem;
  }
}

/* Extra small devices */
@media (max-width: 480px) {
  .manager-header h1 {
    font-size: 1.3rem;
  }

  .header-stats {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.4rem;
  }

  .tabs button {
    padding: 0.625rem 1rem;
    font-size: 0.8rem;
  }

  .score-line {
    font-size: 2rem;
  }

  .total-score {
    font-size: 1.1rem;
  }

  .squad-overview {
    grid-template-columns: 1fr;
  }

  .standings-table {
    font-size: 0.7rem;
  }

  .standings-table th,
  .standings-table td {
    padding: 0.625rem 0.4rem;
  }

  .finance-summary {
    grid-template-columns: 1fr;
  }

  .finance-card h3 {
    font-size: 1.3rem;
  }

  .finance-amount {
    font-size: 1.75rem;
  }

  .message-card {
    padding: 0.875rem;
  }

  /* Chat responsive */
  .chat-container {
    flex-direction: column;
  }

  .chat-sidebar {
    width: 100%;
    max-height: 250px;
    overflow-y: auto;
    border-right: none;
    border-bottom: 2px solid #e0e0e0;
  }

  .chat-window {
    width: 100%;
  }

  .contact-list {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
  }

  .contact-item {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* Chat Styles */
.chat-container {
  display: flex;
  height: 600px;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.chat-sidebar {
  width: 300px;
  border-right: 2px solid #e0e0e0;
  overflow-y: auto;
  background: #f9f9f9;
  padding: 1rem;
}

.chat-sidebar h3 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.contact-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.contact-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.875rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
}

.contact-item:hover {
  border-color: #1e3c72;
  background: #f5f7fa;
}

.contact-item.active {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border-color: #1e3c72;
}

.contact-item.active .contact-role {
  color: rgba(255, 255, 255, 0.8);
}

.contact-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.contact-name {
  font-weight: 600;
  font-size: 0.9rem;
}

.contact-role {
  font-size: 0.75rem;
  color: #666;
}

.contact-status {
  font-size: 1.2rem;
}

.contact-status.injured {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.chat-window {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chat-empty {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #999;
}

.chat-empty h2 {
  margin: 0 0 0.5rem 0;
  color: #666;
}

.chat-empty p {
  margin: 0;
  font-style: italic;
}

.chat-active {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-header {
  padding: 1.5rem;
  border-bottom: 2px solid #e0e0e0;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
}

.chat-header h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.2rem;
}

.chat-subtitle {
  font-size: 0.85rem;
  opacity: 0.9;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  background: #f5f7fa;
}

.message {
  display: flex;
  gap: 0.75rem;
}

.message.user {
  justify-content: flex-end;
}

.message-bubble {
  max-width: 70%;
  padding: 0.875rem 1.25rem;
  border-radius: 18px;
  position: relative;
}

.message.person .message-bubble {
  background: white;
  border: 2px solid #e0e0e0;
  border-bottom-left-radius: 4px;
}

.message.user .message-bubble {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-bubble p {
  margin: 0 0 0.5rem 0;
  line-height: 1.5;
}

.message-time {
  font-size: 0.7rem;
  opacity: 0.7;
}

.chat-input-container {
  display: flex;
  gap: 0.75rem;
  padding: 1.25rem;
  border-top: 2px solid #e0e0e0;
  background: white;
}

.chat-input {
  flex: 1;
  padding: 0.875rem 1.25rem;
  border: 2px solid #e0e0e0;
  border-radius: 24px;
  font-size: 0.95rem;
  outline: none;
  transition: all 0.3s;
}

.chat-input:focus {
  border-color: #1e3c72;
  background: #f9f9f9;
}

.send-btn {
  padding: 0.875rem 2rem;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  border: none;
  border-radius: 24px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.95rem;
  transition: all 0.3s;
  min-height: 48px;
}

.send-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(30, 60, 114, 0.3);
}

.send-btn:active {
  transform: translateY(0);
}

/* Calendar Styles */
.calendar-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.5rem;
}

.calendar-info h2 {
  margin: 0 0 1rem 0;
  font-size: 2rem;
}

.calendar-stats {
  display: flex;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.calendar-stat {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1.25rem;
  border-radius: 20px;
  font-size: 0.95rem;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.calendar-stat .stat-label {
  font-size: 0.75rem;
  opacity: 0.9;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.calendar-stat .stat-value {
  font-size: 1.25rem;
  font-weight: 700;
}

.season-progress {
  width: 100%;
  margin-top: 1rem;
}

.progress-label {
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
  opacity: 0.95;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4caf50 0%, #66bb6a 100%);
  border-radius: 10px;
  transition: width 0.5s ease;
}

.calendar-controls {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.action-btn.primary {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  border: none;
}

.next-match-card {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  padding: 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  text-align: center;
}

.match-header {
  margin-bottom: 1.5rem;
}

.match-header h3 {
  margin: 0 0 0.75rem 0;
  font-size: 1.3rem;
}

.match-timing {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.timing-badge {
  background: rgba(255, 255, 255, 0.3);
  padding: 0.5rem 1.5rem;
  border-radius: 20px;
  font-size: 1.125rem;
  font-weight: 700;
  display: inline-block;
}

.match-meta {
  font-size: 0.875rem;
  opacity: 0.9;
}

.match-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 3rem;
  margin: 1.5rem 0;
}

.team-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.team-preview h4 {
  margin: 0;
  font-size: 1.5rem;
}

.our-team-highlight {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}

.home-label,
.away-label {
  background: rgba(255, 255, 255, 0.3);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

.vs {
  font-size: 1.5rem;
  font-weight: 700;
  opacity: 0.9;
}

.days-until {
  margin: 1rem 0 0 0;
  font-size: 1.1rem;
  opacity: 0.95;
}

.training-settings {
  background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.training-header {
  margin-bottom: 1.25rem;
}

.training-header h3 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.training-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: #666;
}

.training-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.training-option {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.training-option label {
  font-weight: 600;
  color: #333;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.label-icon {
  font-size: 1.125rem;
}

.label-text {
  flex: 1;
}

.training-select {
  padding: 0.875rem 1.25rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.95rem;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
}

.training-select:focus {
  outline: none;
  border-color: #1e3c72;
  box-shadow: 0 0 0 3px rgba(30, 60, 114, 0.1);
}

.training-select:hover {
  border-color: #4caf50;
}

.training-info {
  margin-top: 1.25rem;
  padding-top: 1.25rem;
  border-top: 2px dashed #e0e0e0;
}

.info-badge {
  background: #e8f5e9;
  color: #2e7d32;
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-size: 0.875rem;
  text-align: center;
  border: 1px solid #4caf50;
}

.fixtures-section {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1.5rem;
}

.fixtures-section h3 {
  margin: 0 0 1.25rem 0;
  color: #333;
}

.fixtures-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.fixture-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.25rem;
  background: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  transition: all 0.3s;
}

.fixture-card:hover {
  border-color: #1e3c72;
  background: #f5f7fa;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.fixture-card.next-fixture {
  background: #fff8e1;
  border-color: #ffa726;
  border-width: 3px;
}

.fixture-card.played {
  background: #f5f5f5;
  border-color: #bdbdbd;
}

.fixture-card.played.won {
  background: #e8f5e9;
  border-color: #4caf50;
  border-left-width: 6px;
}

.fixture-card.played.lost {
  background: #ffebee;
  border-color: #ef5350;
  border-left-width: 6px;
}

.fixture-card.played.draw {
  background: #fff9c4;
  border-color: #ffb300;
  border-left-width: 6px;
}

.fixture-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.fixture-round {
  background: #1e3c72;
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.85rem;
  text-align: center;
  white-space: nowrap;
}

.fixture-timing {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
  flex: 1;
}

.relative-time {
  font-weight: 700;
  color: #1e3c72;
  font-size: 0.9375rem;
}

.fixture-meta {
  font-size: 0.75rem;
  color: #666;
}

.fixture-teams {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 1rem;
  font-weight: 600;
  color: #333;
}

.fixture-vs {
  color: #999;
  font-size: 0.8rem;
  font-weight: 500;
}

.fixture-score {
  background: #1e3c72;
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: 6px;
  font-weight: 700;
  font-size: 0.9375rem;
}

.fixture-teams .our-team {
  color: #1e3c72;
  font-weight: 700;
}

.empty-state {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #666;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.6;
}

.empty-state p {
  margin: 0;
  font-size: 1rem;
  color: #888;
}

/* ===== NEW CALENDAR STYLES ===== */

/* Calendar Tab Layout */
.calendar-tab {
  padding: 0 !important;
}

/* Compact Header */
.calendar-compact-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
  margin-bottom: 0;
}

.header-left h2 {
  margin: 0 0 0.75rem 0;
  font-size: 1.5rem;
  font-weight: 700;
}

.current-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.info-pill {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.375rem 0.875rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.info-pill.highlight {
  background: rgba(76, 175, 80, 0.9);
}

.mini-progress {
  width: 120px;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background: #4caf50;
  transition: width 0.3s ease;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-primary {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.3);
}

.btn-accent {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-accent:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.25);
}

/* Controls Bar */
.calendar-controls-bar {
  background: #f5f7fa;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
  border-bottom: 2px solid #e0e0e0;
}

.view-switcher {
  display: flex;
  gap: 0.5rem;
  background: white;
  padding: 0.25rem;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.view-btn {
  background: transparent;
  border: none;
  padding: 0.625rem 1.125rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
}

.view-btn.active {
  background: #1e3c72;
  color: white;
}

.view-btn:hover:not(.active) {
  background: #f0f0f0;
}

.filter-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.filter-select {
  padding: 0.625rem 1rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.875rem;
  background: white;
  cursor: pointer;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #333;
  cursor: pointer;
}

.toggle-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

/* Next Match Compact */
.next-match-compact {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: white;
  padding: 1.25rem 2rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  border-bottom: 2px solid #45a049;
}

.next-icon {
  font-size: 2rem;
}

.next-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.next-label {
  font-size: 0.75rem;
  opacity: 0.9;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.next-teams {
  font-size: 1.125rem;
  font-weight: 600;
}

.next-teams .is-your-team {
  text-decoration: underline;
  text-decoration-thickness: 2px;
}

.next-timing {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.timing-text {
  font-size: 1.25rem;
  font-weight: 700;
}

.timing-detail {
  font-size: 0.75rem;
  opacity: 0.9;
}

/* Empty State */
.calendar-empty {
  padding: 4rem 2rem;
}

.empty-large {
  text-align: center;
  max-width: 500px;
  margin: 0 auto;
}

.empty-icon-xl {
  font-size: 5rem;
  margin-bottom: 1.5rem;
  opacity: 0.6;
}

.empty-large h3 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1.5rem;
}

.empty-large p {
  margin: 0 0 2rem 0;
  color: #666;
  font-size: 1rem;
}

/* Calendar Body */
.calendar-body {
  background: white;
}

/* ===== COMPACT VIEW ===== */
.view-compact {
  padding: 0;
}

.round-nav {
  display: flex;
  gap: 0.375rem;
  padding: 1.5rem 2rem;
  background: #fafbfc;
  border-bottom: 2px solid #e0e0e0;
  flex-wrap: wrap;
}

.round-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 6px;
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  color: #666;
}

.round-btn.current {
  background: #1e3c72;
  color: white;
  border-color: #1e3c72;
}

.round-btn.past {
  background: #e8f5e9;
  border-color: #4caf50;
  color: #2e7d32;
}

.round-btn:hover:not(.current) {
  border-color: #1e3c72;
  transform: scale(1.05);
}

.rounds-list {
  padding: 0;
}

.round-block {
  border-bottom: 2px solid #e0e0e0;
}

.round-title {
  background: linear-gradient(135deg, #2c5364 0%, #1e3c72 100%);
  color: white;
  padding: 0.875rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
}

.round-num {
  font-size: 1rem;
}

.round-progress {
  font-size: 0.875rem;
  opacity: 0.9;
}

.fixtures-compact {
  padding: 0;
}

.fixture-row {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1rem 2rem;
  border-bottom: 1px solid #f0f0f0;
  transition: all 0.2s;
  background: white;
}

.fixture-row:hover {
  background: #fafbfc;
}

.fixture-row.next {
  background: #fff8e1;
  border-left: 4px solid #ff9800;
}

.fixture-row.played {
  opacity: 0.7;
}

.fixture-row.your-match {
  background: #f5f9ff;
}

.fixture-row.won {
  border-left: 4px solid #4caf50;
  background: #f1f8f4;
}

.fixture-row.lost {
  border-left: 4px solid #ef5350;
  background: #fef5f5;
}

.fix-day {
  background: #1e3c72;
  color: white;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-weight: 700;
  font-size: 0.875rem;
  min-width: 50px;
  text-align: center;
}

.fix-match {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.9375rem;
}

.fix-match .team {
  font-weight: 600;
  color: #333;
}

.fix-match .team.you {
  color: #1e3c72;
  font-weight: 700;
}

.fix-match .vs {
  color: #999;
  font-size: 0.875rem;
  font-weight: 600;
}

.fix-status {
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
  min-width: 80px;
  text-align: right;
}

/* ===== DETAILED VIEW ===== */
.view-detailed {
  padding: 2rem;
}

.fixtures-detailed-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.fixture-detail-card {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s;
}

.fixture-detail-card:hover {
  border-color: #1e3c72;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.fixture-detail-card.next {
  border-color: #ff9800;
  border-width: 3px;
  background: #fff8e1;
}

.fixture-detail-card.won {
  border-left-width: 6px;
  border-left-color: #4caf50;
}

.fixture-detail-card.lost {
  border-left-width: 6px;
  border-left-color: #ef5350;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 2px dashed #e0e0e0;
}

.detail-badges {
  display: flex;
  gap: 0.5rem;
}

.detail-badges .badge {
  background: #1e3c72;
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: 6px;
  font-size: 0.8125rem;
  font-weight: 600;
}

.detail-status {
  font-size: 0.875rem;
  font-weight: 700;
  color: #666;
}

.detail-matchup {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.detail-team {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.team-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #333;
  text-align: center;
}

.team-name.your-team {
  color: #1e3c72;
  text-decoration: underline;
  text-decoration-thickness: 2px;
}

.team-venue {
  font-size: 0.75rem;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.team-score {
  font-size: 2rem;
  font-weight: 700;
  color: #1e3c72;
  margin-top: 0.5rem;
}

.detail-vs {
  font-size: 1.5rem;
  font-weight: 700;
  color: #999;
}

/* ===== GRID VIEW ===== */
.view-grid {
  padding: 2rem;
}

.grid-rounds {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.grid-round {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
}

.grid-round-header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1rem 1.25rem;
}

.grid-round-header h4 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}

.grid-fixtures {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.grid-fix {
  background: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 0.875rem;
  transition: all 0.2s;
}

.grid-fix:hover {
  border-color: #1e3c72;
  background: white;
}

.grid-fix.yours {
  background: #f5f9ff;
  border-color: #1e3c72;
}

.grid-fix.next {
  background: #fff8e1;
  border-color: #ff9800;
  border-width: 3px;
}

.grid-teams {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.625rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.5rem;
}

.grid-teams .you {
  color: #1e3c72;
  font-weight: 700;
}

.grid-v {
  color: #999;
  font-size: 0.75rem;
}

.grid-info {
  text-align: center;
  font-size: 0.8125rem;
  font-weight: 600;
  color: #666;
}

/* ===== CALENDAR STATS BAR ===== */
.calendar-stats-bar {
  background: linear-gradient(135deg, #f5f7fa 0%, #ffffff 100%);
  border-bottom: 2px solid #e0e0e0;
  padding: 1.5rem 2rem;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 1rem;
}

.stat-box {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  transition: all 0.3s;
}

.stat-box:hover {
  border-color: #1e3c72;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  font-size: 2rem;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: #1e3c72;
  line-height: 1;
  margin-bottom: 0.25rem;
}

.stat-value.positive {
  color: #4caf50;
}

.stat-value.negative {
  color: #ef5350;
}

.stat-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.form-box {
  grid-column: span 1;
}

.form-indicators {
  display: flex;
  gap: 0.375rem;
  margin-bottom: 0.25rem;
}

.form-result {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 0.875rem;
  color: white;
}

.form-result.w {
  background: #4caf50;
}

.form-result.d {
  background: #ff9800;
}

.form-result.l {
  background: #ef5350;
}

.no-form {
  color: #ccc;
  font-size: 1.5rem;
}

/* ===== TACTICS TAB STYLES ===== */
.tactics-tab {
  padding: 0 !important;
}

.tactics-header-bar {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.tactics-title h2 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
}

.tactics-title p {
  margin: 0;
  font-size: 0.875rem;
  opacity: 0.9;
}

.quick-presets {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.preset-btn {
  background: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 0.875rem;
}

.preset-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
}

.preset-btn.attacking {
  border-color: #ef5350;
}

.preset-btn.balanced {
  border-color: #ff9800;
}

.preset-btn.defensive {
  border-color: #2196f3;
}

.tactics-main-content {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 2rem;
  padding: 2rem;
  background: #f5f7fa;
}

/* VISUAL FORMATION DISPLAY */
.formation-visual {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.pitch {
  background: linear-gradient(180deg, #2d5016 0%, #1a3a0e 100%);
  border-radius: 12px;
  padding: 2rem;
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.pitch-lines {
  position: absolute;
  inset: 0;
  opacity: 0.3;
}

.center-circle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 80px;
  height: 80px;
  border: 2px solid white;
  border-radius: 50%;
}

.center-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 2px;
  background: white;
}

.penalty-box {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 80px;
  border: 2px solid white;
}

.penalty-box.top {
  top: 0;
  border-top: none;
}

.penalty-box.bottom {
  bottom: 0;
  border-bottom: none;
}

.formation-badge {
  position: absolute;
  top: 1rem;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.5rem 1.25rem;
  border-radius: 20px;
  font-weight: 700;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  z-index: 10;
}

.positions-overlay {
  position: absolute;
  inset: 0;
}

.position {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.player-dot {
  width: 32px;
  height: 32px;
  background: radial-gradient(circle, #ffffff 0%, #e0e0e0 100%);
  border: 3px solid #1e3c72;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.position.attack .player-dot {
  border-color: #ef5350;
}

.position.mid .player-dot {
  border-color: #ff9800;
}

.position.def .player-dot {
  border-color: #2196f3;
}

.position.gk .player-dot {
  border-color: #4caf50;
}

.position-label {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.625rem;
  font-weight: 700;
}

.tactical-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  pointer-events: none;
}

.press-indicator {
  background: rgba(239, 83, 80, 0.9);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.75rem;
  animation: fadeInOut 2s infinite;
}

@keyframes fadeInOut {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.tempo-arrows {
  color: #ffd700;
  font-size: 1.25rem;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.formation-info {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
}

.formation-info h3 {
  margin: 0 0 1.25rem 0;
  color: #333;
  font-size: 1.125rem;
}

.impact-meters {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.meter {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.meter label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #666;
}

.meter-bar {
  height: 24px;
  background: #f0f0f0;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

.meter-fill {
  height: 100%;
  transition: width 0.5s ease;
  border-radius: 12px;
  position: relative;
}

.meter-fill.attack {
  background: linear-gradient(90deg, #ef5350 0%, #f44336 100%);
}

.meter-fill.defense {
  background: linear-gradient(90deg, #2196f3 0%, #1976d2 100%);
}

.meter-fill.possession {
  background: linear-gradient(90deg, #ff9800 0%, #f57c00 100%);
}

/* TACTICAL CONTROLS */
.tactics-controls-modern {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.control-group {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
}

.control-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.control-icon {
  font-size: 1.5rem;
}

.control-header h3 {
  margin: 0;
  font-size: 1.125rem;
  color: #333;
}

.button-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
}

.tactic-btn {
  background: #f5f7fa;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.375rem;
}

.tactic-btn:hover {
  border-color: #1e3c72;
  background: white;
  transform: translateY(-2px);
}

.tactic-btn.active {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  border-color: #1e3c72;
  color: white;
}

.btn-label {
  font-size: 0.9375rem;
  font-weight: 700;
}

.btn-desc {
  font-size: 0.75rem;
  opacity: 0.7;
}

.tactic-btn.active .btn-desc {
  opacity: 0.9;
}

/* Football Manager-Style Player Cards */
.player-card.fm-style {
  padding: 1.25rem;
}

.player-card.suspended {
  opacity: 0.6;
  background: #fff9f0;
  border-color: #ff9800;
}

.fm-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin: 1rem 0;
  padding: 0.75rem;
  background: #f5f7fa;
  border-radius: 6px;
}

.metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.metric-label {
  font-size: 0.7rem;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.metric-value {
  font-size: 1.1rem;
  font-weight: 700;
}

.metric-value.good {
  color: #4caf50;
}

.metric-value.average {
  color: #ff9800;
}

.metric-value.poor {
  color: #ff6b6b;
}

.player-attributes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  padding: 0.75rem 0;
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
}

.attr-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.attr-label {
  font-size: 0.65rem;
  color: #888;
  text-transform: uppercase;
}

.attr-val {
  font-size: 0.95rem;
  font-weight: 700;
  color: #1e3c72;
}

.status-badge {
  margin-top: 0.75rem;
  padding: 0.5rem;
  text-align: center;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.85rem;
}

.status-badge.injury {
  background: #ff6b6b;
  color: white;
}

.status-badge.suspension {
  background: #ff9800;
  color: white;
}

/* Tactics Panel */
.tactics-panel {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 2rem;
}

.tactics-panel h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.tactics-subtitle,
.board-subtitle {
  color: #666;
  margin: 0 0 2rem 0;
  font-size: 0.95rem;
}

.tactics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.tactics-section {
  background: #f9f9f9;
  padding: 1.5rem;
  border-radius: 8px;
  border: 2px solid #e0e0e0;
}

.tactics-section h3 {
  margin: 0 0 1rem 0;
  color: #1e3c72;
  font-size: 1.1rem;
}

.tactics-select {
  width: 100%;
  padding: 0.875rem 1.25rem;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 0.95rem;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 0.75rem;
}

.tactics-select:focus {
  outline: none;
  border-color: #1e3c72;
}

.tactic-description {
  margin: 0;
  font-size: 0.85rem;
  color: #666;
  font-style: italic;
}

.tactics-summary {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
}

.tactics-summary h3 {
  margin: 0 0 1rem 0;
}

.tactic-chips {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.chip {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
}

.tactics-note {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.9;
}

/* Tactical Impact Display */
.tactical-impact {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 1.5rem;
  margin: 1.5rem 0;
}

.tactical-impact h4 {
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
}

.impact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.impact-stat {
  background: rgba(255, 255, 255, 0.15);
  padding: 1rem;
  border-radius: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.impact-label {
  font-weight: 600;
  font-size: 0.9rem;
}

.impact-value {
  font-size: 1.3rem;
  font-weight: 700;
}

.impact-value.positive {
  color: #4caf50;
}

.impact-value.negative {
  color: #ff6b6b;
}

.impact-breakdown {
  background: rgba(0, 0, 0, 0.1);
  padding: 1rem;
  border-radius: 6px;
}

.impact-breakdown p {
  margin: 0.75rem 0 0.5rem 0;
  font-weight: 600;
  font-size: 0.95rem;
}

.impact-breakdown p:first-child {
  margin-top: 0;
}

.impact-breakdown ul {
  margin: 0;
  padding-left: 1.5rem;
  list-style-type: circle;
}

.impact-breakdown li {
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
  opacity: 0.95;
}

/* Board Panel */
.board-panel {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 2rem;
}

.board-panel h2 {
  margin: 0 0 0.5rem 0;
  color: #333;
}

.board-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.board-card {
  background: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
}

.board-card h3 {
  margin: 0 0 1rem 0;
  color: #1e3c72;
  font-size: 1.1rem;
}

.security-meter {
  width: 100%;
  height: 30px;
  background: #e0e0e0;
  border-radius: 15px;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.security-bar {
  height: 100%;
  background: linear-gradient(90deg, #ff6b6b 0%, #ff9800 50%, #4caf50 100%);
  transition: width 0.5s ease;
}

.security-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333;
  margin: 0.5rem 0;
}

.security-status {
  margin: 0;
  font-weight: 600;
  font-size: 0.95rem;
}

.security-status.critical {
  color: #ff6b6b;
}

.security-status.warning {
  color: #ff9800;
}

.security-status.safe {
  color: #4caf50;
}

.expectation-item {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e0e0e0;
}

.expectation-item:last-child {
  border-bottom: none;
}

.exp-label {
  color: #666;
  font-size: 0.9rem;
}

.exp-value {
  font-weight: 600;
  color: #333;
}

.exp-value.happy {
  color: #4caf50;
}

.exp-value.stable {
  color: #ff9800;
}

.exp-value.concerned {
  color: #ff6b6b;
}

.exp-value.low {
  color: #4caf50;
}

.exp-value.medium {
  color: #ff9800;
}

.exp-value.high {
  color: #ff6b6b;
}

.position-number {
  font-size: 4rem;
  font-weight: 700;
  color: #1e3c72;
  margin: 1rem 0 0.5rem 0;
  line-height: 1;
}

.position-suffix {
  font-size: 2rem;
  opacity: 0.7;
}

.position-detail {
  color: #666;
  margin: 0 0 1rem 0;
  font-size: 0.9rem;
}

.position-status {
  padding: 0.75rem;
  border-radius: 6px;
  font-weight: 600;
  margin: 0;
}

.position-status.success {
  background: #e8f5e9;
  color: #4caf50;
}

.position-status.warning {
  background: #fff8e1;
  color: #ff9800;
}

.position-status.danger {
  background: #ffebee;
  color: #ff6b6b;
}

.board-advice {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
}

.board-advice h3 {
  margin: 0 0 1rem 0;
}

.board-advice p {
  margin: 0;
  line-height: 1.6;
  font-size: 0.95rem;
}

/* Dashboard Styles */
/* ===== MODERN DASHBOARD ===== */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2rem;
}

.dashboard-card {
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.dashboard-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #0f2027, #2c5364);
}

.dashboard-card:hover {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
  border-color: #2c5364;
}

.dashboard-card h3 {
  margin: 0 0 1.5rem 0;
  color: #212529;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.2px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  text-align: center;
  padding: 1.25rem 1rem;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-radius: 10px;
  border: 1px solid #dee2e6;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: linear-gradient(135deg, #0f2027, #2c5364);
  border-color: #2c5364;
  transform: scale(1.05);
}

.stat-item:hover .stat-value,
.stat-item:hover .stat-label {
  color: white;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #212529;
  letter-spacing: -1px;
}

.stat-label {
  font-size: 0.8125rem;
  color: #6c757d;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.match-teams {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  margin: 1rem 0;
}

.match-teams .team {
  font-weight: 700;
  font-size: 1.1rem;
  color: #1e3c72;
}

.match-teams .vs {
  color: #999;
  font-size: 0.9rem;
}

.match-info {
  text-align: center;
  color: #666;
  margin: 0.5rem 0;
}

.days-away {
  text-align: center;
  color: #4caf50;
  font-weight: 600;
  margin: 0.5rem 0 1rem 0;
}

/* ===== MODERN BUTTONS ===== */
.quick-action-btn,
.action-btn {
  width: 100%;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, #0f2027, #2c5364);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.9375rem;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(44, 83, 100, 0.15);
  letter-spacing: 0.2px;
}

.quick-action-btn:hover,
.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(44, 83, 100, 0.25);
  background: linear-gradient(135deg, #2c5364, #0f2027);
}

.quick-action-btn:active,
.action-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px rgba(44, 83, 100, 0.2);
}

.player-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.key-player {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9f9f9;
  border-radius: 6px;
  border: 2px solid #e0e0e0;
}

.player-name {
  font-weight: 600;
  flex: 1;
}

.player-pos {
  background: #1e3c72;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  margin: 0 0.75rem;
}

.player-form {
  font-weight: 700;
  font-size: 1.1rem;
}

.player-form.excellent {
  color: #4caf50;
}

.player-form.good {
  color: #ff9800;
}

.player-form.average {
  color: #ff6b6b;
}

.form-guide {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.form-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f9f9f9;
  border-radius: 6px;
  flex: 1;
  min-width: 80px;
}

.opponent {
  font-size: 0.8rem;
  color: #666;
  text-align: center;
}

.result-badge {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: white;
}

.result-badge.win {
  background: #4caf50;
}

.result-badge.draw {
  background: #ff9800;
}

.result-badge.loss {
  background: #ff6b6b;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #e8f5e9;
  border-radius: 8px;
}

.status-item.injured {
  background: #ffebee;
}

.status-item.suspended {
  background: #fff8e1;
}

.status-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: #4caf50;
}

.status-item.injured .status-number {
  color: #ff6b6b;
}

.status-item.suspended .status-number {
  color: #ff9800;
}

.status-label {
  font-size: 0.85rem;
  color: #666;
  font-weight: 600;
}

.quick-actions {
  display: flex;
  flex-direction: column;
}

.quick-actions h3 {
  margin-bottom: 1rem;
}

.action-btn-dash {
  padding: 0.875rem;
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  margin-bottom: 0.75rem;
  transition: all 0.3s;
  color: #1e3c72;
}

.action-btn-dash:hover {
  background: #1e3c72;
  color: white;
  border-color: #1e3c72;
  transform: translateX(4px);
}

.empty {
  text-align: center;
  padding: 2rem;
  color: #999;
  font-style: italic;
}

/* Match Statistics */
.match-statistics {
  background: white;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.match-statistics h3 {
  margin: 0 0 1.25rem 0;
  color: #333;
}

.stats-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.stat-row {
  display: grid;
  grid-template-columns: 150px 1fr 150px;
  align-items: center;
  gap: 1rem;
}

.stat-team {
  font-weight: 600;
  font-size: 0.9rem;
  color: #333;
}

.stat-bar-container {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-bar-label {
  text-align: center;
  font-size: 0.85rem;
  color: #666;
  font-weight: 600;
}

.stat-bar {
  height: 30px;
  background: #e0e0e0;
  border-radius: 15px;
  overflow: hidden;
  display: flex;
}

.stat-bar-fill {
  height: 100%;
  transition: width 0.5s ease;
}

.stat-bar-fill.home {
  background: linear-gradient(90deg, #1e3c72, #2a5298);
}

.stat-bar-fill.away {
  background: linear-gradient(90deg, #ff9800, #ff6b6b);
}

.stat-bar-values {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  font-weight: 600;
  color: #666;
}

.momentum-meter {
  height: 30px;
  background: linear-gradient(90deg,
    #ff6b6b 0%,
    #e0e0e0 50%,
    #4caf50 100%);
  border-radius: 15px;
  position: relative;
}

.momentum-indicator {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 40px;
  background: #333;
  border-radius: 3px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: left 0.5s ease;
}

/* ===== RESPONSIVE DESIGN ===== */
@media (max-width: 1200px) {
  .dashboard-grid {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.5rem;
  }

  .squad-grid {
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  }
}

@media (max-width: 768px) {
  /* Header */
  .manager-header {
    padding: 2rem 1.5rem;
    position: relative;
  }

  .manager-header h1 {
    font-size: 1.875rem;
  }

  .header-stats {
    gap: 1rem;
  }

  .header-stats .stat {
    font-size: 0.875rem;
    padding: 0.5rem 1rem;
  }

  /* Tabs */
  .tabs {
    position: relative;
    top: 0;
    padding: 0 0.5rem;
  }

  .tabs button {
    padding: 0.875rem 1.25rem;
    font-size: 0.875rem;
  }

  /* Content */
  .tab-content {
    padding: 1.5rem 1.25rem;
  }

  /* Dashboard */
  .dashboard-grid {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .dashboard-card {
    padding: 1.5rem;
  }

  .stat-grid {
    grid-template-columns: 1fr 1fr;
    gap: 0.875rem;
  }

  .stat-value {
    font-size: 1.75rem;
  }

  .stat-label {
    font-size: 0.75rem;
  }

  /* Squad */
  .squad-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  /* Scoreboard */
  .scoreboard {
    flex-direction: column;
    padding: 2rem 1.5rem;
    gap: 1.5rem;
  }

  .scoreboard .team h2 {
    font-size: 1.375rem;
  }

  .score-line {
    font-size: 2.5rem;
  }

  .total-score {
    font-size: 1.25rem;
  }

  .match-time {
    flex: 1;
    width: 100%;
  }

  /* Tables */
  .standings-table th,
  .standings-table td {
    padding: 0.875rem 0.75rem;
    font-size: 0.875rem;
  }

  .standings-table th {
    font-size: 0.6875rem;
  }

  /* Calendar Tablet Styles */
  .training-controls {
    grid-template-columns: 1fr;
  }

  .match-preview {
    gap: 2rem;
  }

  .fixture-header-row {
    gap: 0.75rem;
  }
}

@media (max-width: 480px) {
  .manager-header {
    padding: 1.5rem 1rem;
  }

  .manager-header h1 {
    font-size: 1.5rem;
  }

  .header-stats {
    gap: 0.75rem;
  }

  .header-stats .stat {
    font-size: 0.8125rem;
    padding: 0.375rem 0.875rem;
  }

  .tabs button {
    padding: 0.75rem 1rem;
    font-size: 0.8125rem;
  }

  .tab-content {
    padding: 1rem;
  }

  .dashboard-card {
    padding: 1.25rem;
  }

  .dashboard-card h3 {
    font-size: 1rem;
  }

  .stat-grid {
    gap: 0.75rem;
  }

  .stat-value {
    font-size: 1.5rem;
  }

  .stat-label {
    font-size: 0.6875rem;
  }

  .scoreboard {
    padding: 1.5rem 1rem;
  }

  .score-line {
    font-size: 2rem;
  }

  .total-score {
    font-size: 1rem;
  }

  .action-btn,
  .quick-action-btn {
    padding: 0.875rem 1.25rem;
    font-size: 0.875rem;
  }

  /* Calendar Mobile Styles */
  .calendar-header {
    padding: 1.5rem 1rem;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .calendar-info h2 {
    font-size: 1.5rem;
    margin-bottom: 0.75rem;
  }

  .calendar-stats {
    gap: 0.5rem;
    width: 100%;
  }

  .calendar-stat {
    padding: 0.375rem 0.875rem;
    font-size: 0.8125rem;
    flex: 1;
    text-align: center;
  }

  .calendar-controls {
    width: 100%;
    flex-direction: column;
    gap: 0.5rem;
  }

  .calendar-controls .action-btn {
    width: 100%;
  }

  .next-match-card {
    padding: 1.5rem 1rem;
  }

  .next-match-card h3 {
    font-size: 1rem;
    margin-bottom: 1rem;
  }

  .match-preview {
    flex-direction: column;
    gap: 1rem;
  }

  .team-preview h4 {
    font-size: 1.125rem;
  }

  .vs {
    font-size: 1.125rem;
  }

  .days-until {
    font-size: 0.9375rem;
  }

  .training-settings {
    padding: 1.25rem 1rem;
  }

  .training-header h3 {
    font-size: 1rem;
  }

  .training-subtitle {
    font-size: 0.75rem;
  }

  .training-controls {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .training-select {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  .training-info {
    margin-top: 1rem;
    padding-top: 1rem;
  }

  .info-badge {
    padding: 0.625rem 1rem;
    font-size: 0.75rem;
  }

  .label-icon {
    font-size: 1rem;
  }

  .fixtures-section {
    padding: 1.25rem 1rem;
  }

  .fixtures-section h3 {
    font-size: 1rem;
  }

  .fixture-card {
    padding: 1rem;
    gap: 0.5rem;
  }

  .fixture-header-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .fixture-round {
    padding: 0.25rem 0.625rem;
    font-size: 0.75rem;
  }

  .fixture-timing {
    width: 100%;
    align-items: flex-start;
  }

  .relative-time {
    font-size: 0.875rem;
  }

  .fixture-meta {
    font-size: 0.6875rem;
  }

  .fixture-teams {
    font-size: 0.875rem;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .fixture-score {
    font-size: 0.875rem;
    padding: 0.25rem 0.625rem;
  }

  .season-progress {
    margin-top: 0.75rem;
  }

  .progress-label {
    font-size: 0.75rem;
  }

  .progress-bar {
    height: 6px;
  }

  .timing-badge {
    font-size: 0.9375rem;
    padding: 0.375rem 1rem;
  }

  .match-meta {
    font-size: 0.75rem;
  }

  /* New Calendar Mobile Styles */
  .calendar-compact-header {
    padding: 1rem;
    flex-direction: column;
    align-items: stretch;
  }

  .header-left h2 {
    font-size: 1.25rem;
  }

  .current-info {
    gap: 0.5rem;
  }

  .info-pill {
    padding: 0.25rem 0.625rem;
    font-size: 0.75rem;
    flex: 1;
    text-align: center;
  }

  .mini-progress {
    width: 100%;
  }

  .header-actions {
    width: 100%;
    flex-direction: column;
  }

  .header-actions button {
    width: 100%;
  }

  .calendar-controls-bar {
    padding: 0.875rem 1rem;
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }

  .view-switcher {
    width: 100%;
  }

  .view-btn {
    flex: 1;
    padding: 0.625rem 0.5rem;
    font-size: 0.75rem;
  }

  .filter-controls {
    flex-direction: column;
    width: 100%;
  }

  .filter-select {
    width: 100%;
  }

  .next-match-compact {
    padding: 1rem;
    flex-direction: column;
    align-items: stretch;
  }

  .next-timing {
    align-items: flex-start;
  }

  .round-nav {
    padding: 1rem;
    gap: 0.25rem;
  }

  .round-btn {
    width: 36px;
    height: 36px;
    font-size: 0.75rem;
  }

  .round-title {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  .fixture-row {
    padding: 0.875rem 1rem;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .fix-day {
    padding: 0.25rem 0.625rem;
    font-size: 0.75rem;
    min-width: 45px;
  }

  .fix-match {
    font-size: 0.875rem;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .fix-status {
    width: 100%;
    text-align: left;
    font-size: 0.75rem;
  }

  .view-detailed {
    padding: 1rem;
  }

  .fixtures-detailed-list {
    gap: 1rem;
  }

  .fixture-detail-card {
    padding: 1rem;
  }

  .detail-matchup {
    flex-direction: column;
    gap: 1rem;
  }

  .team-name {
    font-size: 1.125rem;
  }

  .team-score {
    font-size: 1.5rem;
  }

  .view-grid {
    padding: 1rem;
  }

  .grid-rounds {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .grid-fixtures {
    padding: 0.75rem;
    gap: 0.625rem;
  }

  .grid-fix {
    padding: 0.75rem;
  }

  .grid-teams {
    font-size: 0.8125rem;
  }

  /* Calendar Stats Bar Mobile */
  .calendar-stats-bar {
    padding: 1rem;
  }

  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }

  .stat-box {
    padding: 0.75rem;
    gap: 0.625rem;
  }

  .stat-icon {
    font-size: 1.5rem;
  }

  .stat-value {
    font-size: 1.25rem;
  }

  .stat-label {
    font-size: 0.6875rem;
  }

  .form-result {
    width: 24px;
    height: 24px;
    font-size: 0.75rem;
  }

  /* Tactics Mobile */
  .tactics-header-bar {
    padding: 1rem;
    flex-direction: column;
    align-items: stretch;
  }

  .quick-presets {
    width: 100%;
    flex-direction: column;
  }

  .preset-btn {
    width: 100%;
  }

  .tactics-main-content {
    grid-template-columns: 1fr;
    padding: 1rem;
    gap: 1.5rem;
  }

  .pitch {
    padding: 1.5rem;
  }

  .formation-badge {
    font-size: 0.75rem;
    padding: 0.375rem 0.875rem;
  }

  .player-dot {
    width: 24px;
    height: 24px;
    border-width: 2px;
  }

  .position-label {
    font-size: 0.5rem;
    padding: 0.1875rem 0.375rem;
  }

  .formation-info {
    padding: 1rem;
  }

  .control-group {
    padding: 1rem;
  }

  .button-group {
    grid-template-columns: 1fr;
  }

  .tactic-btn {
    padding: 0.875rem;
    flex-direction: row;
    justify-content: space-between;
  }

  .btn-label {
    font-size: 0.875rem;
  }

  .btn-desc {
    font-size: 0.6875rem;
  }
}

/* ===== NEW INBOX STYLES ===== */
.inbox-tab {
  padding: 0 !important;
  height: calc(100vh - 200px);
  min-height: 600px;
}

.inbox-container {
  display: grid;
  grid-template-columns: 240px 380px 1fr;
  height: 100%;
  background: #f8f9fa;
}

.inbox-sidebar {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  padding: 0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255,255,255,0.1);
}

.inbox-logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo-icon {
  font-size: 1.5rem;
}

.logo-text {
  font-size: 1.1rem;
  font-weight: 600;
  color: white;
}

.inbox-folders {
  flex: 1;
  overflow-y: auto;
  padding: 0.5rem;
}

.folder-section-label {
  color: rgba(255,255,255,0.4);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  padding: 1rem 1rem 0.5rem;
  margin-top: 0.5rem;
}

.folder-section-label:first-child {
  margin-top: 0;
}

.folder-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1rem;
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.7);
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
  width: 100%;
}

.folder-btn:hover {
  background: rgba(255,255,255,0.08);
  color: white;
}

.folder-btn.active {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(102,126,234,0.4);
}

.folder-btn.urgent-folder .folder-icon {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.folder-icon {
  font-size: 1rem;
  width: 24px;
  text-align: center;
}

.folder-name {
  flex: 1;
  font-size: 0.875rem;
}

.folder-count {
  background: rgba(255,255,255,0.15);
  padding: 0.15rem 0.6rem;
  border-radius: 12px;
  font-size: 0.7rem;
  min-width: 24px;
  text-align: center;
}

.folder-count.unread-count {
  background: #667eea;
}

.folder-count.urgent-count {
  background: #dc3545;
  animation: pulse 2s infinite;
}

.inbox-actions-sidebar {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sidebar-action-btn {
  padding: 0.6rem;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.sidebar-action-btn:hover {
  background: rgba(255,255,255,0.2);
}

.sidebar-action-btn.danger:hover {
  background: rgba(220,53,69,0.8);
}

.inbox-main {
  display: flex;
  flex-direction: column;
  background: white;
  border-right: 1px solid #e0e0e0;
}

.inbox-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e0e0e0;
  background: #fafbfc;
}

.inbox-toolbar h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #1e3c72;
}

.inbox-search-input {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 20px;
  width: 200px;
  font-size: 0.9rem;
}

.inbox-search-input:focus {
  outline: none;
  border-color: #1e3c72;
}

.inbox-list-new {
  flex: 1;
  overflow-y: auto;
}

.inbox-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
}

.inbox-empty .empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.message-row {
  display: flex;
  align-items: flex-start;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.15s;
  gap: 0.75rem;
}

.message-row:hover {
  background: #f5f7fa;
}

.message-row.selected {
  background: #e8f0fe;
}

.message-row.unread {
  background: #fafbfc;
}

.message-row.unread .message-subject-new {
  font-weight: 600;
}

.message-indicator {
  width: 10px;
  padding-top: 0.4rem;
}

.unread-dot {
  display: block;
  width: 8px;
  height: 8px;
  background: #1e3c72;
  border-radius: 50%;
}

.message-type-icon {
  font-size: 1.5rem;
  padding-top: 0.2rem;
}

.message-content-preview {
  flex: 1;
  min-width: 0;
}

.message-top-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.message-from-new {
  font-weight: 500;
  color: #333;
  font-size: 0.9rem;
}

.message-date-new {
  color: #888;
  font-size: 0.8rem;
}

.message-subject-new {
  color: #222;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-snippet {
  color: #666;
  font-size: 0.85rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-delete-btn {
  background: none;
  border: none;
  color: #999;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.25rem;
  opacity: 0;
  transition: opacity 0.15s;
}

.message-row:hover .message-delete-btn {
  opacity: 1;
}

.message-delete-btn:hover {
  color: #dc3545;
}

.inbox-detail {
  background: white;
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eee;
}

.detail-from {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.detail-type-icon {
  font-size: 2rem;
}

.detail-from h3 {
  margin: 0;
  font-size: 1rem;
}

.detail-date {
  color: #888;
  font-size: 0.85rem;
}

.close-detail-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #999;
  cursor: pointer;
}

.close-detail-btn:hover {
  color: #333;
}

.detail-subject {
  margin: 0 0 1.5rem 0;
  font-size: 1.4rem;
  color: #1e3c72;
}

.detail-body {
  flex: 1;
  color: #444;
  line-height: 1.6;
  font-size: 0.95rem;
}

.detail-body p {
  white-space: pre-wrap;
}

/* Inbox sidebar actions */
.inbox-actions-sidebar {
  padding: 1rem;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.archive-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255,255,255,0.7);
  font-size: 0.8rem;
  margin-bottom: 0.75rem;
  cursor: pointer;
}

.archive-toggle input {
  accent-color: #667eea;
}

.sidebar-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.6rem;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.8);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.8rem;
  transition: all 0.15s;
  margin-bottom: 0.5rem;
}

.sidebar-action-btn:hover {
  background: rgba(255,255,255,0.1);
  color: white;
}

.sidebar-action-btn.danger:hover {
  background: rgba(220,53,69,0.3);
  border-color: rgba(220,53,69,0.5);
}

/* Inbox toolbar */
.inbox-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e7eb;
  background: #fafbfc;
}

.toolbar-left {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.toolbar-left h2 {
  margin: 0;
  font-size: 1.1rem;
  color: #1f2937;
  font-weight: 600;
}

.message-count {
  color: #9ca3af;
  font-size: 0.8rem;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.sort-select {
  padding: 0.4rem 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: white;
  font-size: 0.8rem;
  color: #4b5563;
  cursor: pointer;
}

.inbox-search {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  font-size: 0.9rem;
  opacity: 0.5;
}

.inbox-search-input {
  padding: 0.4rem 0.75rem 0.4rem 2rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  width: 180px;
  font-size: 0.85rem;
  background: white;
}

.inbox-search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
}

/* Message list */
.inbox-list-new {
  flex: 1;
  overflow-y: auto;
  background: #f9fafb;
}

.inbox-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #9ca3af;
  padding: 3rem;
}

.inbox-empty .empty-icon {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.inbox-empty h3 {
  margin: 0 0 0.5rem;
  color: #6b7280;
}

.inbox-empty p {
  margin: 0;
  font-size: 0.9rem;
}

/* Message row */
.message-row {
  display: flex;
  align-items: center;
  padding: 0.875rem 1rem;
  background: white;
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: all 0.1s;
  gap: 0.5rem;
}

.message-row:hover {
  background: #f0f4ff;
}

.message-row.selected {
  background: #e0e7ff;
  border-left: 3px solid #667eea;
}

.message-row.unread {
  background: #fffbeb;
}

.message-row.unread .message-subject-new {
  font-weight: 600;
  color: #111;
}

.message-row.priority-urgent {
  border-left: 3px solid #dc3545;
}

.message-row.priority-high {
  border-left: 3px solid #f59e0b;
}

.message-actions-left {
  display: flex;
  align-items: center;
}

.star-btn {
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: #d1d5db;
  padding: 0.25rem;
  transition: color 0.15s;
}

.star-btn:hover,
.star-btn.active {
  color: #fbbf24;
}

.message-priority-indicator {
  width: 10px;
}

.priority-dot {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.priority-dot.urgent {
  background: #dc3545;
  animation: pulse 1.5s infinite;
}

.priority-dot.high {
  background: #f59e0b;
}

.message-type-icon {
  font-size: 1.25rem;
  width: 32px;
  text-align: center;
}

.message-content-preview {
  flex: 1;
  min-width: 0;
}

.message-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.2rem;
}

.message-from-new {
  font-weight: 500;
  color: #374151;
  font-size: 0.85rem;
}

.message-date-new {
  color: #9ca3af;
  font-size: 0.75rem;
}

.message-subject-new {
  color: #1f2937;
  font-size: 0.9rem;
  margin-bottom: 0.15rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.urgent-tag {
  background: #dc3545;
  color: white;
  font-size: 0.6rem;
  padding: 0.1rem 0.4rem;
  border-radius: 3px;
  font-weight: 700;
}

.message-snippet {
  color: #6b7280;
  font-size: 0.8rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.message-actions-right {
  display: flex;
  gap: 0.25rem;
  opacity: 0;
  transition: opacity 0.15s;
}

.message-row:hover .message-actions-right {
  opacity: 1;
}

.action-icon-btn {
  background: none;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  padding: 0.25rem;
  opacity: 0.5;
  transition: opacity 0.15s;
}

.action-icon-btn:hover {
  opacity: 1;
}

.action-icon-btn.delete:hover {
  color: #dc3545;
}

/* Detail panel */
.inbox-detail {
  background: #f9fafb;
  display: flex;
  flex-direction: column;
}

.inbox-detail.has-message {
  background: white;
}

.detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #9ca3af;
  padding: 3rem;
}

.empty-detail-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.3;
}

.detail-empty h3 {
  margin: 0 0 0.5rem;
  color: #6b7280;
}

.detail-content {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  background: #fafbfc;
}

.detail-from {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sender-avatar {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.sender-info h3 {
  margin: 0;
  font-size: 1rem;
  color: #1f2937;
}

.detail-date {
  color: #9ca3af;
  font-size: 0.8rem;
}

.detail-header-actions {
  display: flex;
  gap: 0.5rem;
}

.header-action-btn {
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 0.4rem 0.6rem;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.15s;
}

.header-action-btn:hover {
  background: #f3f4f6;
}

.header-action-btn.starred {
  color: #fbbf24;
  border-color: #fbbf24;
}

.close-detail-btn {
  background: none;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 0.4rem 0.75rem;
  cursor: pointer;
  font-size: 1.25rem;
  color: #9ca3af;
  transition: all 0.15s;
}

.close-detail-btn:hover {
  background: #f3f4f6;
  color: #374151;
}

.detail-subject-bar {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-subject {
  margin: 0;
  font-size: 1.25rem;
  color: #111827;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.urgent-badge {
  background: #dc3545;
  color: white;
  font-size: 0.65rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-weight: 700;
}

.high-badge {
  background: #f59e0b;
  color: white;
  font-size: 0.65rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-weight: 700;
}

.detail-type-tag {
  background: #e5e7eb;
  color: #4b5563;
  font-size: 0.7rem;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  text-transform: capitalize;
}

.detail-body {
  flex: 1;
  padding: 1.5rem;
  overflow-y: auto;
}

.message-content {
  color: #374151;
  line-height: 1.7;
  font-size: 0.95rem;
}

.message-content p {
  white-space: pre-wrap;
  margin: 0;
}

/* Replies thread */
.replies-thread {
  margin-top: 2rem;
}

.thread-divider {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.thread-divider::before,
.thread-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.thread-divider span {
  color: #9ca3af;
  font-size: 0.8rem;
  font-weight: 500;
}

.reply-bubble {
  background: #f3f4f6;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  margin-bottom: 1rem;
}

.reply-bubble.from-you {
  background: #e0e7ff;
  margin-left: 2rem;
}

.reply-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.reply-header strong {
  color: #374151;
  font-size: 0.85rem;
}

.reply-date {
  color: #9ca3af;
  font-size: 0.75rem;
}

.reply-bubble p {
  margin: 0;
  color: #4b5563;
  font-size: 0.9rem;
}

/* Detail footer */
.detail-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: #fafbfc;
}

.footer-actions {
  display: flex;
  gap: 0.75rem;
}

.reply-btn {
  padding: 0.6rem 1.25rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.reply-btn.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.reply-btn.primary:hover {
  box-shadow: 0 4px 12px rgba(102,126,234,0.4);
}

.reply-btn.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.reply-btn.danger {
  background: #fef2f2;
  color: #dc3545;
  border: 1px solid #fecaca;
}

.reply-btn.danger:hover {
  background: #fee2e2;
}

.reply-btn.cancel {
  background: #f3f4f6;
  color: #6b7280;
}

.reply-btn.cancel:hover {
  background: #e5e7eb;
}

/* Reply box */
.reply-box {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.reply-textarea {
  width: 100%;
  padding: 0.875rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 0.9rem;
  font-family: inherit;
  resize: none;
  transition: border-color 0.15s;
}

.reply-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
}

.reply-box-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

/* Inbox responsive */
@media (max-width: 1400px) {
  .inbox-container {
    grid-template-columns: 220px 350px 1fr;
  }
}

@media (max-width: 1200px) {
  .inbox-container {
    grid-template-columns: 200px 1fr;
  }

  .inbox-detail {
    position: fixed;
    top: 0;
    right: 0;
    width: 450px;
    height: 100vh;
    z-index: 1000;
    box-shadow: -5px 0 25px rgba(0,0,0,0.15);
  }

  .inbox-detail:not(.has-message) {
    display: none;
  }
}

@media (max-width: 768px) {
  .inbox-container {
    grid-template-columns: 1fr;
  }

  .inbox-sidebar {
    display: none;
  }

  .inbox-detail {
    width: 100%;
  }

  .toolbar-right {
    flex-direction: column;
    align-items: stretch;
  }

  .inbox-search-input {
    width: 100%;
  }
}

/* ============================================
   MATCH DAY STYLES
   ============================================ */

.match-day-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* Pre-Match Team Selection */
.pre-match-screen {
  padding: 1.5rem;
}

.match-header {
  text-align: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 12px;
}

.match-header h2 {
  margin: 0 0 0.5rem;
  font-size: 1.8rem;
}

.match-details {
  display: flex;
  justify-content: center;
  gap: 2rem;
  color: #aaa;
  font-size: 0.9rem;
}

.team-selection-panel {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1.5rem;
}

.selection-summary {
  display: flex;
  gap: 2rem;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #252525;
  border-radius: 8px;
}

.selection-summary span {
  padding: 0.5rem 1rem;
  border-radius: 6px;
  background: #333;
}

.selection-summary span.complete {
  background: #2d5a27;
  color: #7fff7f;
}

.player-selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
  max-height: 500px;
  overflow-y: auto;
  padding: 0.5rem;
}

.player-select-card {
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  background: #2a2a2a;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.player-select-card:hover {
  background: #333;
}

.player-select-card.onField {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.player-select-card.interchange {
  border-color: #2196F3;
  background: rgba(33, 150, 243, 0.1);
}

.player-select-card.emergency {
  border-color: #FF9800;
  background: rgba(255, 152, 0, 0.1);
}

.player-select-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.player-select-info .player-name {
  font-weight: 600;
}

.player-select-info .player-pos {
  color: #888;
  font-size: 0.85rem;
}

.player-select-stats {
  display: flex;
  gap: 0.75rem;
  font-size: 0.8rem;
  color: #aaa;
}

.player-select-stats .overall {
  font-weight: bold;
  color: #fff;
}

.player-select-stats .form.hot {
  color: #4CAF50;
}

.player-select-stats .form.cold {
  color: #f44336;
}

.player-select-stats .fitness.low {
  color: #FF9800;
}

.selection-badge {
  margin-top: 0.5rem;
  font-size: 0.7rem;
  font-weight: bold;
  text-transform: uppercase;
}

.selection-badge span {
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.selection-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.selection-warning {
  margin-top: 1.5rem;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: rgba(255, 193, 7, 0.12);
  border: 1px solid rgba(255, 193, 7, 0.5);
  color: #ffc107;
}

/* Captain's Address Screen */
.captains-address-screen {
  padding: 1.5rem;
  max-width: 800px;
  margin: 0 auto;
}

.selected-team-preview {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.team-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 0.5rem;
  margin: 1rem 0;
}

.preview-player {
  padding: 0.5rem;
  background: #252525;
  border-radius: 6px;
  font-size: 0.85rem;
}

.interchange-preview {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #333;
  color: #aaa;
}

.interchange-preview span {
  margin-left: 0.5rem;
}

.address-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.address-option {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  background: #1e1e1e;
  border: 2px solid #333;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.address-option:hover {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.address-text {
  font-size: 1.1rem;
  font-style: italic;
  margin-bottom: 0.5rem;
  color: #f0f2f8;
}

.address-effect {
  display: flex;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: #4CAF50;
}

/* Live Match Screen */
.live-match-screen {
  padding: 1rem;
}

.live-scoreboard {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 1rem;
  align-items: center;
  padding: 2rem;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 16px;
  margin-bottom: 1.5rem;
}

.team-score {
  text-align: center;
  padding: 1rem;
  border-radius: 12px;
  transition: all 0.3s;
}

.team-score.winning {
  background: rgba(76, 175, 80, 0.2);
  box-shadow: 0 0 20px rgba(76, 175, 80, 0.3);
}

.team-score h2 {
  margin: 0 0 0.5rem;
  font-size: 1.3rem;
}

.score-big {
  font-size: 2.5rem;
  font-weight: bold;
}

.score-big .total {
  font-size: 1.2rem;
  color: #aaa;
  margin-left: 0.5rem;
}

.match-clock {
  text-align: center;
  padding: 1rem 2rem;
}

.quarter-display {
  font-size: 1.5rem;
  font-weight: bold;
  color: #4CAF50;
}

.time-display {
  font-size: 2rem;
  font-weight: bold;
  margin: 0.5rem 0;
}

.match-controls {
  margin-top: 1rem;
}

.control-btn {
  padding: 0.5rem 1.5rem;
  background: #333;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
}

.control-btn:hover {
  background: #444;
}

/* Quarter Scores */
.quarter-scores {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.qtr-header, .qtr-row {
  display: grid;
  grid-template-columns: 1fr repeat(4, 60px);
  gap: 0.5rem;
  padding: 0.5rem;
  text-align: center;
}

.qtr-header {
  font-weight: bold;
  color: #888;
  border-bottom: 1px solid #333;
}

.qtr-row span:first-child {
  text-align: left;
}

/* Live Match Stats */
.live-match-stats {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.live-match-stats .stat-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 0;
}

.stat-label {
  width: 100px;
  font-weight: 600;
  color: #888;
}

.stat-bar-wrapper {
  flex: 1;
  height: 20px;
  background: #333;
  border-radius: 10px;
  overflow: hidden;
}

.stat-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
  transition: width 0.3s;
}

.stat-values {
  width: 100px;
  text-align: right;
  font-size: 0.9rem;
}

.momentum-bar {
  flex: 1;
  height: 20px;
  background: linear-gradient(90deg, #f44336, #333 50%, #4CAF50);
  border-radius: 10px;
  position: relative;
}

.momentum-marker {
  position: absolute;
  top: -5px;
  width: 4px;
  height: 30px;
  background: white;
  border-radius: 2px;
  transform: translateX(-50%);
  transition: left 0.3s;
}

/* Live Interchange */
.live-interchange {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.live-interchange h4 {
  margin: 0 0 0.75rem;
}

.bench-players {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.bench-player {
  padding: 0.5rem 1rem;
  background: #252525;
  border-radius: 6px;
  font-size: 0.85rem;
}

/* Match Commentary */
.match-commentary {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1rem;
}

.match-commentary h3 {
  margin: 0 0 1rem;
}

.commentary-feed {
  max-height: 400px;
  overflow-y: auto;
}

.commentary-item {
  display: flex;
  gap: 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  background: #252525;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.commentary-item.goal {
  background: rgba(76, 175, 80, 0.2);
  border-left: 3px solid #4CAF50;
}

.commentary-item.behind {
  background: rgba(255, 152, 0, 0.1);
  border-left: 3px solid #FF9800;
}

.commentary-item.injury {
  background: rgba(244, 67, 54, 0.2);
  border-left: 3px solid #f44336;
}

.commentary-item.quarter, .commentary-item.fulltime {
  background: rgba(33, 150, 243, 0.2);
  border-left: 3px solid #2196F3;
  font-weight: bold;
}

.event-time {
  color: #888;
  font-size: 0.85rem;
  min-width: 35px;
}

.event-text {
  flex: 1;
}

/* Quarter Break Screen */
.quarter-break-screen {
  padding: 1.5rem;
  max-width: 800px;
  margin: 0 auto;
}

.break-header {
  text-align: center;
  padding: 2rem;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 16px;
  margin-bottom: 2rem;
}

.break-score {
  font-size: 1.3rem;
  margin-top: 1rem;
}

.tactical-panel {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.tactical-options {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.tactical-btn {
  padding: 1rem;
  background: #252525;
  border: 2px solid #333;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s;
}

.tactical-btn:hover {
  background: #333;
}

.tactical-btn.selected {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.2);
}

.current-tactics {
  padding-top: 1.5rem;
  border-top: 1px solid #333;
}

.tactic-bars {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.tactic-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.tactic-item span:first-child {
  width: 80px;
  font-size: 0.85rem;
  color: #888;
}

.tactic-item span:last-child {
  width: 30px;
  text-align: right;
  font-size: 0.85rem;
}

.tactic-bar {
  flex: 1;
  height: 8px;
  background: #333;
  border-radius: 4px;
  overflow: hidden;
}

.tactic-bar div {
  height: 100%;
  background: #4CAF50;
  transition: width 0.3s;
}

/* Post-Match Screen */
.post-match-screen {
  padding: 1.5rem;
  max-width: 900px;
  margin: 0 auto;
}

.final-result {
  text-align: center;
  padding: 2rem;
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 16px;
  margin-bottom: 2rem;
}

.final-scoreboard {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  margin-top: 1.5rem;
}

.final-team {
  text-align: center;
}

.final-team h3 {
  margin: 0 0 0.5rem;
  font-size: 1.3rem;
}

.final-score {
  font-size: 2rem;
  font-weight: bold;
}

.final-score span {
  font-size: 1.2rem;
  color: #aaa;
}

.vs-divider {
  font-size: 1.2rem;
  color: #666;
}

.match-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.summary-section {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 1.5rem;
}

.summary-section h3 {
  margin: 0 0 1rem;
  font-size: 1.1rem;
}

.bog-player {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  background: linear-gradient(135deg, #2d5a27, #1a3518);
  border-radius: 8px;
}

.bog-name {
  font-size: 1.3rem;
  font-weight: bold;
}

.bog-stats {
  color: #aaa;
}

.player-ratings {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rating-row {
  display: grid;
  grid-template-columns: 1fr auto auto auto;
  gap: 0.75rem;
  padding: 0.5rem;
  background: #252525;
  border-radius: 6px;
  font-size: 0.85rem;
}

.rating-name {
  font-weight: 600;
}

.rating-pos {
  color: #888;
}

.rating-value {
  font-weight: bold;
  padding: 2px 8px;
  border-radius: 4px;
}

.rating-value.excellent {
  background: #2d5a27;
  color: #7fff7f;
}

.rating-value.good {
  background: #2d4a27;
  color: #a0d090;
}

.rating-value.average {
  color: #aaa;
}

.rating-value.poor {
  background: #5a2727;
  color: #ff7f7f;
}

.rating-stats {
  color: #666;
  font-size: 0.75rem;
}

.match-stats-final p {
  margin: 0.5rem 0;
  color: #aaa;
}

.post-match-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

/* Press Conference Screen */
.press-conference-screen {
  padding: 1.5rem;
  max-width: 700px;
  margin: 0 auto;
}

.press-header {
  text-align: center;
  margin-bottom: 2rem;
}

.press-question {
  background: #1e1e1e;
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 1.5rem;
}

.journalist {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.journalist-icon {
  font-size: 2rem;
}

.question-text {
  font-size: 1.2rem;
  font-style: italic;
  margin: 0;
}

.answer-options {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.answer-btn {
  padding: 1rem 1.5rem;
  background: #252525;
  border: 2px solid #333;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  text-align: left;
  font-size: 0.95rem;
  transition: all 0.2s;
}

.answer-btn:hover {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.skip-btn {
  display: block;
  width: 100%;
  padding: 0.75rem;
  background: transparent;
  border: 1px solid #444;
  border-radius: 8px;
  color: #888;
  cursor: pointer;
  font-size: 0.85rem;
}

.skip-btn:hover {
  background: rgba(255, 255, 255, 0.05);
}

/* Action Buttons */
.action-btn.large {
  padding: 1rem 3rem;
  font-size: 1.1rem;
}

.action-btn.primary {
  background: linear-gradient(135deg, #4CAF50, #388E3C);
}

.action-btn.secondary {
  background: #333;
}

.action-btn.secondary:hover {
  background: #444;
}

/* Responsive */
@media (max-width: 768px) {
  .live-scoreboard {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .match-clock {
    order: -1;
  }

  .score-big {
    font-size: 2rem;
  }

  .final-scoreboard {
    flex-direction: column;
    gap: 1rem;
  }

  .match-details {
    flex-direction: column;
    gap: 0.5rem;
  }

  .selection-summary {
    flex-direction: column;
    gap: 0.5rem;
  }

  .tactic-bars {
    grid-template-columns: 1fr;
  }
}

/* ============================================
   FINANCES DASHBOARD STYLES
   ============================================ */

.finances-dashboard {
  max-width: 1400px;
  margin: 0 auto;
}

.finances-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #333;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-left h2 {
  margin: 0;
}

.season-badge {
  padding: 0.4rem 1rem;
  background: #2a2a2a;
  border-radius: 20px;
  font-size: 0.85rem;
  color: #aaa;
}

/* Key Metrics */
.finance-metrics {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.metric-card {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: #1e1e1e;
  border-radius: 16px;
  border-left: 4px solid #4CAF50;
}

.metric-card.salary-cap {
  border-color: #2196F3;
}

.metric-card.transfer {
  border-color: #FF9800;
}

.metric-card.projection {
  border-color: #9C27B0;
}

.metric-icon {
  font-size: 2rem;
  opacity: 0.8;
}

.metric-content {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.metric-label {
  font-size: 0.85rem;
  color: #888;
}

.metric-value {
  font-size: 1.6rem;
  font-weight: bold;
}

.metric-value.positive {
  color: #4CAF50;
}

.metric-value.negative {
  color: #f44336;
}

.metric-trend {
  font-size: 0.8rem;
}

.metric-trend.up {
  color: #4CAF50;
}

.metric-trend.down {
  color: #f44336;
}

.metric-sub {
  font-size: 0.8rem;
  color: #666;
}

.cap-bar {
  width: 100%;
  height: 6px;
  background: #333;
  border-radius: 3px;
  overflow: hidden;
  margin-top: 0.5rem;
}

.cap-fill {
  height: 100%;
  background: #4CAF50;
  transition: width 0.3s;
}

.cap-fill.warning {
  background: #FF9800;
}

.cap-fill.danger {
  background: #f44336;
}

/* Finance Grid */
.finance-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.finance-panel {
  background: #1e1e1e;
  border-radius: 16px;
  padding: 1.5rem;
}

.finance-panel h3 {
  margin: 0 0 1.25rem;
  font-size: 1.1rem;
}

/* Revenue List */
.revenue-list, .expense-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.revenue-item, .expense-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #252525;
  border-radius: 10px;
}

.revenue-info, .expense-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.revenue-icon, .expense-icon {
  font-size: 1.3rem;
  width: 35px;
  text-align: center;
}

.revenue-name, .expense-name {
  font-weight: 500;
  display: block;
}

.revenue-desc, .expense-desc {
  font-size: 0.75rem;
  color: #666;
}

.revenue-amount {
  font-weight: 600;
  color: #4CAF50;
}

.expense-amount {
  font-weight: 600;
  color: #f44336;
}

.revenue-total, .expense-total {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  margin-top: 0.5rem;
  background: linear-gradient(135deg, #2d4a2d, #1a3518);
  border-radius: 10px;
  font-weight: bold;
}

.expense-total {
  background: linear-gradient(135deg, #4a2d2d, #351818);
}

/* Wage Panel */
.wage-panel {
  margin-bottom: 1.5rem;
}

.wage-breakdown {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
}

.wage-category {
  display: grid;
  grid-template-columns: 150px 1fr 100px;
  gap: 1rem;
  align-items: center;
}

.wage-cat-name {
  font-size: 0.9rem;
  color: #aaa;
}

.wage-bar-container {
  height: 12px;
  background: #2a2a2a;
  border-radius: 6px;
  overflow: hidden;
}

.wage-bar {
  height: 100%;
  background: linear-gradient(90deg, #f44336, #ff5722);
  transition: width 0.3s;
}

.wage-bar.mid {
  background: linear-gradient(90deg, #FF9800, #FFC107);
}

.wage-bar.low {
  background: linear-gradient(90deg, #4CAF50, #8BC34A);
}

.wage-bar.space {
  background: linear-gradient(90deg, #333, #444);
}

.wage-cat-amount {
  text-align: right;
  font-weight: 500;
  font-size: 0.9rem;
}

.wage-category.available .wage-cat-name {
  color: #4CAF50;
}

/* Top Earners */
.top-earners {
  padding-top: 1.5rem;
  border-top: 1px solid #333;
}

.top-earners h4 {
  margin: 0 0 1rem;
  font-size: 1rem;
  color: #aaa;
}

.earner-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.earner-row {
  display: grid;
  grid-template-columns: 30px 1fr 60px 100px;
  gap: 0.75rem;
  padding: 0.75rem;
  background: #252525;
  border-radius: 8px;
  align-items: center;
}

.earner-rank {
  font-weight: bold;
  color: #4CAF50;
  text-align: center;
}

.earner-name {
  font-weight: 500;
}

.earner-pos {
  color: #888;
  font-size: 0.85rem;
}

.earner-salary {
  text-align: right;
  color: #FF9800;
  font-weight: 500;
  font-size: 0.9rem;
}

/* History Panel */
.history-panel {
  margin-bottom: 1.5rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.summary-stat {
  text-align: center;
  padding: 1rem;
  background: #252525;
  border-radius: 10px;
}

.summary-label {
  display: block;
  font-size: 0.8rem;
  color: #888;
  margin-bottom: 0.5rem;
}

.summary-value {
  font-size: 1.5rem;
  font-weight: bold;
}

.profit-summary {
  padding: 1rem;
  background: #252525;
  border-radius: 10px;
}

.profit-row {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid #333;
}

.profit-row:last-child {
  border-bottom: none;
}

.profit-row.total {
  margin-top: 0.5rem;
  padding-top: 1rem;
  border-top: 2px solid #444;
  font-weight: bold;
  font-size: 1.1rem;
}

.profit-row .positive {
  color: #4CAF50;
}

.profit-row .negative {
  color: #f44336;
}

/* Responsive */
@media (max-width: 1200px) {
  .finance-metrics {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 900px) {
  .finance-grid {
    grid-template-columns: 1fr;
  }

  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .finance-metrics {
    grid-template-columns: 1fr;
  }

  .finances-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .wage-category {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }

  .earner-row {
    grid-template-columns: 30px 1fr auto;
  }

  .earner-pos {
    display: none;
  }
}

/* ============================================
   FM-STYLE THEME (sidebar layout + topbar)
   ============================================ */
.football-manager {
  color: #e8eaf2;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.fm-layout {
  display: flex;
  align-items: stretch;
  min-height: 100vh;
  background: #0f1424;
}

/* --- Sidebar --- */
.fm-sidebar {
  width: 232px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #171c30 0%, #121728 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  position: sticky;
  top: 0;
  height: 100vh;
}

.fm-club {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.1rem 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  background: rgba(0, 0, 0, 0.25);
}

.fm-club .club-badge {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.95rem;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
}

.fm-club-info { display: flex; flex-direction: column; min-width: 0; }
.fm-club-name { font-weight: 700; font-size: 0.95rem; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fm-manager-name { font-size: 0.78rem; color: rgba(255, 255, 255, 0.55); }

.tabs.fm-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0.75rem 0.6rem;
  overflow-y: auto;
  flex: 1;
  background: none;
  border: none;
  margin: 0;
}

.tabs.fm-nav .tab-btn {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  padding: 0.6rem 0.75rem;
  background: transparent;
  border: none;
  border-left: 3px solid transparent;
  border-radius: 6px;
  color: rgba(255, 255, 255, 0.65);
  font-size: 0.88rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}

.tabs.fm-nav .tab-btn:hover { background: rgba(255, 255, 255, 0.06); color: #fff; }

.tabs.fm-nav .tab-btn.active {
  background: linear-gradient(90deg, var(--club-primary, #c9002b) 0%, rgba(0, 0, 0, 0) 140%);
  border-left-color: var(--club-secondary, #fff);
  color: #fff;
}

.tabs.fm-nav .tab-btn .nav-icon { width: 1.2rem; text-align: center; font-size: 1rem; }

.tabs.fm-nav .tab-btn .badge {
  margin-left: auto;
  background: var(--club-primary, #c9002b);
  color: #fff;
  border-radius: 999px;
  font-size: 0.7rem;
  padding: 0.1rem 0.45rem;
  font-weight: 700;
}

.fm-sidebar-footer {
  padding: 0.85rem 1rem;
  font-size: 0.78rem;
  color: rgba(255, 255, 255, 0.45);
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

/* --- Main column --- */
.fm-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }

.manager-header.fm-topbar,
.ingame-screen .manager-header.fm-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1.5rem;
  background: #171c30;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
}

.manager-header.fm-topbar h1 { font-size: 1.35rem; color: #fff; margin: 0; }
.manager-header.fm-topbar .header-subtitle { color: rgba(255, 255, 255, 0.55); font-size: 0.8rem; margin: 0.15rem 0 0; }

.fm-topbar .header-stats { display: flex; align-items: center; gap: 0.5rem; }
.fm-topbar .header-stats .stat {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 999px;
  padding: 0.3rem 0.8rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.8);
}
.fm-topbar .header-stats .stat.warning {
  background: rgba(220, 53, 69, 0.2);
  border-color: rgba(220, 53, 69, 0.4);
  color: #ff8f9e;
}

/* --- Topbar date block --- */
.fm-date {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-weight: 700;
  font-size: 0.95rem;
  color: #fff;
  white-space: nowrap;
}

.fm-date .round-chip {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  padding: 0.15rem 0.65rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7);
}

/* --- Continue button --- */
.fm-continue {
  background: var(--club-primary, #c9002b);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 0.55rem 1.2rem;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: filter 0.15s, transform 0.1s;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}

.fm-continue:hover:not(:disabled) { filter: brightness(1.15); }
.fm-continue:active:not(:disabled) { transform: translateY(1px); }
.fm-continue:disabled { opacity: 0.55; cursor: not-allowed; }

/* --- Syncing progress bar --- */
.fm-syncbar {
  position: sticky;
  top: 0;
  z-index: 49;
  height: 3px;
  background: rgba(255, 255, 255, 0.06);
  overflow: hidden;
}

.fm-syncbar::after {
  content: '';
  display: block;
  height: 100%;
  width: 35%;
  background: var(--club-primary, #c9002b);
  animation: fm-sync-slide 1s ease-in-out infinite;
}

@keyframes fm-sync-slide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(400%); }
}

.fm-content { flex: 1; padding: 1.25rem 1.5rem 2rem; }

.fm-content .tab-content { max-width: 1200px; margin: 0 auto; background: transparent; }
.fm-content h2 { color: #fff; }

/* --- Responsive: sidebar becomes top bar --- */
@media (max-width: 900px) {
  .fm-layout { flex-direction: column; }
  .fm-sidebar { width: 100%; height: auto; position: static; }
  .fm-club { padding: 0.7rem 0.85rem; }
  .fm-sidebar-footer { display: none; }
  .tabs.fm-nav { flex-direction: row; overflow-x: auto; overflow-y: hidden; padding: 0.4rem 0.5rem; }
  .tabs.fm-nav .tab-btn { width: auto; border-left: none; border-bottom: 3px solid transparent; border-radius: 6px 6px 0 0; }
  .tabs.fm-nav .tab-btn.active { border-bottom-color: var(--club-secondary, #fff); background: var(--club-primary, #c9002b); }
  .tabs.fm-nav .tab-btn .badge { margin-left: 0.35rem; }
  .fm-date { display: none; }
  .manager-header.fm-topbar { flex-wrap: wrap; padding: 0.75rem 1rem; }
  .fm-content { padding: 1rem 0.75rem 1.5rem; }
}
</style>
