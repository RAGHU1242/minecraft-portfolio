// All the words on the site live here. Edit this file to update your portfolio.
export const me = {
  name: 'Raghavendra Mukku', email: 'm.raghavendra331@gmail.com', place: 'Hyderabad, India',
  about: 'Final-year B.Tech IT student with good skills in Java, Python and problem solving. I build web apps, Android apps, Salesforce projects and small hardware, and I contribute to open source.',
  links: [
    ['Email', 'mailto:m.raghavendra331@gmail.com'],
    ['LinkedIn', 'https://www.linkedin.com/in/mukku-raghavendra-18aa79290'],
    ['GitHub', 'https://github.com/RAGHU1242'],
    ['LeetCode', 'https://leetcode.com/u/m_raghavendra/'],
    ['HackerRank', 'https://www.hackerrank.com/profile/m_raghavendra331'],
    ['CodeChef', 'https://www.codechef.com/users/m_raghu_1242'],
  ],
};
const gh = 'https://github.com/RAGHU1242/';
export const projects = [
  { t: 'Lecture Search', k: 'AI Q&A for lecture videos', d: 'Ask a question about a YouTube lecture and get the answer, with the exact time in the video where it is explained.', b: ['Splits the lecture into small parts and finds the right ones with vector search (RAG).', 'If the lecture does not cover the question, the app says so instead of making up an answer.'], s: ['Python', 'FastAPI', 'Gemini', 'MongoDB', 'React', 'Docker'], g: gh + 'lecture-search', l: 'https://raghu-lecture-search.vercel.app/' },
  { t: 'Live Poll', k: 'Real-time voting app', d: 'A voting app where results update live on every screen without refreshing the page.', b: ['Each person can vote only once.', 'No votes are lost when many people vote at the same time (tested with 10 votes at once).'], s: ['Node.js', 'Express', 'MongoDB', 'React', 'Chart.js'], g: gh + 'live-poll', l: 'https://raghu-live-poll.vercel.app/' },
  { t: 'Property Tax', k: 'Chennai Property Tax Management, Salesforce', d: 'A Salesforce app that handles property registration, zone-based verification, tax assessment and payment tracking.', b: ['Role-based access for the people who use it.', 'Automated flows for approvals, tax calculation, penalties and payment status.'], s: ['Apex', 'SOQL', 'Flows', 'Custom Objects', 'Permission Sets'] },
  { t: 'AgriGo', k: 'Android app for farmers', d: 'An Android platform that connects farmers with drivers and machinery.', b: ['Firebase sign-in for farmers and drivers.', 'Live GPS tracking with Google Maps.', 'OTP checks for cargo pickup and delivery.'], s: ['Java', 'Android SDK', 'Firebase', 'Google Maps API'], g: gh + 'AgriGo' },
  { t: 'Pill Dispenser', k: 'IoT medicine reminder device', d: 'An automatic pill dispenser that helps elderly patients take the right medicine on time. Built in a team of four.', b: ['A real-time clock keeps the schedule and a servo motor drops the pills.', 'An IR sensor, LCD and buzzer handle the alerts.'], s: ['Arduino UNO', 'Embedded C', 'DS3231 RTC', 'IR sensor', 'Servo'], g: gh + 'Smart-Pill-Dispenser' },
  { t: 'ReachOut', k: 'AI sales and customer platform', d: 'Manages customer enquiries and orders that come in through Instagram and WhatsApp.', b: ['Gemini suggests products and creates orders in English, Telugu and Hindi.', 'Tracks leads, inventory and follow-ups.'], s: ['Python', 'FastAPI', 'PostgreSQL', 'Supabase', 'Gemini', 'WhatsApp Cloud API'] },
  { t: 'YourTripPlanner', k: 'AI travel planner', d: 'Helps people explore Indian tourist places, with an AI travel assistant.', b: ['Travel assistant built on Gemini 2.0 Flash.', 'Expense tracking and destination filters.'], s: ['React', 'Node.js', 'Express', 'Gemini API'], g: gh + 'trip-planner' },
  { t: 'Runner Game', k: 'Endless runner in Unity', d: 'An endless runner arcade game with obstacles that keep getting harder.', b: ['Player controller, jumping and collisions.', 'Endless obstacle spawning and a live score.'], s: ['Unity', 'C#'], g: gh + 'Runner-Game' },
  { t: 'Habit Heat', k: 'Gamified habit tracker', d: 'A habit tracker with streaks, analytics and mood tracking.', b: ['Built UI screens and analytics parts from given designs.', 'Improved the streak logic and the mobile layout.'], s: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'], g: gh + 'Habitheat' },
  { t: 'Adventurers Guild', k: 'Open source, learning quests', d: 'A community platform where students earn XP by finishing learning quests.', b: ['Fixed layout problems on the quest and leaderboard screens.', 'Improved the site on phones and tablets.'], s: ['React', 'JavaScript', 'CSS'], g: gh + 'Adventurers-Guild' },
  { t: 'Pouranik', k: 'Open source, digital library', d: 'A reading community for finding books, joining reading circles and tracking goals.', b: ['Styled book cards and text.', 'Fixed navigation and layout bugs.'], s: ['React', 'JavaScript', 'CSS'], g: gh + 'Pouranik' },
  { t: 'Sachiva', k: 'Business and IT services site', d: 'A website for a company offering web development, cybersecurity and home services.', b: ['Built responsive pages from mockups.', 'Fixed styling across browsers.'], s: ['HTML', 'SCSS', 'JavaScript'], g: gh + 'sachiva' },
  { t: 'NXTGEN', k: 'Web pages from designs', d: 'Modern web pages built closely from design mockups.', b: ['Responsive layouts for tablet and mobile.'], s: ['HTML', 'Tailwind CSS', 'JavaScript'], g: gh + 'NXTGEN' },
  { t: 'SkillCraft Suite', k: 'Four internship web apps', d: 'Small web apps made during an internship.', b: ['A landing page, a stopwatch, a Tic-Tac-Toe game and a to-do app.'], s: ['HTML', 'CSS', 'JavaScript'] },
];
export const skills = [
  { t: 'Languages', c: 0xffb020, s: ['Java', 'Python', 'C', 'JavaScript', 'SQL'] },
  { t: 'Salesforce', c: 0x2fb4ff, s: ['Apex', 'SOQL', 'Salesforce Flows', 'LWC'] },
  { t: 'Web', c: 0xff5f8f, s: ['React', 'HTML', 'CSS', 'Tailwind CSS', 'FastAPI'] },
  { t: 'Data', c: 0x35d6a0, s: ['MySQL', 'MongoDB', 'Firebase'] },
  { t: 'Tools', c: 0xa77bff, s: ['Git', 'GitHub', 'Docker', 'Android SDK', 'Figma', 'Arduino IDE'] },
  { t: 'CS core', c: 0xff7a3c, s: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems'] },
];
export const education = [
  { t: 'Krishnaveni Talent School', y: '2020 – 2021', q: 'Class X, SSC', g: 'CGPA 9.2' },
  { t: 'Royal Junior College', y: '2021 – 2023', q: 'Intermediate, MPC', g: '97%' },
  { t: 'Vidya Jyothi Institute of Technology', y: '2023 – 2027', q: 'B.Tech, Information Technology', g: 'CGPA 8.45' },
];
export const openSource = [
  { t: 'GirlScript Summer of Code 2025', k: 'Campus Ambassador and Contributor, Jul – Oct 2025', b: ['29 pull requests merged and 189 points earned.', 'Ranked #86 among 3,421+ contributors.', 'Picked among the Top 30 Campus Ambassadors in the country.', 'Ran an online info-meet at VJIT and helped 50+ students get started.'] },
  { t: 'Hacktoberfest 2025', k: 'Super Contributor, DigitalOcean', b: ['6 pull requests merged across open-source projects.'] },
];
export const trophies = [
  { t: '4th place, special prize', k: 'InnoQuest 2025 Hackathon', d: 'Organised with Microsoft Azure and Reskilll.' },
  { t: '5th place', k: 'CYBERONIX Level 1', d: 'A cybersecurity competition by Supraja Technologies.' },
  { t: 'November topper', k: 'AlgoBharat AlgoGitSquad', d: 'First on the coding leaderboard for November.' },
  { t: '300+ problems solved', k: 'LeetCode and other platforms', d: 'With 50-day badges for daily practice.' },
  { t: 'Top performer in college', k: 'Google Cloud and GenAI Study Jams', d: 'Among the best in the college group.' },
];
export const certs = ['Salesforce Trailhead: Agentblazer Champion and Agentblazer Innovator', 'Java Programming & DSA: Smart Interviews', 'Python: Cisco', 'SQL Programming: LinkedIn Learning'];
export const leadership = 'Developers Student Society, VJIT (non-tech member): helped run workshops, coding events and the CSI State Convention 2.0 paper presentation for 100+ students.';
