// ============================================================================
// SOCIAL & REPOSITORY LINKS
// ============================================================================
export const GITHUB_PROFILE_URL = 'https://github.com/abeerz-swe';
export const GITHUB_DISPLAY_HANDLE = 'github.com/abeerz-swe';
export const GITHUB_REPO_URL = 'https://github.com/abeerz-swe/Portfolio-Site';
export const GITHUB_REPO_DISPLAY = 'github.com/abeerz-swe/Portfolio-Site';
export const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/abeerzaidi/';
export const LINKEDIN_DISPLAY_HANDLE = 'linkedin.com/in/abeerzaidi';

export type ArcadeGameId = 'wordle' | 'flags' | 'silhouette' | 'castchain';

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  highlights: string[];
  metrics: string;
}

export interface GameProjectItem {
  id: ArcadeGameId;
  index: string;
  title: string;
  subtitle: string;
  inspiredBy: string;
  apisUsed: string[];
  techStack: string[];
  whyBuilt: string;
  howBuilt: string[];
  architectureSummary: string;
}

export const RESUME_DATA = {
  name: 'Abeer Zaidi',
  title: 'Software Engineer · Full Stack Development',
  phone: '+1 (469) 494-1504',
  email: 'abeer.zaidi97@hotmail.com',
  linkedin: LINKEDIN_PROFILE_URL,
  linkedinLabel: LINKEDIN_DISPLAY_HANDLE,
  github: GITHUB_PROFILE_URL,
  githubLabel: GITHUB_DISPLAY_HANDLE,
  location: 'Austin, TX, USA',
  summary:
    'Full Stack Software Engineer with experience owning and delivering high-impact projects across backend, frontend, and DevOps. Proven track record includes deploying high-throughput data pipelines, implementing autonomous drone systems (20+ successful flights), and implementing CI/CD pipelines. Thrives in cross-functional teams and cloud-native environments (Kubernetes, GCP).',
  education: {
    institution: 'Texas A&M University',
    location: 'College Station, TX, US',
    degree: 'Bachelor of Science: Computer Engineering',
    period: '01/2017 – 05/2021',
    highlights:
      'Computer architecture, embedded systems, distributed computing, algorithms, and full-stack software engineering.'
  },
  experience: [
    {
      id: 'skygrid-se2',
      company: 'SkyGrid',
      role: 'Software Engineer II',
      location: 'Austin, TX, USA',
      period: '02/2024 – Present',
      metrics: '40% faster crash recovery · +200% telemetry throughput · ~5,000 CI/CD mins saved/mo',
      highlights: [
        'Designed and implemented a Kubernetes-wide database persistence strategy, ensuring seamless rollbacks across namespaces. Improved service reliability and reduced crash recovery time by 40%, minimizing operational downtime during cluster failures.',
        'Developed a high-frequency telemetry ingestion pipeline using Protobufs, improving data throughput by 200% and enabling near real-time drone telemetry processing. System scaled to support flight-critical data streams for autonomous decision-making.',
        'Monitored and maintained microservices across multiple Kubernetes clusters; deployed updates using Argo tools, Helm charts, kubectl, and k9s, ensuring high availability and streamlined operations.',
        'Updated GitLab pipelines to add unit tests, e2e tests, database backup jobs, and Helm chart updates to different types of git commit pipelines ensuring code quality.',
        'Set up self-hosted GitLab runner in our cluster, and tested then migrated several pipeline jobs to our self-hosted runner. Saving on average ~5,000 pipeline minutes per month. Enabled faster feedback cycles for our team of 10+ engineers.'
      ]
    },
    {
      id: 'skygrid-se1',
      company: 'SkyGrid',
      role: 'Software Engineer I',
      location: 'Austin, TX, USA',
      period: '08/2021 – 02/2024',
      metrics: '100+ features shipped · 20+ autonomous flights · 90%+ test coverage · DO-178C',
      highlights: [
        'Shipped 100+ product features across React and NestJS apps, driving performance improvements and supporting our company goal to create a safe and autonomous airspace.',
        'Partnered with QA and design teams to build demo systems used by enterprise partners, accelerating client buy-in and product validation cycles.',
        'Built and tested autonomous drone flight system in Python across 2 OEM platforms using SITL, HITL, and live-flight tests. Integrated flight software with full-stack React/NestJS web control panel, supporting 20+ autonomous flights used in demos for our parent company Boeing.',
        'Completed DO-178C training, gaining proficiency in developing safety-critical, certified software for aerospace applications.',
        'Increased test coverage to over 90% by implementing automated testing frameworks using Jest and Cypress. Reduced regression bugs by 30% and improved developer confidence in CI/CD releases.'
      ]
    },
    {
      id: 'capventure-web',
      company: 'CapVenture',
      role: 'Web Developer',
      location: 'Lahore, Pakistan',
      period: '01/2020 – 07/2020',
      metrics: '+40% client satisfaction · Responsive web deployments',
      highlights: [
        'Developed websites for MOCCA and Häagen-Dazs, using HTML, CSS, JavaScript, jQuery, PHP, and Bootstrap libraries, to increase awareness of the reopening of their branches and menu changes after the end of the coronavirus lockdown.',
        'Oversaw web platform testing, troubleshooting, and user sampling prior to live deployment.',
        'Managed website deployment and maintenance, including troubleshooting and performance optimization.',
        'Boosted client satisfaction by 40% through implementing responsive design techniques.'
      ]
    }
  ] as ExperienceItem[],
  keyEngineeringHighlights: [
    {
      title: 'Database Persistence Solution Development',
      summary:
        'Engineered and deployed a robust database persistence solution across Kubernetes clusters, substantially improving data integrity and increasing system reliability through seamless data persistence. Reduced downtime and enhanced operational stability in our 5 clusters.'
    },
    {
      title: 'Autonomous Drone Flight Demo',
      summary:
        'Developed, integrated, and validated autonomous drone software across multiple drone platforms using Python. Designed and executed a phased testing approach including software-in-the-loop, hardware-in-the-loop, and live-flight, culminating in 20+ fully autonomous flights.'
    },
    {
      title: 'Data Processing System',
      summary:
        'Built a scalable, high-throughput data processing pipeline leveraging Protobufs for backend integrations. Enhanced system capability to process high-frequency, flight-critical data streams in real-time, achieving a 200% increase in data processing speed.'
    }
  ],
  skills: [
    {
      index: '01',
      category: 'Languages',
      items: ['Python', 'TypeScript', 'JavaScript', 'C++', 'HTML']
    },
    {
      index: '02',
      category: 'Tools & Frameworks',
      items: [
        'ReactJS',
        'NestJS',
        'FastAPI',
        'Node.js',
        'Git',
        'Cypress',
        'Jest',
        'Mocha',
        'Python Behave',
        'Postman'
      ]
    },
    {
      index: '03',
      category: 'DevOps & Cloud-Native',
      items: [
        'Kubernetes',
        'Docker',
        'Helm',
        'kubectl',
        'k9s',
        'GitLab CI',
        'ArgoCD',
        'Argo Rollouts',
        'GCP',
        'Pulumi'
      ]
    }
  ],
  gameProjects: [
    {
      id: 'wordle',
      index: '01',
      title: 'Wordle Unlimited',
      subtitle: '5-Letter Lexicon Puzzle',
      inspiredBy: 'NYT Wordle',
      apisUsed: ['Datamuse Open API (api.datamuse.com)', 'Free Dictionary API (dictionaryapi.dev)'],
      techStack: ['React 19', 'TypeScript', 'Two-Pass Evaluation Engine', 'Web Audio API'],
      whyBuilt:
        'I was playing daily word games like Wordle regularly, but I was frustrated with hitting the 24-hour lockout after finishing a single word and not being able to keep playing. I built this unlimited version so you can immediately launch into a new word and keep your streak going for as long as you want.',
      howBuilt: [
        'Implemented a deterministic two-pass character evaluation algorithm in TypeScript that first locks exact positional matches (green) before accounting for misplaced duplicate letters (amber).',
        'Integrated the open Datamuse API to dynamically discover 5-letter English words and validate player guesses in real time.',
        'Connected the Free Dictionary API so that at the end of every round, players see the phonetic pronunciation, part of speech, and definition of the target word.',
        'Bound both physical keyboard listeners and an accessible on-screen QWERTY keyboard with persistent streak analytics in localStorage.'
      ],
      architectureSummary: 'Datamuse Word Discovery + Free Dictionary Lookup + 6x5 State Machine'
    },
    {
      id: 'flags',
      index: '02',
      title: 'Flag Blitz',
      subtitle: 'Sudden-Death Flag Streak',
      inspiredBy: 'Daily Flag Trivia Games',
      apisUsed: ['REST Countries v3.1 API (restcountries.com)', 'FlagCDN Open SVG Assets'],
      techStack: ['React 19', 'TypeScript', 'Sudden-Death State Machine', 'LocalStorage High Score'],
      whyBuilt:
        'I loved playing daily geography and flag quizzes, but hated being restricted to one flag a day when I was in a flow state. I built Flag Blitz as an endless sudden-death challenge where you can keep guessing flags back-to-back until you miss one, automatically recording your all-time high score.',
      howBuilt: [
        'Queries the REST Countries v3.1 API to hydrate 190+ sovereign nations along with their regions, capitals, populations, and official SVG flag assets via FlagCDN.',
        'Engineered dual input modes: a rapid 4-choice distractor generator and an instant autocomplete search bar.',
        'Built a sudden-death game loop that tracks consecutive correct answers in real time, persists personal best high scores in localStorage, and displays a country fact card upon game over.'
      ],
      architectureSummary: 'REST Countries v3.1 Hydration + Sudden-Death Streak Engine'
    },
    {
      id: 'silhouette',
      index: '03',
      title: 'GeoOutline',
      subtitle: 'Country Silhouette & Bearing',
      inspiredBy: 'Worldle',
      apisUsed: ['Natural Earth / World GeoJSON API', 'REST Countries Coordinate API'],
      techStack: ['React 19', 'TypeScript', 'SVG Polygon Projector', 'Haversine Geodesic Math'],
      whyBuilt:
        'While playing daily country silhouette games like Worldle, I was frustrated that I could only play a single country per day. I built GeoOutline so you get the full 6-guess geographical deduction loop—complete with distance and compass direction—and can immediately move onto another country right after.',
      howBuilt: [
        'Built a custom GeoJSON-to-SVG coordinate normalizer that projects raw latitude/longitude polygon rings into an isolated 200x200 vector viewport.',
        'Implemented the Haversine great-circle formula and spherical forward-azimuth trigonometry in TypeScript to compute exact distance in kilometers and 8-point compass bearings (N, NE, E, SE, S, SW, W, NW) from each guess to the target country.',
        'Calculates a 0%–100% proximity score relative to Earth’s antipodal maximum (~20,000 km) to guide players across their 6 attempts.'
      ],
      architectureSummary: 'GeoJSON Vector Normalization + Haversine Great-Circle Bearing Math'
    },
    {
      id: 'castchain',
      index: '04',
      title: 'CastChain',
      subtitle: '6-Degrees Movie-Actor Chain',
      inspiredBy: 'Typecasted.xyz / Six Degrees',
      apisUsed: ['TVMaze Open API', 'Wikipedia REST Summary API', 'Open Library API'],
      techStack: ['React 19', 'TypeScript', 'Bipartite Graph BFS Solver', 'Multi-Mode Path Generator'],
      whyBuilt:
        'After playing daily movie-actor connection games like Typecasted.xyz, I was frustrated that once you solved or exhausted your daily puzzle, you had to wait until tomorrow to test another path. I built CastChain so you can keep playing unlimited back-and-forth Actor ↔ Movie chains continuously.',
      howBuilt: [
        'Modeled a bipartite graph of actors and films supporting Actor ↔ Actor, Actor → Movie, and Movie → Actor puzzles, verified via Breadth-First Search (BFS) to be solvable in at most 6 guesses.',
        'Enforces the alternating Actor ↔ Movie rule with target Par 6 tracking, automatically completing the final link when you land on a co-star or film connected to the destination.',
        'Pulls live actor biographies, thumbnails, and production summaries from the Wikipedia REST API, TVMaze Open API, and Open Library API, and reveals the shortest mathematical path at the end of each round.'
      ],
      architectureSummary: 'Bipartite Graph BFS Shortest-Path Solver + Wikipedia & TVMaze Open APIs'
    }
  ] as GameProjectItem[]
};
