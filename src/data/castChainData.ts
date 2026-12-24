// Open APIs & Datasets integrated for CastChain (6-Degrees Movie-Actor Connection Game):
// 1. Open Wikipedia Multi-Decade Movie & Cast JSON Database (1970s–2020s, 12,000+ movies & 30,000+ cast members):
//    https://raw.githubusercontent.com/prust/wikipedia-movie-data/master/movies-{decade}.json
// 2. Wikipedia REST Summary API (posters & actor photos): https://en.wikipedia.org/api/rest_v1/page/summary/{title}
// 3. Wikipedia MediaWiki Search & Redirect-Aware Cast Extract API: https://en.wikipedia.org/w/api.php?origin=*
// 4. TVMaze Open API: https://api.tvmaze.com/search/people?q={query} & /search/shows?q={query}

export interface ActorNode {
  id: string;
  name: string;
  normName: string;
  wikiSlug: string;
  knownFor: string;
  movieIds: string[];
  thumbnailUrl?: string;
  isDynamic?: boolean;
}

export interface MovieNode {
  id: string;
  title: string;
  normTitle: string;
  year: number;
  director: string;
  wikiSlug: string;
  actorIds: string[];
  thumbnailUrl?: string;
  isDynamic?: boolean;
}

export interface ChainEndpoint {
  type: 'actor' | 'movie';
  id: string;
  label: string;
  sublabel: string;
  wikiSlug: string;
  thumbnailUrl?: string;
}

export type PuzzleMode = 'actor_actor' | 'actor_movie' | 'movie_actor';

export interface ChainPuzzle {
  id: string;
  mode: PuzzleMode;
  modeLabel: string;
  startNode: ChainEndpoint;
  targetNode: ChainEndpoint;
  shortestPath: {
    type: 'actor' | 'movie';
    id: string;
    label: string;
    sublabel: string;
  }[];
  degrees: number;
}

export interface WikiMetadata {
  title: string;
  extract: string;
  thumbnailUrl?: string;
  source: string;
}

export function normalizeSearchText(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`.-]/g, '')
    .replace(/\s+/g, ' ');
}

export function toActorId(name: string): string {
  return (
    'a_' +
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
  );
}

export function toMovieId(title: string, year?: number): string {
  const slug = title
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return year ? `m_${slug}_${year}` : `m_${slug}`;
}

// Seed tuple: [id, title, year, director, wikiSlug, castNames[]]
type SeedMovie = [string, string, number, string, string, string[]];

const SEED_MOVIES: SeedMovie[] = [
  // Christopher Nolan Films
  [
    'm_oppenheimer',
    'Oppenheimer',
    2023,
    'Christopher Nolan',
    'Oppenheimer_(film)',
    [
      'Cillian Murphy',
      'Emily Blunt',
      'Matt Damon',
      'Robert Downey Jr.',
      'Florence Pugh',
      'Josh Hartnett',
      'Casey Affleck',
      'Rami Malek',
      'Kenneth Branagh',
      'Benny Safdie',
      'Jason Clarke',
      'David Krumholtz',
      'Alden Ehrenreich',
      'Dane DeHaan',
      'Jack Quaid',
      'Matthew Modine',
      'Gary Oldman'
    ]
  ],
  [
    'm_inception',
    'Inception',
    2010,
    'Christopher Nolan',
    'Inception',
    [
      'Leonardo DiCaprio',
      'Joseph Gordon-Levitt',
      'Elliot Page',
      'Tom Hardy',
      'Ken Watanabe',
      'Dileep Rao',
      'Cillian Murphy',
      'Tom Berenger',
      'Marion Cotillard',
      'Pete Postlethwaite',
      'Michael Caine',
      'Lukas Haas'
    ]
  ],
  [
    'm_interstellar',
    'Interstellar',
    2014,
    'Christopher Nolan',
    'Interstellar_(film)',
    [
      'Matthew McConaughey',
      'Anne Hathaway',
      'Jessica Chastain',
      'Bill Irwin',
      'Ellen Burstyn',
      'Michael Caine',
      'Matt Damon',
      'Casey Affleck',
      'Timothée Chalamet',
      'Mackenzie Foy',
      'John Lithgow',
      'Topher Grace',
      'David Oyelowo',
      'Wes Bentley'
    ]
  ],
  [
    'm_dark_knight',
    'The Dark Knight',
    2008,
    'Christopher Nolan',
    'The_Dark_Knight',
    [
      'Christian Bale',
      'Heath Ledger',
      'Aaron Eckhart',
      'Michael Caine',
      'Maggie Gyllenhaal',
      'Gary Oldman',
      'Morgan Freeman',
      'Cillian Murphy',
      'Eric Roberts',
      'Anthony Michael Hall',
      'William Fichtner',
      'David Dastmalchian'
    ]
  ],
  [
    'm_dark_knight_rises',
    'The Dark Knight Rises',
    2012,
    'Christopher Nolan',
    'The_Dark_Knight_Rises',
    [
      'Christian Bale',
      'Tom Hardy',
      'Anne Hathaway',
      'Gary Oldman',
      'Joseph Gordon-Levitt',
      'Marion Cotillard',
      'Morgan Freeman',
      'Michael Caine',
      'Matthew Modine',
      'Ben Mendelsohn',
      'Cillian Murphy',
      'Juno Temple',
      'Liam Neeson'
    ]
  ],
  [
    'm_batman_begins',
    'Batman Begins',
    2005,
    'Christopher Nolan',
    'Batman_Begins',
    [
      'Christian Bale',
      'Michael Caine',
      'Liam Neeson',
      'Katie Holmes',
      'Gary Oldman',
      'Cillian Murphy',
      'Tom Wilkinson',
      'Rutger Hauer',
      'Ken Watanabe',
      'Morgan Freeman'
    ]
  ],
  [
    'm_prestige',
    'The Prestige',
    2006,
    'Christopher Nolan',
    'The_Prestige_(film)',
    [
      'Hugh Jackman',
      'Christian Bale',
      'Michael Caine',
      'Scarlett Johansson',
      'Rebecca Hall',
      'Andy Serkis',
      'David Bowie',
      'Piper Perabo'
    ]
  ],
  [
    'm_dunkirk',
    'Dunkirk',
    2017,
    'Christopher Nolan',
    'Dunkirk_(2017_film)',
    [
      'Fionn Whitehead',
      'Barry Keoghan',
      'Mark Rylance',
      'Tom Hardy',
      'Cillian Murphy',
      'Jack Lowden',
      'Kenneth Branagh',
      'Harry Styles',
      'Aneurin Barnard'
    ]
  ],
  [
    'm_tenet',
    'Tenet',
    2020,
    'Christopher Nolan',
    'Tenet_(film)',
    [
      'John David Washington',
      'Robert Pattinson',
      'Elizabeth Debicki',
      'Dimple Kapadia',
      'Michael Caine',
      'Kenneth Branagh',
      'Aaron Taylor-Johnson',
      'Clémence Poésy',
      'Himesh Patel'
    ]
  ],
  [
    'm_memento',
    'Memento',
    2000,
    'Christopher Nolan',
    'Memento_(film)',
    ['Guy Pearce', 'Carrie-Anne Moss', 'Joe Pantoliano', 'Stephen Tobolowsky', 'Mark Boone Junior']
  ],

  // Denis Villeneuve Films
  [
    'm_dune_1',
    'Dune',
    2021,
    'Denis Villeneuve',
    'Dune_(2021_film)',
    [
      'Timothée Chalamet',
      'Rebecca Ferguson',
      'Oscar Isaac',
      'Josh Brolin',
      'Stellan Skarsgård',
      'Dave Bautista',
      'Zendaya',
      'Javier Bardem',
      'Jason Momoa',
      'Charlotte Rampling',
      'David Dastmalchian',
      'Sharon Duncan-Brewster',
      'Stephen McKinley Henderson'
    ]
  ],
  [
    'm_dune_2',
    'Dune: Part Two',
    2024,
    'Denis Villeneuve',
    'Dune:_Part_Two',
    [
      'Timothée Chalamet',
      'Zendaya',
      'Rebecca Ferguson',
      'Josh Brolin',
      'Austin Butler',
      'Florence Pugh',
      'Dave Bautista',
      'Christopher Walken',
      'Léa Seydoux',
      'Stellan Skarsgård',
      'Charlotte Rampling',
      'Javier Bardem',
      'Anya Taylor-Joy'
    ]
  ],
  [
    'm_blade_runner_2049',
    'Blade Runner 2049',
    2017,
    'Denis Villeneuve',
    'Blade_Runner_2049',
    [
      'Ryan Gosling',
      'Harrison Ford',
      'Ana de Armas',
      'Sylvia Hoeks',
      'Robin Wright',
      'Mackenzie Davis',
      'Carla Juri',
      'Lennie James',
      'Dave Bautista',
      'Jared Leto',
      'Barkhad Abdi',
      'David Dastmalchian'
    ]
  ],
  [
    'm_arrival',
    'Arrival',
    2016,
    'Denis Villeneuve',
    'Arrival_(film)',
    ['Amy Adams', 'Jeremy Renner', 'Forest Whitaker', 'Michael Stuhlbarg', 'Tzi Ma']
  ],
  [
    'm_prisoners',
    'Prisoners',
    2013,
    'Denis Villeneuve',
    'Prisoners_(2013_film)',
    [
      'Hugh Jackman',
      'Jake Gyllenhaal',
      'Viola Davis',
      'Maria Bello',
      'Terrence Howard',
      'Melissa Leo',
      'Paul Dano',
      'David Dastmalchian'
    ]
  ],
  [
    'm_sicario',
    'Sicario',
    2015,
    'Denis Villeneuve',
    'Sicario_(2015_film)',
    [
      'Emily Blunt',
      'Benicio del Toro',
      'Josh Brolin',
      'Victor Garber',
      'Jon Bernthal',
      'Daniel Kaluuya',
      'Jeffrey Donovan'
    ]
  ],

  // Marvel / Superhero Blockbusters
  [
    'm_avengers_endgame',
    'Avengers: Endgame',
    2019,
    'Anthony & Joe Russo',
    'Avengers:_Endgame',
    [
      'Robert Downey Jr.',
      'Chris Evans',
      'Mark Ruffalo',
      'Chris Hemsworth',
      'Scarlett Johansson',
      'Jeremy Renner',
      'Don Cheadle',
      'Paul Rudd',
      'Brie Larson',
      'Karen Gillan',
      'Danai Gurira',
      'Bradley Cooper',
      'Josh Brolin',
      'Benedict Cumberbatch',
      'Chadwick Boseman',
      'Tom Holland',
      'Zoe Saldaña',
      'Elizabeth Olsen',
      'Anthony Mackie',
      'Sebastian Stan',
      'Tom Hiddleston',
      'Chris Pratt',
      'Dave Bautista',
      'Vin Diesel',
      'Samuel L. Jackson',
      'Gwyneth Paltrow',
      'Natalie Portman',
      'Tilda Swinton',
      'Michael Douglas',
      'Michelle Pfeiffer',
      'Marisa Tomei',
      'Taika Waititi',
      'Angela Bassett',
      'Robert Redford'
    ]
  ],
  [
    'm_avengers_infinity_war',
    'Avengers: Infinity War',
    2018,
    'Anthony & Joe Russo',
    'Avengers:_Infinity_War',
    [
      'Robert Downey Jr.',
      'Chris Hemsworth',
      'Mark Ruffalo',
      'Chris Evans',
      'Scarlett Johansson',
      'Benedict Cumberbatch',
      'Don Cheadle',
      'Tom Holland',
      'Chadwick Boseman',
      'Paul Bettany',
      'Elizabeth Olsen',
      'Anthony Mackie',
      'Sebastian Stan',
      'Danai Gurira',
      'Letitia Wright',
      'Dave Bautista',
      'Zoe Saldaña',
      'Josh Brolin',
      'Chris Pratt',
      'Tom Hiddleston',
      'Idris Elba',
      'Peter Dinklage',
      'Benedict Wong',
      'Bradley Cooper',
      'Vin Diesel',
      'Gwyneth Paltrow',
      'Benicio del Toro',
      'Samuel L. Jackson'
    ]
  ],
  [
    'm_civil_war_marvel',
    'Captain America: Civil War',
    2016,
    'Anthony & Joe Russo',
    'Captain_America:_Civil_War',
    [
      'Chris Evans',
      'Robert Downey Jr.',
      'Scarlett Johansson',
      'Sebastian Stan',
      'Anthony Mackie',
      'Don Cheadle',
      'Jeremy Renner',
      'Chadwick Boseman',
      'Paul Bettany',
      'Elizabeth Olsen',
      'Paul Rudd',
      'Emily VanCamp',
      'Tom Holland',
      'Frank Grillo',
      'Martin Freeman',
      'William Hurt',
      'Daniel Brühl',
      'Marisa Tomei'
    ]
  ],
  [
    'm_spiderman_nwh',
    'Spider-Man: No Way Home',
    2021,
    'Jon Watts',
    'Spider-Man:_No_Way_Home',
    [
      'Tom Holland',
      'Zendaya',
      'Benedict Cumberbatch',
      'Jacob Batalon',
      'Jon Favreau',
      'Jamie Foxx',
      'Willem Dafoe',
      'Alfred Molina',
      'Benedict Wong',
      'Marisa Tomei',
      'Andrew Garfield',
      'Tobey Maguire',
      'J.K. Simmons',
      'Charlie Cox',
      'Tom Hardy'
    ]
  ],
  [
    'm_black_panther',
    'Black Panther',
    2018,
    'Ryan Coogler',
    'Black_Panther_(film)',
    [
      'Chadwick Boseman',
      'Michael B. Jordan',
      "Lupita Nyong'o",
      'Danai Gurira',
      'Martin Freeman',
      'Daniel Kaluuya',
      'Letitia Wright',
      'Winston Duke',
      'Angela Bassett',
      'Forest Whitaker',
      'Andy Serkis',
      'Sterling K. Brown'
    ]
  ],
  [
    'm_thor_ragnarok',
    'Thor: Ragnarok',
    2017,
    'Taika Waititi',
    'Thor:_Ragnarok',
    [
      'Chris Hemsworth',
      'Tom Hiddleston',
      'Cate Blanchett',
      'Idris Elba',
      'Jeff Goldblum',
      'Tessa Thompson',
      'Karl Urban',
      'Mark Ruffalo',
      'Anthony Hopkins',
      'Benedict Cumberbatch',
      'Taika Waititi',
      'Matt Damon',
      'Sam Neill'
    ]
  ],
  [
    'm_guardians_galaxy',
    'Guardians of the Galaxy',
    2014,
    'James Gunn',
    'Guardians_of_the_Galaxy_(film)',
    [
      'Chris Pratt',
      'Zoe Saldaña',
      'Dave Bautista',
      'Vin Diesel',
      'Bradley Cooper',
      'Lee Pace',
      'Michael Rooker',
      'Karen Gillan',
      'Djimon Hounsou',
      'John C. Reilly',
      'Glenn Close',
      'Benicio del Toro',
      'Josh Brolin'
    ]
  ],
  [
    'm_deadpool_wolverine',
    'Deadpool & Wolverine',
    2024,
    'Shawn Levy',
    'Deadpool_%26_Wolverine',
    [
      'Ryan Reynolds',
      'Hugh Jackman',
      'Emma Corrin',
      'Morena Baccarin',
      'Matthew Macfadyen',
      'Jon Favreau',
      'Chris Evans',
      'Jennifer Garner',
      'Wesley Snipes',
      'Channing Tatum',
      'Dafne Keen',
      'Henry Cavill'
    ]
  ],
  [
    'm_logan',
    'Logan',
    2017,
    'James Mangold',
    'Logan_(film)',
    ['Hugh Jackman', 'Patrick Stewart', 'Richard E. Grant', 'Boyd Holbrook', 'Stephen Merchant', 'Dafne Keen']
  ],
  [
    'm_xmen_dofp',
    'X-Men: Days of Future Past',
    2014,
    'Bryan Singer',
    'X-Men:_Days_of_Future_Past',
    [
      'Hugh Jackman',
      'James McAvoy',
      'Michael Fassbender',
      'Jennifer Lawrence',
      'Halle Berry',
      'Anna Paquin',
      'Elliot Page',
      'Peter Dinklage',
      'Ian McKellen',
      'Patrick Stewart',
      'Nicholas Hoult',
      'Evan Peters'
    ]
  ],
  [
    'm_xmen_first_class',
    'X-Men: First Class',
    2011,
    'Matthew Vaughn',
    'X-Men:_First_Class',
    [
      'James McAvoy',
      'Michael Fassbender',
      'Rose Byrne',
      'Jennifer Lawrence',
      'January Jones',
      'Oliver Platt',
      'Kevin Bacon',
      'Nicholas Hoult',
      'Zoë Kravitz',
      'Caleb Landry Jones',
      'Hugh Jackman'
    ]
  ],
  [
    'm_the_batman',
    'The Batman',
    2022,
    'Matt Reeves',
    'The_Batman_(film)',
    [
      'Robert Pattinson',
      'Zoë Kravitz',
      'Paul Dano',
      'Jeffrey Wright',
      'John Turturro',
      'Peter Sarsgaard',
      'Andy Serkis',
      'Colin Farrell',
      'Barry Keoghan'
    ]
  ],
  [
    'm_joker',
    'Joker',
    2019,
    'Todd Phillips',
    'Joker_(2019_film)',
    [
      'Joaquin Phoenix',
      'Robert De Niro',
      'Zazie Beetz',
      'Frances Conroy',
      'Brett Cullen',
      'Shea Whigham',
      'Brian Tyree Henry'
    ]
  ],
  [
    'm_the_suicide_squad',
    'The Suicide Squad',
    2021,
    'James Gunn',
    'The_Suicide_Squad_(film)',
    [
      'Margot Robbie',
      'Idris Elba',
      'John Cena',
      'Joel Kinnaman',
      'Sylvester Stallone',
      'Viola Davis',
      'David Dastmalchian',
      'Daniela Melchior',
      'Michael Rooker',
      'Nathan Fillion',
      'Pete Davidson',
      'Taika Waititi'
    ]
  ],

  // Greta Gerwig / Recent Acclaimed Films
  [
    'm_barbie',
    'Barbie',
    2023,
    'Greta Gerwig',
    'Barbie_(film)',
    [
      'Margot Robbie',
      'Ryan Gosling',
      'America Ferrera',
      'Kate McKinnon',
      'Issa Rae',
      'Rhea Perlman',
      'Will Ferrell',
      'Simu Liu',
      'Michael Cera',
      'Ariana Greenblatt',
      'Helen Mirren',
      'Emma Mackey',
      'Kingsley Ben-Adir',
      'Ncuti Gatwa',
      'John Cena'
    ]
  ],
  [
    'm_little_women',
    'Little Women',
    2019,
    'Greta Gerwig',
    'Little_Women_(2019_film)',
    [
      'Saoirse Ronan',
      'Emma Watson',
      'Florence Pugh',
      'Eliza Scanlen',
      'Laura Dern',
      'Timothée Chalamet',
      'Meryl Streep',
      'Tracy Letts',
      'Bob Odenkirk',
      'James Norton',
      'Louis Garrel',
      'Chris Cooper'
    ]
  ],
  [
    'm_lady_bird',
    'Lady Bird',
    2017,
    'Greta Gerwig',
    'Lady_Bird_(film)',
    [
      'Saoirse Ronan',
      'Laurie Metcalf',
      'Tracy Letts',
      'Lucas Hedges',
      'Timothée Chalamet',
      'Beanie Feldstein',
      'Stephen McKinley Henderson',
      'Lois Smith'
    ]
  ],

  // Martin Scorsese Films
  [
    'm_wolf_wall_street',
    'The Wolf of Wall Street',
    2013,
    'Martin Scorsese',
    'The_Wolf_of_Wall_Street_(2013_film)',
    [
      'Leonardo DiCaprio',
      'Jonah Hill',
      'Margot Robbie',
      'Matthew McConaughey',
      'Kyle Chandler',
      'Rob Reiner',
      'Jon Bernthal',
      'Jon Favreau',
      'Jean Dujardin',
      'Cristin Milioti',
      'Shea Whigham'
    ]
  ],
  [
    'm_departed',
    'The Departed',
    2006,
    'Martin Scorsese',
    'The_Departed',
    [
      'Leonardo DiCaprio',
      'Matt Damon',
      'Jack Nicholson',
      'Mark Wahlberg',
      'Martin Sheen',
      'Ray Winstone',
      'Vera Farmiga',
      'Alec Baldwin',
      'Anthony Anderson'
    ]
  ],
  [
    'm_shutter_island',
    'Shutter Island',
    2010,
    'Martin Scorsese',
    'Shutter_Island_(film)',
    [
      'Leonardo DiCaprio',
      'Mark Ruffalo',
      'Ben Kingsley',
      'Michelle Williams',
      'Emily Mortimer',
      'Patricia Clarkson',
      'Max von Sydow',
      'Jackie Earle Haley',
      'Ted Levine',
      'John Carroll Lynch'
    ]
  ],
  [
    'm_goodfellas',
    'Goodfellas',
    1990,
    'Martin Scorsese',
    'Goodfellas',
    [
      'Robert De Niro',
      'Ray Liotta',
      'Joe Pesci',
      'Lorraine Bracco',
      'Paul Sorvino',
      'Frank Vincent',
      'Michael Imperioli',
      'Samuel L. Jackson',
      'Debi Mazar'
    ]
  ],
  [
    'm_casino',
    'Casino',
    1995,
    'Martin Scorsese',
    'Casino_(1995_film)',
    ['Robert De Niro', 'Sharon Stone', 'Joe Pesci', 'James Woods', 'Don Rickles', 'Kevin Pollak', 'Frank Vincent']
  ],
  [
    'm_taxi_driver',
    'Taxi Driver',
    1976,
    'Martin Scorsese',
    'Taxi_Driver',
    ['Robert De Niro', 'Jodie Foster', 'Cybill Shepherd', 'Harvey Keitel', 'Albert Brooks', 'Peter Boyle']
  ],
  [
    'm_irishman',
    'The Irishman',
    2019,
    'Martin Scorsese',
    'The_Irishman',
    [
      'Robert De Niro',
      'Al Pacino',
      'Joe Pesci',
      'Ray Romano',
      'Bobby Cannavale',
      'Anna Paquin',
      'Stephen Graham',
      'Harvey Keitel',
      'Jesse Plemons'
    ]
  ],
  [
    'm_killers_flower_moon',
    'Killers of the Flower Moon',
    2023,
    'Martin Scorsese',
    'Killers_of_the_Flower_Moon_(film)',
    [
      'Leonardo DiCaprio',
      'Robert De Niro',
      'Lily Gladstone',
      'Jesse Plemons',
      'Tantoo Cardinal',
      'John Lithgow',
      'Brendan Fraser',
      'Cara Jade Myers'
    ]
  ],
  [
    'm_gangs_new_york',
    'Gangs of New York',
    2002,
    'Martin Scorsese',
    'Gangs_of_New_York',
    [
      'Leonardo DiCaprio',
      'Daniel Day-Lewis',
      'Cameron Diaz',
      'Jim Broadbent',
      'John C. Reilly',
      'Henry Thomas',
      'Lukas Haas',
      'Stephen Graham',
      'Brendan Gleeson',
      'Liam Neeson'
    ]
  ],
  [
    'm_aviator',
    'The Aviator',
    2004,
    'Martin Scorsese',
    'The_Aviator_(2004_film)',
    [
      'Leonardo DiCaprio',
      'Cate Blanchett',
      'Kate Beckinsale',
      'John C. Reilly',
      'Alec Baldwin',
      'Alan Alda',
      'Ian Holm',
      'Danny Huston',
      'Jude Law',
      'Willem Dafoe'
    ]
  ],

  // Quentin Tarantino Films
  [
    'm_once_upon_hollywood',
    'Once Upon a Time in Hollywood',
    2019,
    'Quentin Tarantino',
    'Once_Upon_a_Time_in_Hollywood',
    [
      'Leonardo DiCaprio',
      'Brad Pitt',
      'Margot Robbie',
      'Emile Hirsch',
      'Margaret Qualley',
      'Timothy Olyphant',
      'Austin Butler',
      'Dakota Fanning',
      'Bruce Dern',
      'Al Pacino',
      'Kurt Russell',
      'Maya Hawke',
      'Sydney Sweeney',
      'Mikey Madison',
      'Damian Lewis',
      'Luke Perry',
      'Michael Madsen'
    ]
  ],
  [
    'm_pulp_fiction',
    'Pulp Fiction',
    1994,
    'Quentin Tarantino',
    'Pulp_Fiction',
    [
      'John Travolta',
      'Samuel L. Jackson',
      'Uma Thurman',
      'Harvey Keitel',
      'Tim Roth',
      'Amanda Plummer',
      'Maria de Medeiros',
      'Ving Rhames',
      'Eric Stoltz',
      'Rosanna Arquette',
      'Christopher Walken',
      'Bruce Willis',
      'Steve Buscemi'
    ]
  ],
  [
    'm_reservoir_dogs',
    'Reservoir Dogs',
    1992,
    'Quentin Tarantino',
    'Reservoir_Dogs',
    ['Harvey Keitel', 'Tim Roth', 'Chris Penn', 'Steve Buscemi', 'Lawrence Tierney', 'Michael Madsen', 'Quentin Tarantino']
  ],
  [
    'm_kill_bill_1',
    'Kill Bill: Volume 1',
    2003,
    'Quentin Tarantino',
    'Kill_Bill:_Volume_1',
    ['Uma Thurman', 'Lucy Liu', 'Vivica A. Fox', 'Daryl Hannah', 'David Carradine', 'Michael Madsen', 'Julie Dreyfus', 'Sonny Chiba']
  ],
  [
    'm_inglourious_basterds',
    'Inglourious Basterds',
    2009,
    'Quentin Tarantino',
    'Inglourious_Basterds',
    [
      'Brad Pitt',
      'Christoph Waltz',
      'Mélanie Laurent',
      'Eli Roth',
      'Michael Fassbender',
      'Diane Kruger',
      'Daniel Brühl',
      'Til Schweiger',
      'B.J. Novak',
      'Mike Myers',
      'Léa Seydoux'
    ]
  ],
  [
    'm_django_unchained',
    'Django Unchained',
    2012,
    'Quentin Tarantino',
    'Django_Unchained',
    [
      'Jamie Foxx',
      'Christoph Waltz',
      'Leonardo DiCaprio',
      'Kerry Washington',
      'Samuel L. Jackson',
      'Walton Goggins',
      'Dennis Christopher',
      'James Remar',
      'Don Johnson',
      'Jonah Hill',
      'Bruce Dern'
    ]
  ],
  [
    'm_hateful_eight',
    'The Hateful Eight',
    2015,
    'Quentin Tarantino',
    'The_Hateful_Eight',
    [
      'Samuel L. Jackson',
      'Kurt Russell',
      'Jennifer Jason Leigh',
      'Walton Goggins',
      'Demián Bichir',
      'Tim Roth',
      'Michael Madsen',
      'Bruce Dern',
      'Channing Tatum'
    ]
  ],

  // Damien Chazelle / Yorgos Lanthimos / Wes Anderson
  [
    'm_la_la_land',
    'La La Land',
    2016,
    'Damien Chazelle',
    'La_La_Land',
    ['Ryan Gosling', 'Emma Stone', 'John Legend', 'Rosemarie DeWitt', 'Finn Wittrock', 'J.K. Simmons', 'Sonoya Mizuno']
  ],
  [
    'm_whiplash',
    'Whiplash',
    2014,
    'Damien Chazelle',
    'Whiplash_(2014_film)',
    ['Miles Teller', 'J.K. Simmons', 'Paul Reiser', 'Melissa Benoist', 'Austin Stowell']
  ],
  [
    'm_babylon',
    'Babylon',
    2022,
    'Damien Chazelle',
    'Babylon_(2022_film)',
    [
      'Brad Pitt',
      'Margot Robbie',
      'Diego Calva',
      'Jean Smart',
      'Jovan Adepo',
      'Li Jun Li',
      'Tobey Maguire',
      'Olivia Wilde',
      'Samara Weaving',
      'Katherine Waterston',
      'Eric Roberts'
    ]
  ],
  [
    'm_poor_things',
    'Poor Things',
    2023,
    'Yorgos Lanthimos',
    'Poor_Things_(film)',
    [
      'Emma Stone',
      'Mark Ruffalo',
      'Willem Dafoe',
      'Ramy Youssef',
      'Christopher Abbott',
      'Jerrod Carmichael',
      'Margaret Qualley',
      'Kathryn Hunter'
    ]
  ],
  [
    'm_the_favourite',
    'The Favourite',
    2018,
    'Yorgos Lanthimos',
    'The_Favourite',
    ['Olivia Colman', 'Emma Stone', 'Rachel Weisz', 'Nicholas Hoult', 'Joe Alwyn', 'Mark Gatiss']
  ],
  [
    'm_grand_budapest',
    'The Grand Budapest Hotel',
    2014,
    'Wes Anderson',
    'The_Grand_Budapest_Hotel',
    [
      'Ralph Fiennes',
      'F. Murray Abraham',
      'Mathieu Amalric',
      'Adrien Brody',
      'Willem Dafoe',
      'Jeff Goldblum',
      'Harvey Keitel',
      'Jude Law',
      'Bill Murray',
      'Edward Norton',
      'Saoirse Ronan',
      'Jason Schwartzman',
      'Léa Seydoux',
      'Tilda Swinton',
      'Tom Wilkinson',
      'Owen Wilson',
      'Tony Revolori'
    ]
  ],
  [
    'm_asteroid_city',
    'Asteroid City',
    2023,
    'Wes Anderson',
    'Asteroid_City',
    [
      'Jason Schwartzman',
      'Scarlett Johansson',
      'Tom Hanks',
      'Jeffrey Wright',
      'Tilda Swinton',
      'Bryan Cranston',
      'Edward Norton',
      'Adrien Brody',
      'Liev Schreiber',
      'Hope Davis',
      'Maya Hawke',
      'Steve Carell',
      'Matt Dillon',
      'Hong Chau',
      'Willem Dafoe',
      'Margot Robbie',
      'Jeff Goldblum'
    ]
  ],
  [
    'm_royal_tenenbaums',
    'The Royal Tenenbaums',
    2001,
    'Wes Anderson',
    'The_Royal_Tenenbaums',
    [
      'Gene Hackman',
      'Anjelica Huston',
      'Ben Stiller',
      'Gwyneth Paltrow',
      'Luke Wilson',
      'Owen Wilson',
      'Bill Murray',
      'Danny Glover',
      'Seymour Cassel'
    ]
  ],

  // David Fincher Films
  [
    'm_fight_club',
    'Fight Club',
    1999,
    'David Fincher',
    'Fight_Club',
    ['Brad Pitt', 'Edward Norton', 'Helena Bonham Carter', 'Meat Loaf', 'Jared Leto', 'Zach Grenier', 'Holt McCallany']
  ],
  [
    'm_seven',
    'Se7en',
    1995,
    'David Fincher',
    'Seven_(1995_film)',
    ['Brad Pitt', 'Morgan Freeman', 'Gwyneth Paltrow', 'Kevin Spacey', 'R. Lee Ermey', 'Richard Roundtree']
  ],
  [
    'm_social_network',
    'The Social Network',
    2010,
    'David Fincher',
    'The_Social_Network',
    [
      'Jesse Eisenberg',
      'Andrew Garfield',
      'Justin Timberlake',
      'Armie Hammer',
      'Max Minghella',
      'Rooney Mara',
      'Brenda Song',
      'Rashida Jones',
      'Joseph Mazzello',
      'Dakota Johnson'
    ]
  ],
  [
    'm_zodiac',
    'Zodiac',
    2007,
    'David Fincher',
    'Zodiac_(film)',
    [
      'Jake Gyllenhaal',
      'Mark Ruffalo',
      'Robert Downey Jr.',
      'Anthony Edwards',
      'Brian Cox',
      'Elias Koteas',
      'Donal Logue',
      'John Carroll Lynch',
      'Dermot Mulroney',
      'Chloë Sevigny'
    ]
  ],
  [
    'm_gone_girl',
    'Gone Girl',
    2014,
    'David Fincher',
    'Gone_Girl_(film)',
    [
      'Ben Affleck',
      'Rosamund Pike',
      'Neil Patrick Harris',
      'Tyler Perry',
      'Carrie Coon',
      'Kim Dickens',
      'Patrick Fugit',
      'Emily Ratajkowski',
      'Scoot McNairy'
    ]
  ],

  // Ridley Scott / Soderbergh / Mystery / Ensemble
  [
    'm_martian',
    'The Martian',
    2015,
    'Ridley Scott',
    'The_Martian_(film)',
    [
      'Matt Damon',
      'Jessica Chastain',
      'Kristen Wiig',
      'Jeff Daniels',
      'Michael Peña',
      'Kate Mara',
      'Sean Bean',
      'Sebastian Stan',
      'Aksel Hennie',
      'Chiwetel Ejiofor',
      'Benedict Wong',
      'Donald Glover',
      'Mackenzie Davis'
    ]
  ],
  [
    'm_gladiator',
    'Gladiator',
    2000,
    'Ridley Scott',
    'Gladiator_(2000_film)',
    [
      'Russell Crowe',
      'Joaquin Phoenix',
      'Connie Nielsen',
      'Oliver Reed',
      'Richard Harris',
      'Derek Jacobi',
      'Djimon Hounsou'
    ]
  ],
  [
    'm_gladiator_2',
    'Gladiator II',
    2024,
    'Ridley Scott',
    'Gladiator_II',
    [
      'Paul Mescal',
      'Pedro Pascal',
      'Connie Nielsen',
      'Denzel Washington',
      'Joseph Quinn',
      'Fred Hechinger',
      'Derek Jacobi'
    ]
  ],
  [
    'm_alien',
    'Alien',
    1979,
    'Ridley Scott',
    'Alien_(film)',
    ['Sigourney Weaver', 'Tom Skerritt', 'Veronica Cartwright', 'Harry Dean Stanton', 'John Hurt', 'Ian Holm', 'Yaphet Kotto']
  ],
  [
    'm_blade_runner',
    'Blade Runner',
    1982,
    'Ridley Scott',
    'Blade_Runner',
    ['Harrison Ford', 'Rutger Hauer', 'Sean Young', 'Edward James Olmos', 'Daryl Hannah', 'M. Emmet Walsh']
  ],
  [
    'm_oceans_eleven',
    "Ocean's Eleven",
    2001,
    'Steven Soderbergh',
    "Ocean's_Eleven",
    [
      'George Clooney',
      'Brad Pitt',
      'Matt Damon',
      'Andy García',
      'Julia Roberts',
      'Don Cheadle',
      'Casey Affleck',
      'Scott Caan',
      'Bernie Mac',
      'Elliott Gould',
      'Carl Reiner'
    ]
  ],
  [
    'm_oceans_twelve',
    "Ocean's Twelve",
    2004,
    'Steven Soderbergh',
    "Ocean's_Twelve",
    [
      'George Clooney',
      'Brad Pitt',
      'Matt Damon',
      'Catherine Zeta-Jones',
      'Andy García',
      'Don Cheadle',
      'Bernie Mac',
      'Julia Roberts',
      'Casey Affleck',
      'Vincent Cassel',
      'Bruce Willis'
    ]
  ],
  [
    'm_oceans_eight',
    "Ocean's 8",
    2018,
    'Gary Ross',
    "Ocean's_8",
    [
      'Sandra Bullock',
      'Cate Blanchett',
      'Anne Hathaway',
      'Mindy Kaling',
      'Sarah Paulson',
      'Awkwafina',
      'Rihanna',
      'Helena Bonham Carter',
      'Richard Armitage',
      'James Corden',
      'Dakota Fanning'
    ]
  ],
  [
    'm_contagion',
    'Contagion',
    2011,
    'Steven Soderbergh',
    'Contagion_(2011_film)',
    [
      'Marion Cotillard',
      'Matt Damon',
      'Laurence Fishburne',
      'Jude Law',
      'Gwyneth Paltrow',
      'Kate Winslet',
      'Bryan Cranston',
      'Jennifer Ehle',
      'Elliott Gould'
    ]
  ],
  [
    'm_bullet_train',
    'Bullet Train',
    2022,
    'David Leitch',
    'Bullet_Train_(film)',
    [
      'Brad Pitt',
      'Joey King',
      'Aaron Taylor-Johnson',
      'Brian Tyree Henry',
      'Andrew Koji',
      'Hiroyuki Sanada',
      'Michael Shannon',
      'Zazie Beetz',
      'Sandra Bullock',
      'Logan Lerman',
      'Channing Tatum',
      'Ryan Reynolds'
    ]
  ],
  [
    'm_fall_guy',
    'The Fall Guy',
    2024,
    'David Leitch',
    'The_Fall_Guy_(2024_film)',
    ['Ryan Gosling', 'Emily Blunt', 'Aaron Taylor-Johnson', 'Hannah Waddingham', 'Teresa Palmer', 'Stephanie Hsu', 'Winston Duke', 'Jason Momoa']
  ],
  [
    'm_knives_out',
    'Knives Out',
    2019,
    'Rian Johnson',
    'Knives_Out',
    [
      'Daniel Craig',
      'Chris Evans',
      'Ana de Armas',
      'Jamie Lee Curtis',
      'Michael Shannon',
      'Don Johnson',
      'Toni Collette',
      'LaKeith Stanfield',
      'Katherine Langford',
      'Jaeden Martell',
      'Christopher Plummer'
    ]
  ],
  [
    'm_glass_onion',
    'Glass Onion: A Knives Out Mystery',
    2022,
    'Rian Johnson',
    'Glass_Onion:_A_Knives_Out_Mystery',
    [
      'Daniel Craig',
      'Edward Norton',
      'Janelle Monáe',
      'Kathryn Hahn',
      'Leslie Odom Jr.',
      'Jessica Henwick',
      'Madelyn Cline',
      'Kate Hudson',
      'Dave Bautista',
      'Hugh Grant',
      'Ethan Hawke'
    ]
  ],

  // Steven Spielberg Classics
  [
    'm_jurassic_park',
    'Jurassic Park',
    1993,
    'Steven Spielberg',
    'Jurassic_Park_(film)',
    ['Sam Neill', 'Laura Dern', 'Jeff Goldblum', 'Richard Attenborough', 'Bob Peck', 'Wayne Knight', 'Samuel L. Jackson', 'BD Wong']
  ],
  [
    'm_saving_private_ryan',
    'Saving Private Ryan',
    1998,
    'Steven Spielberg',
    'Saving_Private_Ryan',
    [
      'Tom Hanks',
      'Edward Burns',
      'Matt Damon',
      'Tom Sizemore',
      'Barry Pepper',
      'Adam Goldberg',
      'Vin Diesel',
      'Giovanni Ribisi',
      'Jeremy Davies',
      'Ted Danson',
      'Paul Giamatti',
      'Bryan Cranston',
      'Nathan Fillion'
    ]
  ],
  [
    'm_catch_me_if_you_can',
    'Catch Me If You Can',
    2002,
    'Steven Spielberg',
    'Catch_Me_If_You_Can',
    [
      'Leonardo DiCaprio',
      'Tom Hanks',
      'Christopher Walken',
      'Martin Sheen',
      'Nathalie Baye',
      'Amy Adams',
      'James Brolin',
      'Jennifer Garner',
      'Elizabeth Banks',
      'Ellen Pompeo'
    ]
  ],
  [
    'm_schindlers_list',
    "Schindler's List",
    1993,
    'Steven Spielberg',
    "Schindler's_List",
    ['Liam Neeson', 'Ben Kingsley', 'Ralph Fiennes', 'Caroline Goodall', 'Embeth Davidtz']
  ],
  [
    'm_raiders_lost_ark',
    'Raiders of the Lost Ark',
    1981,
    'Steven Spielberg',
    'Raiders_of_the_Lost_Ark',
    ['Harrison Ford', 'Karen Allen', 'Paul Freeman', 'John Rhys-Davies', 'Denholm Elliott', 'Alfred Molina']
  ],
  [
    'm_minority_report',
    'Minority Report',
    2002,
    'Steven Spielberg',
    'Minority_Report_(film)',
    ['Tom Cruise', 'Colin Farrell', 'Samantha Morton', 'Max von Sydow', 'Kathryn Morris', 'Tim Blake Nelson', 'Peter Stormare', 'Neal McDonough']
  ],

  // Tom Cruise / Action & Espionage
  [
    'm_top_gun',
    'Top Gun',
    1986,
    'Tony Scott',
    'Top_Gun',
    ['Tom Cruise', 'Kelly McGillis', 'Val Kilmer', 'Anthony Edwards', 'Tom Skerritt', 'Michael Ironside', 'Meg Ryan', 'Tim Robbins']
  ],
  [
    'm_top_gun_maverick',
    'Top Gun: Maverick',
    2022,
    'Joseph Kosinski',
    'Top_Gun:_Maverick',
    [
      'Tom Cruise',
      'Miles Teller',
      'Jennifer Connelly',
      'Jon Hamm',
      'Glen Powell',
      'Lewis Pullman',
      'Ed Harris',
      'Val Kilmer',
      'Monica Barbaro',
      'Danny Ramirez',
      'Manny Jacinto'
    ]
  ],
  [
    'm_mi_fallout',
    'Mission: Impossible – Fallout',
    2018,
    'Christopher McQuarrie',
    'Mission:_Impossible_–_Fallout',
    [
      'Tom Cruise',
      'Henry Cavill',
      'Ving Rhames',
      'Simon Pegg',
      'Rebecca Ferguson',
      'Sean Harris',
      'Angela Bassett',
      'Vanessa Kirby',
      'Michelle Monaghan',
      'Alec Baldwin',
      'Wes Bentley'
    ]
  ],
  [
    'm_edge_of_tomorrow',
    'Edge of Tomorrow',
    2014,
    'Doug Liman',
    'Edge_of_Tomorrow',
    ['Tom Cruise', 'Emily Blunt', 'Bill Paxton', 'Brendan Gleeson', 'Noah Taylor', 'Jonas Armstrong']
  ],
  [
    'm_tropic_thunder',
    'Tropic Thunder',
    2008,
    'Ben Stiller',
    'Tropic_Thunder',
    [
      'Ben Stiller',
      'Jack Black',
      'Robert Downey Jr.',
      'Nick Nolte',
      'Steve Coogan',
      'Jay Baruchel',
      'Danny McBride',
      'Brandon T. Jackson',
      'Bill Hader',
      'Matthew McConaughey',
      'Tom Cruise',
      'Tobey Maguire'
    ]
  ],

  // Matrix / John Wick / Sci-Fi / A24
  [
    'm_matrix',
    'The Matrix',
    1999,
    'The Wachowskis',
    'The_Matrix',
    ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss', 'Hugo Weaving', 'Joe Pantoliano']
  ],
  [
    'm_john_wick',
    'John Wick',
    2014,
    'Chad Stahelski',
    'John_Wick_(film)',
    ['Keanu Reeves', 'Michael Nyqvist', 'Alfie Allen', 'Adrianne Palicki', 'Bridget Moynahan', 'Dean Winters', 'Ian McShane', 'John Leguizamo', 'Willem Dafoe', 'Lance Reddick']
  ],
  [
    'm_john_wick_4',
    'John Wick: Chapter 4',
    2023,
    'Chad Stahelski',
    'John_Wick:_Chapter_4',
    ['Keanu Reeves', 'Donnie Yen', 'Bill Skarsgård', 'Laurence Fishburne', 'Hiroyuki Sanada', 'Shamier Anderson', 'Lance Reddick', 'Rina Sawayama', 'Clancy Brown', 'Ian McShane']
  ],
  [
    'm_eeaao',
    'Everything Everywhere All at Once',
    2022,
    'Daniels',
    'Everything_Everywhere_All_at_Once',
    ['Michelle Yeoh', 'Stephanie Hsu', 'Ke Huy Quan', 'Jenny Slate', 'Harry Shum Jr.', 'James Hong', 'Jamie Lee Curtis']
  ],
  [
    'm_midsommar',
    'Midsommar',
    2019,
    'Ari Aster',
    'Midsommar',
    ['Florence Pugh', 'Jack Reynor', 'William Jackson Harper', 'Vilhelm Blomgren', 'Will Poulter']
  ],
  [
    'm_hereditary',
    'Hereditary',
    2018,
    'Ari Aster',
    'Hereditary_(film)',
    ['Toni Collette', 'Alex Wolff', 'Milly Shapiro', 'Ann Dowd', 'Gabriel Byrne']
  ],
  [
    'm_lighthouse',
    'The Lighthouse',
    2019,
    'Robert Eggers',
    'The_Lighthouse_(2019_film)',
    ['Willem Dafoe', 'Robert Pattinson']
  ],
  [
    'm_nosferatu_2024',
    'Nosferatu',
    2024,
    'Robert Eggers',
    'Nosferatu_(2024_film)',
    ['Bill Skarsgård', 'Nicholas Hoult', 'Lily-Rose Depp', 'Aaron Taylor-Johnson', 'Emma Corrin', 'Ralph Ineson', 'Willem Dafoe']
  ],
  [
    'm_the_menu',
    'The Menu',
    2022,
    'Mark Mylod',
    'The_Menu_(2022_film)',
    ['Ralph Fiennes', 'Anya Taylor-Joy', 'Nicholas Hoult', 'Hong Chau', 'Janet McTeer', 'Reed Birney', 'Judith Light', 'John Leguizamo']
  ],
  [
    'm_uncut_gems',
    'Uncut Gems',
    2019,
    'Safdie Brothers',
    'Uncut_Gems',
    ['Adam Sandler', 'LaKeith Stanfield', 'Julia Fox', 'Kevin Garnett', 'Idina Menzel', 'Eric Bogosian', 'Judd Hirsch']
  ],
  [
    'm_get_out',
    'Get Out',
    2017,
    'Jordan Peele',
    'Get_Out',
    ['Daniel Kaluuya', 'Allison Williams', 'Bradley Whitford', 'Caleb Landry Jones', 'Stephen Root', 'LaKeith Stanfield', 'Catherine Keener', 'Lil Rel Howery']
  ],
  [
    'm_nope',
    'Nope',
    2022,
    'Jordan Peele',
    'Nope_(film)',
    ['Daniel Kaluuya', 'Keke Palmer', 'Steven Yeun', 'Michael Wincott', 'Brandon Perea', 'Keith David']
  ],

  // James Cameron / George Miller / Epic Cinema
  [
    'm_avatar',
    'Avatar',
    2009,
    'James Cameron',
    'Avatar_(2009_film)',
    ['Sam Worthington', 'Zoe Saldaña', 'Stephen Lang', 'Michelle Rodriguez', 'Sigourney Weaver', 'Giovanni Ribisi']
  ],
  [
    'm_avatar_way_of_water',
    'Avatar: The Way of Water',
    2022,
    'James Cameron',
    'Avatar:_The_Way_of_Water',
    ['Sam Worthington', 'Zoe Saldaña', 'Sigourney Weaver', 'Stephen Lang', 'Kate Winslet', 'Cliff Curtis', 'Edie Falco', 'Jemaine Clement']
  ],
  [
    'm_titanic',
    'Titanic',
    1997,
    'James Cameron',
    'Titanic_(1997_film)',
    ['Leonardo DiCaprio', 'Kate Winslet', 'Billy Zane', 'Kathy Bates', 'Frances Fisher', 'Victor Garber', 'Bill Paxton', 'Bernard Hill']
  ],
  [
    'm_terminator_2',
    'Terminator 2: Judgment Day',
    1991,
    'James Cameron',
    'Terminator_2:_Judgment_Day',
    ['Arnold Schwarzenegger', 'Linda Hamilton', 'Edward Furlong', 'Robert Patrick', 'Joe Morton']
  ],
  [
    'm_revenant',
    'The Revenant',
    2015,
    'Alejandro G. Iñárritu',
    'The_Revenant_(2015_film)',
    ['Leonardo DiCaprio', 'Tom Hardy', 'Domhnall Gleeson', 'Will Poulter', 'Paul Anderson']
  ],
  [
    'm_mad_max_fury_road',
    'Mad Max: Fury Road',
    2015,
    'George Miller',
    'Mad_Max:_Fury_Road',
    ['Tom Hardy', 'Charlize Theron', 'Nicholas Hoult', 'Hugh Keays-Byrne', 'Rosie Huntington-Whiteley', 'Riley Keough', 'Zoë Kravitz', 'Abbey Lee']
  ],
  [
    'm_furiosa',
    'Furiosa: A Mad Max Saga',
    2024,
    'George Miller',
    'Furiosa:_A_Mad_Max_Saga',
    ['Anya Taylor-Joy', 'Chris Hemsworth', 'Tom Burke', 'Alyla Browne']
  ],

  // Coen Brothers / PTA / Modern Classics
  [
    'm_no_country_old_men',
    'No Country for Old Men',
    2007,
    'Coen Brothers',
    'No_Country_for_Old_Men',
    ['Tommy Lee Jones', 'Javier Bardem', 'Josh Brolin', 'Woody Harrelson', 'Kelly Macdonald', 'Garret Dillahunt', 'Stephen Root']
  ],
  [
    'm_there_will_be_blood',
    'There Will Be Blood',
    2007,
    'Paul Thomas Anderson',
    'There_Will_Be_Blood',
    ['Daniel Day-Lewis', 'Paul Dano', 'Kevin J. O\'Connor', 'Ciarán Hinds', 'Dillon Freasier']
  ],
  [
    'm_boogie_nights',
    'Boogie Nights',
    1997,
    'Paul Thomas Anderson',
    'Boogie_Nights',
    ['Mark Wahlberg', 'Julianne Moore', 'Burt Reynolds', 'Don Cheadle', 'John C. Reilly', 'William H. Macy', 'Heather Graham', 'Philip Seymour Hoffman', 'Luis Guzmán', 'Alfred Molina']
  ],
  [
    'm_big_lebowski',
    'The Big Lebowski',
    1998,
    'Coen Brothers',
    'The_Big_Lebowski',
    ['Jeff Bridges', 'John Goodman', 'Julianne Moore', 'Steve Buscemi', 'David Huddleston', 'Philip Seymour Hoffman', 'Tara Reid', 'John Turturro', 'Sam Elliott']
  ],
  [
    'm_fargo',
    'Fargo',
    1996,
    'Coen Brothers',
    'Fargo_(1996_film)',
    ['Frances McDormand', 'William H. Macy', 'Steve Buscemi', 'Peter Stormare', 'Harve Presnell']
  ],
  [
    'm_burn_after_reading',
    'Burn After Reading',
    2008,
    'Coen Brothers',
    'Burn_After_Reading',
    ['George Clooney', 'Frances McDormand', 'John Malkovich', 'Tilda Swinton', 'Brad Pitt', 'Richard Jenkins', 'J.K. Simmons']
  ],
  [
    'm_good_will_hunting',
    'Good Will Hunting',
    1997,
    'Gus Van Sant',
    'Good_Will_Hunting',
    ['Matt Damon', 'Robin Williams', 'Ben Affleck', 'Stellan Skarsgård', 'Minnie Driver', 'Casey Affleck', 'Cole Hauser']
  ],
  [
    'm_talented_mr_ripley',
    'The Talented Mr. Ripley',
    1999,
    'Anthony Minghella',
    'The_Talented_Mr._Ripley_(film)',
    ['Matt Damon', 'Gwyneth Paltrow', 'Jude Law', 'Cate Blanchett', 'Philip Seymour Hoffman', 'Jack Davenport']
  ],
  [
    'm_black_swan',
    'Black Swan',
    2010,
    'Darren Aronofsky',
    'Black_Swan_(film)',
    ['Natalie Portman', 'Mila Kunis', 'Vincent Cassel', 'Barbara Hershey', 'Winona Ryder', 'Sebastian Stan']
  ],
  [
    'm_silence_of_the_lambs',
    'The Silence of the Lambs',
    1991,
    'Jonathan Demme',
    'The_Silence_of_the_Lambs_(film)',
    ['Jodie Foster', 'Anthony Hopkins', 'Scott Glenn', 'Ted Levine']
  ],
  [
    'm_shawshank_redemption',
    'The Shawshank Redemption',
    1994,
    'Frank Darabont',
    'The_Shawshank_Redemption',
    ['Tim Robbins', 'Morgan Freeman', 'Bob Gunton', 'William Sadler', 'Clancy Brown', 'Gil Bellows', 'James Whitmore']
  ],
  [
    'm_forrest_gump',
    'Forrest Gump',
    1994,
    'Robert Zemeckis',
    'Forrest_Gump',
    ['Tom Hanks', 'Robin Wright', 'Gary Sinise', 'Mykelti Williamson', 'Sally Field', 'Haley Joel Osment']
  ],
  [
    'm_apollo_13',
    'Apollo 13',
    1995,
    'Ron Howard',
    'Apollo_13_(film)',
    ['Tom Hanks', 'Bill Paxton', 'Kevin Bacon', 'Gary Sinise', 'Ed Harris', 'Kathleen Quinlan']
  ],
  [
    'm_godfather',
    'The Godfather',
    1972,
    'Francis Ford Coppola',
    'The_Godfather',
    ['Marlon Brando', 'Al Pacino', 'James Caan', 'Richard Castellano', 'Robert Duvall', 'Sterling Hayden', 'Diane Keaton', 'Talia Shire']
  ],
  [
    'm_godfather_2',
    'The Godfather Part II',
    1974,
    'Francis Ford Coppola',
    'The_Godfather_Part_II',
    ['Al Pacino', 'Robert Duvall', 'Diane Keaton', 'Robert De Niro', 'Talia Shire', 'John Cazale', 'Lee Strasberg']
  ],
  [
    'm_heat',
    'Heat',
    1995,
    'Michael Mann',
    'Heat_(1995_film)',
    ['Al Pacino', 'Robert De Niro', 'Val Kilmer', 'Jon Voight', 'Tom Sizemore', 'Diane Venora', 'Amy Brenneman', 'Ashley Judd', 'Natalie Portman', 'Danny Trejo']
  ],
  [
    'm_devil_wears_prada',
    'The Devil Wears Prada',
    2006,
    'David Frankel',
    'The_Devil_Wears_Prada_(film)',
    ['Meryl Streep', 'Anne Hathaway', 'Emily Blunt', 'Stanley Tucci', 'Simon Baker', 'Adrian Grenier', 'Gisele Bündchen']
  ],
  [
    'm_les_miserables',
    'Les Misérables',
    2012,
    'Tom Hooper',
    'Les_Misérables_(2012_film)',
    ['Hugh Jackman', 'Russell Crowe', 'Anne Hathaway', 'Amanda Seyfried', 'Eddie Redmayne', 'Helena Bonham Carter', 'Sacha Baron Cohen', 'Aaron Tveit']
  ],
  [
    'm_banshees_inisherin',
    'The Banshees of Inisherin',
    2022,
    'Martin McDonagh',
    'The_Banshees_of_Inisherin',
    ['Colin Farrell', 'Brendan Gleeson', 'Kerry Condon', 'Barry Keoghan']
  ],
  [
    'm_saltburn',
    'Saltburn',
    2023,
    'Emerald Fennell',
    'Saltburn_(film)',
    ['Barry Keoghan', 'Jacob Elordi', 'Rosamund Pike', 'Richard E. Grant', 'Alison Oliver', 'Archie Madekwe', 'Carey Mulligan']
  ],
  [
    'm_ex_machina',
    'Ex Machina',
    2014,
    'Alex Garland',
    'Ex_Machina_(film)',
    ['Domhnall Gleeson', 'Alicia Vikander', 'Oscar Isaac', 'Sonoya Mizuno']
  ],
  [
    'm_civil_war',
    'Civil War',
    2024,
    'Alex Garland',
    'Civil_War_(film)',
    ['Kirsten Dunst', 'Wagner Moura', 'Cailee Spaeny', 'Stephen McKinley Henderson', 'Nick Offerman', 'Jesse Plemons']
  ],

  // Star Wars / Lord of the Rings / Harry Potter / Pirates / Hunger Games
  [
    'm_star_wars_anh',
    'Star Wars: Episode IV – A New Hope',
    1977,
    'George Lucas',
    'Star_Wars_(film)',
    ['Mark Hamill', 'Harrison Ford', 'Carrie Fisher', 'Peter Cushing', 'Alec Guinness', 'Anthony Daniels', 'James Earl Jones']
  ],
  [
    'm_star_wars_esb',
    'The Empire Strikes Back',
    1980,
    'Irvin Kershner',
    'The_Empire_Strikes_Back',
    ['Mark Hamill', 'Harrison Ford', 'Carrie Fisher', 'Billy Dee Williams', 'Anthony Daniels', 'Frank Oz', 'Alec Guinness']
  ],
  [
    'm_star_wars_tfa',
    'Star Wars: The Force Awakens',
    2015,
    'J.J. Abrams',
    'Star_Wars:_The_Force_Awakens',
    ['Harrison Ford', 'Mark Hamill', 'Carrie Fisher', 'Adam Driver', 'Daisy Ridley', 'John Boyega', 'Oscar Isaac', "Lupita Nyong'o", 'Andy Serkis', 'Domhnall Gleeson', 'Max von Sydow']
  ],
  [
    'm_lotr_fellowship',
    'The Lord of the Rings: The Fellowship of the Ring',
    2001,
    'Peter Jackson',
    'The_Lord_of_the_Rings:_The_Fellowship_of_the_Ring',
    ['Elijah Wood', 'Ian McKellen', 'Liv Tyler', 'Viggo Mortensen', 'Sean Astin', 'Cate Blanchett', 'John Rhys-Davies', 'Billy Boyd', 'Dominic Monaghan', 'Orlando Bloom', 'Christopher Lee', 'Hugo Weaving', 'Sean Bean', 'Ian Holm', 'Andy Serkis']
  ],
  [
    'm_pirates_caribbean',
    'Pirates of the Caribbean: The Curse of the Black Pearl',
    2003,
    'Gore Verbinski',
    'Pirates_of_the_Caribbean:_The_Curse_of_the_Black_Pearl',
    ['Johnny Depp', 'Geoffrey Rush', 'Orlando Bloom', 'Keira Knightley', 'Jack Davenport', 'Jonathan Pryce', 'Zoe Saldaña']
  ],
  [
    'm_harry_potter_poa',
    'Harry Potter and the Prisoner of Azkaban',
    2004,
    'Alfonso Cuarón',
    'Harry_Potter_and_the_Prisoner_of_Azkaban_(film)',
    ['Daniel Radcliffe', 'Rupert Grint', 'Emma Watson', 'Robbie Coltrane', 'Michael Gambon', 'Richard Griffiths', 'Gary Oldman', 'Alan Rickman', 'Fiona Shaw', 'Maggie Smith', 'Timothy Spall', 'David Thewlis', 'Emma Thompson', 'Julie Walters']
  ],
  [
    'm_hunger_games',
    'The Hunger Games',
    2012,
    'Gary Ross',
    'The_Hunger_Games_(film)',
    ['Jennifer Lawrence', 'Josh Hutcherson', 'Liam Hemsworth', 'Woody Harrelson', 'Elizabeth Banks', 'Lenny Kravitz', 'Stanley Tucci', 'Donald Sutherland', 'Wes Bentley', 'Jack Quaid']
  ],
  [
    'm_hunger_games_catching_fire',
    'The Hunger Games: Catching Fire',
    2013,
    'Francis Lawrence',
    'The_Hunger_Games:_Catching_Fire',
    ['Jennifer Lawrence', 'Josh Hutcherson', 'Liam Hemsworth', 'Woody Harrelson', 'Elizabeth Banks', 'Lenny Kravitz', 'Philip Seymour Hoffman', 'Jeffrey Wright', 'Stanley Tucci', 'Donald Sutherland', 'Sam Claflin', 'Jena Malone']
  ],

  // Modern Dramas & Biopics
  [
    'm_ford_v_ferrari',
    'Ford v Ferrari',
    2019,
    'James Mangold',
    'Ford_v_Ferrari',
    ['Matt Damon', 'Christian Bale', 'Jon Bernthal', 'Caitríona Balfe', 'Tracy Letts', 'Josh Lucas', 'Noah Jupe']
  ],
  [
    'm_big_short',
    'The Big Short',
    2015,
    'Adam McKay',
    'The_Big_Short_(film)',
    ['Christian Bale', 'Steve Carell', 'Ryan Gosling', 'Brad Pitt', 'Melissa Leo', 'Hamish Linklater', 'John Magaro', 'Rafe Spall', 'Jeremy Strong', 'Finn Wittrock', 'Marisa Tomei', 'Margot Robbie', 'Karen Gillan']
  ],
  [
    'm_dont_look_up',
    "Don't Look Up",
    2021,
    'Adam McKay',
    "Don't_Look_Up",
    ['Leonardo DiCaprio', 'Jennifer Lawrence', 'Rob Morgan', 'Jonah Hill', 'Mark Rylance', 'Tyler Perry', 'Timothée Chalamet', 'Ron Perlman', 'Ariana Grande', 'Cate Blanchett', 'Meryl Streep']
  ],
  [
    'm_moneyball',
    'Moneyball',
    2011,
    'Bennett Miller',
    'Moneyball_(film)',
    ['Brad Pitt', 'Jonah Hill', 'Philip Seymour Hoffman', 'Robin Wright', 'Chris Pratt', 'Stephen Bishop']
  ],
  [
    'm_star_is_born',
    'A Star Is Born',
    2018,
    'Bradley Cooper',
    'A_Star_Is_Born_(2018_film)',
    ['Bradley Cooper', 'Lady Gaga', 'Andrew Dice Clay', 'Dave Chappelle', 'Sam Elliott', 'Rafi Gavron']
  ],
  [
    'm_silver_linings',
    'Silver Linings Playbook',
    2012,
    'David O. Russell',
    'Silver_Linings_Playbook',
    ['Bradley Cooper', 'Jennifer Lawrence', 'Robert De Niro', 'Jacki Weaver', 'Chris Tucker', 'Julia Stiles', 'Shea Whigham']
  ],
  [
    'm_american_hustle',
    'American Hustle',
    2013,
    'David O. Russell',
    'American_Hustle',
    ['Christian Bale', 'Bradley Cooper', 'Amy Adams', 'Jeremy Renner', 'Jennifer Lawrence', 'Louis C.K.', 'Jack Huston', 'Michael Peña', 'Shea Whigham', 'Robert De Niro']
  ],
  [
    'm_spotlight',
    'Spotlight',
    2015,
    'Tom McCarthy',
    'Spotlight_(film)',
    ['Mark Ruffalo', 'Michael Keaton', 'Rachel McAdams', 'Liev Schreiber', 'John Slattery', 'Brian d\'Arcy James', 'Stanley Tucci', 'Billy Crudup']
  ],
  [
    'm_birdman',
    'Birdman',
    2014,
    'Alejandro G. Iñárritu',
    'Birdman_(film)',
    ['Michael Keaton', 'Zach Galifianakis', 'Edward Norton', 'Andrea Riseborough', 'Amy Ryan', 'Emma Stone', 'Naomi Watts']
  ],
  [
    'm_brokeback_mountain',
    'Brokeback Mountain',
    2005,
    'Ang Lee',
    'Brokeback_Mountain',
    ['Heath Ledger', 'Jake Gyllenhaal', 'Randy Quaid', 'Valerie Planche', 'Michelle Williams', 'Anne Hathaway', 'Linda Cardellini', 'Anna Faris', 'David Harbour']
  ],
  [
    'm_snowpiercer',
    'Snowpiercer',
    2013,
    'Bong Joon-ho',
    'Snowpiercer',
    ['Chris Evans', 'Song Kang-ho', 'Tilda Swinton', 'Jamie Bell', 'Octavia Spencer', 'Ewen Bremner', 'John Hurt', 'Ed Harris']
  ],
  [
    'm_parasite',
    'Parasite',
    2019,
    'Bong Joon-ho',
    'Parasite_(2019_film)',
    ['Song Kang-ho', 'Lee Sun-kyun', 'Cho Yeo-jeong', 'Choi Woo-shik', 'Park So-dam', 'Lee Jung-eun']
  ],
  [
    'm_green_book',
    'Green Book',
    2018,
    'Peter Farrelly',
    'Green_Book_(film)',
    ['Viggo Mortensen', 'Mahershala Ali', 'Linda Cardellini', 'Octavia Spencer']
  ],
  [
    'm_moonlight',
    'Moonlight',
    2016,
    'Barry Jenkins',
    'Moonlight_(2016_film)',
    ['Trevante Rhodes', 'André Holland', 'Janelle Monáe', 'Ashton Sanders', 'Jharrel Jerome', 'Naomie Harris', 'Mahershala Ali']
  ],
  [
    'm_marriage_story',
    'Marriage Story',
    2019,
    'Noah Baumbach',
    'Marriage_Story',
    ['Scarlett Johansson', 'Adam Driver', 'Laura Dern', 'Alan Alda', 'Ray Liotta', 'Julie Hagerty', 'Merritt Wever', 'Wallace Shawn']
  ],
  [
    'm_challengers',
    'Challengers',
    2024,
    'Luca Guadagnino',
    'Challengers_(film)',
    ['Zendaya', 'Josh O\'Connor', 'Mike Faist']
  ],
  [
    'm_call_me_by_your_name',
    'Call Me by Your Name',
    2017,
    'Luca Guadagnino',
    'Call_Me_by_Your_Name_(film)',
    ['Armie Hammer', 'Timothée Chalamet', 'Michael Stuhlbarg', 'Amira Casar', 'Esther Garrel']
  ],
  [
    'm_wonka',
    'Wonka',
    2023,
    'Paul King',
    'Wonka_(film)',
    ['Timothée Chalamet', 'Calah Lane', 'Keegan-Michael Key', 'Paterson Joseph', 'Matt Lucas', 'Mathew Baynton', 'Sally Hawkins', 'Rowan Atkinson', 'Jim Carter', 'Olivia Colman', 'Hugh Grant']
  ],
  [
    'm_complete_unknown',
    'A Complete Unknown',
    2024,
    'James Mangold',
    'A_Complete_Unknown',
    ['Timothée Chalamet', 'Edward Norton', 'Elle Fanning', 'Monica Barbaro', 'Boyd Holbrook', 'Scoot McNairy']
  ],
  [
    'm_wicked',
    'Wicked',
    2024,
    'Jon M. Chu',
    'Wicked_(2024_film)',
    ['Cynthia Erivo', 'Ariana Grande', 'Jonathan Bailey', 'Ethan Slater', 'Bowen Yang', 'Marissa Bode', 'Peter Dinklage', 'Michelle Yeoh', 'Jeff Goldblum']
  ],
  [
    'm_quiet_place',
    'A Quiet Place',
    2018,
    'John Krasinski',
    'A_Quiet_Place',
    ['Emily Blunt', 'John Krasinski', 'Millicent Simmonds', 'Noah Jupe']
  ],
  [
    'm_quiet_place_2',
    'A Quiet Place Part II',
    2020,
    'John Krasinski',
    'A_Quiet_Place_Part_II',
    ['Emily Blunt', 'Cillian Murphy', 'Millicent Simmonds', 'Noah Jupe', 'Djimon Hounsou', 'John Krasinski']
  ],
  [
    'm_drive',
    'Drive',
    2011,
    'Nicolas Winding Refn',
    'Drive_(2011_film)',
    ['Ryan Gosling', 'Carey Mulligan', 'Bryan Cranston', 'Christina Hendricks', 'Ron Perlman', 'Oscar Isaac', 'Albert Brooks']
  ],
  [
    'm_nice_guys',
    'The Nice Guys',
    2016,
    'Shane Black',
    'The_Nice_Guys',
    ['Russell Crowe', 'Ryan Gosling', 'Angourie Rice', 'Matt Bomer', 'Margaret Qualley', 'Keith David', 'Kim Basinger']
  ],
  [
    'm_crazy_stupid_love',
    'Crazy, Stupid, Love.',
    2011,
    'Glenn Ficarra & John Requa',
    'Crazy,_Stupid,_Love.',
    ['Steve Carell', 'Ryan Gosling', 'Julianne Moore', 'Emma Stone', 'Marisa Tomei', 'Kevin Bacon', 'John Carroll Lynch']
  ],
  [
    'm_superbad',
    'Superbad',
    2007,
    'Greg Mottola',
    'Superbad',
    ['Jonah Hill', 'Michael Cera', 'Christopher Mintz-Plasse', 'Bill Hader', 'Seth Rogen', 'Emma Stone']
  ],
  [
    'm_zombieland',
    'Zombieland',
    2009,
    'Ruben Fleischer',
    'Zombieland',
    ['Woody Harrelson', 'Jesse Eisenberg', 'Emma Stone', 'Abigail Breslin', 'Amber Heard', 'Bill Murray']
  ],
  [
    'm_21_jump_street',
    '21 Jump Street',
    2012,
    'Phil Lord & Christopher Miller',
    '21_Jump_Street_(film)',
    ['Jonah Hill', 'Channing Tatum', 'Brie Larson', 'Dave Franco', 'Rob Riggle', 'Ice Cube', 'Johnny Depp']
  ],
  [
    'm_step_brothers',
    'Step Brothers',
    2008,
    'Adam McKay',
    'Step_Brothers_(film)',
    ['Will Ferrell', 'John C. Reilly', 'Mary Steenburgen', 'Richard Jenkins', 'Adam Scott', 'Kathryn Hahn']
  ],
  [
    'm_anchorman',
    'Anchorman: The Legend of Ron Burgundy',
    2004,
    'Adam McKay',
    'Anchorman:_The_Legend_of_Ron_Burgundy',
    ['Will Ferrell', 'Christina Applegate', 'Paul Rudd', 'Steve Carell', 'David Koechner', 'Fred Willard', 'Vince Vaughn', 'Jack Black', 'Ben Stiller']
  ],
  [
    'm_eternal_sunshine',
    'Eternal Sunshine of the Spotless Mind',
    2004,
    'Michel Gondry',
    'Eternal_Sunshine_of_the_Spotless_Mind',
    ['Jim Carrey', 'Kate Winslet', 'Kirsten Dunst', 'Mark Ruffalo', 'Elijah Wood', 'Tom Wilkinson', 'David Cross']
  ],
  [
    'm_truman_show',
    'The Truman Show',
    1998,
    'Peter Weir',
    'The_Truman_Show',
    ['Jim Carrey', 'Laura Linney', 'Noah Emmerich', 'Natascha McElhone', 'Holland Taylor', 'Ed Harris', 'Paul Giamatti']
  ],
  [
    'm_skyfall',
    'Skyfall',
    2012,
    'Sam Mendes',
    'Skyfall',
    ['Daniel Craig', 'Javier Bardem', 'Ralph Fiennes', 'Naomie Harris', 'Bérénice Marlohe', 'Albert Finney', 'Judi Dench', 'Ben Whishaw', 'Rory Kinnear']
  ],
  [
    'm_casino_royale',
    'Casino Royale',
    2006,
    'Martin Campbell',
    'Casino_Royale_(2006_film)',
    ['Daniel Craig', 'Eva Green', 'Mads Mikkelsen', 'Jeffrey Wright', 'Judi Dench', 'Giancarlo Giannini']
  ],
  [
    'm_no_time_to_die',
    'No Time to Die',
    2021,
    'Cary Joji Fukunaga',
    'No_Time_to_Die',
    ['Daniel Craig', 'Rami Malek', 'Léa Seydoux', 'Lashana Lynch', 'Ben Whishaw', 'Naomie Harris', 'Jeffrey Wright', 'Christoph Waltz', 'Ralph Fiennes', 'Ana de Armas']
  ]
];

export const ACTORS_MAP = new Map<string, ActorNode>();
export const MOVIES_MAP = new Map<string, MovieNode>();

// Fast lookup maps by normalized name/title so multi-decade datasets merge cleanly without duplicates
const actorIdByNormName = new Map<string, string>();
const movieIdByNormTitle = new Map<string, string>();

function registerOrUpdateMovie(
  id: string,
  title: string,
  year: number,
  director: string,
  wikiSlug: string,
  castNames: string[],
  thumbnailUrl?: string,
  isDynamic?: boolean
): MovieNode {
  const normTitle = normalizeSearchText(title);
  const existingMovieId = MOVIES_MAP.has(id) ? id : movieIdByNormTitle.get(normTitle);
  const finalMovieId = existingMovieId || id;

  let movieNode = MOVIES_MAP.get(finalMovieId);
  if (!movieNode) {
    movieNode = {
      id: finalMovieId,
      title,
      normTitle,
      year,
      director,
      wikiSlug,
      actorIds: [],
      thumbnailUrl,
      isDynamic
    };
    MOVIES_MAP.set(finalMovieId, movieNode);
    movieIdByNormTitle.set(normTitle, finalMovieId);
  } else {
    if (thumbnailUrl && !movieNode.thumbnailUrl) {
      movieNode.thumbnailUrl = thumbnailUrl;
    }
    if (director && movieNode.director === 'Wikipedia Cinema Index') {
      movieNode.director = director;
    }
  }

  for (const rawActorName of castNames) {
    const cleanActorName = String(rawActorName || '').trim();
    // Filter out invalid/corrupted cast tokens
    if (
      cleanActorName.length < 3 ||
      cleanActorName.length > 48 ||
      /^[()0-9\W]+$/.test(cleanActorName)
    ) {
      continue;
    }

    const normActor = normalizeSearchText(cleanActorName);
    if (!normActor) continue;

    let actorId = actorIdByNormName.get(normActor);
    let actorNode = actorId ? ACTORS_MAP.get(actorId) : undefined;

    if (!actorNode) {
      actorId = toActorId(cleanActorName);
      actorNode = {
        id: actorId,
        name: cleanActorName,
        normName: normActor,
        wikiSlug: cleanActorName.replace(/\s+/g, '_'),
        knownFor: title,
        movieIds: []
      };
      ACTORS_MAP.set(actorId, actorNode);
      actorIdByNormName.set(normActor, actorId);
    }

    if (!movieNode.actorIds.includes(actorNode.id)) {
      movieNode.actorIds.push(actorNode.id);
    }
    if (!actorNode.movieIds.includes(movieNode.id)) {
      actorNode.movieIds.push(movieNode.id);
    }
  }

  return movieNode;
}

// 1. Initialize from rich SEED_MOVIES synchronously
SEED_MOVIES.forEach(([id, title, year, director, wikiSlug, castNames]) => {
  registerOrUpdateMovie(id, title, year, director, wikiSlug, castNames);
});

function refreshActorKnownFor() {
  ACTORS_MAP.forEach((actor) => {
    const topTitles = actor.movieIds
      .slice(0, 3)
      .map((mId) => MOVIES_MAP.get(mId)?.title)
      .filter(Boolean);
    if (topTitles.length > 0) {
      actor.knownFor = topTitles.join(' · ');
    }
  });
}

refreshActorKnownFor();

// 2. Progressive Multi-Decade Wikipedia Movie & Cast Database Loader (12,000+ Movies, 30,000+ Actors)
let extendedDatabaseStarted = false;
let extendedDatabaseVersion = 1;
const databaseListeners = new Set<() => void>();

export function subscribeDatabaseUpdates(listener: () => void): () => void {
  databaseListeners.add(listener);
  return () => {
    databaseListeners.delete(listener);
  };
}

function notifyDatabaseListeners() {
  extendedDatabaseVersion++;
  databaseListeners.forEach((fn) => fn());
}

export function getDatabaseStats() {
  return {
    moviesCount: MOVIES_MAP.size,
    actorsCount: ACTORS_MAP.size,
    version: extendedDatabaseVersion
  };
}

export async function loadExtendedMovieDatabase(): Promise<void> {
  if (extendedDatabaseStarted) return;
  extendedDatabaseStarted = true;

  const decades = ['2020s', '2010s', '2000s', '1990s', '1980s', '1970s'];

  for (const decade of decades) {
    const urls = [
      `https://raw.githubusercontent.com/prust/wikipedia-movie-data/master/movies-${decade}.json`,
      `https://cdn.jsdelivr.net/gh/prust/wikipedia-movie-data@master/movies-${decade}.json`
    ];

    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const items = await res.json();
          if (Array.isArray(items)) {
            items.forEach((item: any) => {
              const title = String(item?.title || '').trim();
              const year = Number(item?.year) || 2000;
              const cast: string[] = Array.isArray(item?.cast) ? item.cast : [];
              // Only index movies that have a valid title and at least 2 cast members
              if (title.length >= 2 && cast.length >= 2) {
                const wikiSlug = item?.href
                  ? String(item.href)
                  : title.replace(/\s+/g, '_');
                const mId = toMovieId(title, year);
                registerOrUpdateMovie(
                  mId,
                  title,
                  year,
                  'Wikipedia Cinema Index',
                  wikiSlug,
                  cast,
                  typeof item?.thumbnail === 'string' ? item.thumbnail : undefined
                );
              }
            });
            refreshActorKnownFor();
            notifyDatabaseListeners();
            break;
          }
        }
      } catch {
        // Try next mirror URL
      }
    }
  }
}

export function getAllActors(): ActorNode[] {
  return Array.from(ACTORS_MAP.values());
}

export function getAllMovies(): MovieNode[] {
  return Array.from(MOVIES_MAP.values());
}

/**
 * Fast, ranked autocomplete search across all 12,000+ movies or 30,000+ actors in memory.
 * Ranks exact matches first, prefix matches second, and word/substring matches third,
 * weighted by number of connected credits so iconic films & well-known actors appear first.
 */
export function searchCatalogEntities(
  query: string,
  entityType: 'actor' | 'movie',
  usedIds: Set<string>,
  limit = 40
): (ActorNode | MovieNode)[] {
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return [];

  if (entityType === 'movie') {
    const scored: { movie: MovieNode; score: number }[] = [];
    MOVIES_MAP.forEach((m) => {
      if (usedIds.has(m.id)) return;
      const idx = m.normTitle.indexOf(qNorm);
      if (idx === -1) return;

      let score = 0;
      if (m.normTitle === qNorm) {
        score = 10000;
      } else if (idx === 0) {
        score = 5000;
      } else if (m.normTitle.includes(` ${qNorm}`)) {
        score = 2500;
      } else {
        score = 1000;
      }
      // Boost by cast size & recency
      score += Math.min(400, m.actorIds.length * 15);
      scored.push({ movie: m, score });
    });

    scored.sort((a, b) =>
      b.score !== a.score ? b.score - a.score : a.movie.title.localeCompare(b.movie.title)
    );
    return scored.slice(0, limit).map((s) => s.movie);
  } else {
    const scored: { actor: ActorNode; score: number }[] = [];
    ACTORS_MAP.forEach((a) => {
      if (usedIds.has(a.id)) return;
      const idx = a.normName.indexOf(qNorm);
      if (idx === -1) return;

      let score = 0;
      if (a.normName === qNorm) {
        score = 10000;
      } else if (idx === 0) {
        score = 5000;
      } else if (a.normName.includes(` ${qNorm}`)) {
        score = 3000;
      } else {
        score = 1000;
      }
      // Boost by number of indexed movies so famous actors surface at the top
      score += Math.min(800, a.movieIds.length * 20);
      scored.push({ actor: a, score });
    });

    scored.sort((a, b) =>
      b.score !== a.score ? b.score - a.score : a.actor.name.localeCompare(b.actor.name)
    );
    return scored.slice(0, limit).map((s) => s.actor);
  }
}

/**
 * Live Open-API Search via Wikipedia MediaWiki API
 * Supplements the 12,000+ movie / 30,000+ actor catalog with any 2024–2026 release or international actor/film.
 */
export async function searchLiveCinemaEntities(
  query: string,
  entityType: 'actor' | 'movie'
): Promise<(ActorNode | MovieNode)[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const results: (ActorNode | MovieNode)[] = [];

  try {
    const searchSuffix = entityType === 'movie' ? `${q} film` : `${q} actor`;
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      searchSuffix
    )}&srlimit=12&format=json&origin=*`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const items = data?.query?.search;
      if (Array.isArray(items)) {
        items.forEach((item: { title: string; snippet?: string; pageid: number }) => {
          const rawTitle = item.title;
          const cleanLabel = rawTitle
            .replace(/\s*\([^)]*film\)/i, '')
            .replace(/\s*\(actor\)/i, '')
            .replace(/\s*\(actress\)/i, '')
            .trim();
          const norm = normalizeSearchText(cleanLabel);
          const wikiSlug = rawTitle.replace(/\s+/g, '_');

          if (entityType === 'movie') {
            if (!movieIdByNormTitle.has(norm)) {
              const yearMatch = (item.snippet || rawTitle).match(/\b(19\d\d|20\d\d)\b/);
              const year = yearMatch ? Number(yearMatch[1]) : 2024;
              const id = `dyn_m_${item.pageid}`;
              const dynMovie: MovieNode = {
                id,
                title: cleanLabel,
                normTitle: norm,
                year,
                director: 'Wikipedia Live Catalog',
                wikiSlug,
                actorIds: [],
                isDynamic: true
              };
              MOVIES_MAP.set(id, dynMovie);
              movieIdByNormTitle.set(norm, id);
              results.push(dynMovie);
            }
          } else {
            if (!actorIdByNormName.has(norm)) {
              const id = `dyn_a_${item.pageid}`;
              const dynActor: ActorNode = {
                id,
                name: cleanLabel,
                normName: norm,
                wikiSlug,
                knownFor: 'Wikipedia Live Catalog',
                movieIds: [],
                isDynamic: true
              };
              ACTORS_MAP.set(id, dynActor);
              actorIdByNormName.set(norm, id);
              results.push(dynActor);
            }
          }
        });
      }
    }
  } catch {
    // Ignore live search error
  }

  return results;
}

/**
 * Verifies whether `actor` starred in `movie`.
 * 1. First checks the in-memory bidirectional graph (covering 12,000+ movies & 30,000+ actors).
 * 2. If not linked in memory, queries the Wikipedia MediaWiki API with `&redirects=1` on both
 *    the movie article and actor article to check full cast text & page links.
 */
export async function verifyActorMovieConnection(
  actor: ActorNode,
  movie: MovieNode
): Promise<boolean> {
  if (actor.movieIds.includes(movie.id) || movie.actorIds.includes(actor.id)) {
    return true;
  }

  try {
    // 1. Check Wikipedia article text & links for the movie (with redirects=1)
    const movieQueries = [
      movie.wikiSlug.replace(/_/g, ' '),
      `${movie.title} (${movie.year} film)`,
      `${movie.title} (film)`,
      movie.title
    ];

    for (const mq of Array.from(new Set(movieQueries))) {
      const url = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|links&titles=${encodeURIComponent(
        mq
      )}&pllimit=500&explaintext=1&format=json&origin=*`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const pages = data?.query?.pages;
        if (pages) {
          const pageObj: any = Object.values(pages)[0];
          if (pageObj && !pageObj.missing) {
            const extractText = normalizeSearchText(String(pageObj?.extract || ''));
            const links: { title: string }[] = Array.isArray(pageObj?.links) ? pageObj.links : [];
            const actorNorm = actor.normName;

            const hasLink = links.some((l) => normalizeSearchText(l.title).includes(actorNorm));
            const inExtract = extractText.includes(actorNorm);

            if (hasLink || inExtract) {
              if (!actor.movieIds.includes(movie.id)) actor.movieIds.push(movie.id);
              if (!movie.actorIds.includes(actor.id)) movie.actorIds.push(actor.id);
              return true;
            }
          }
        }
      }
    }

    // 2. Also check the actor's Wikipedia article for a mention/link of the movie
    const actorTitle = actor.wikiSlug.replace(/_/g, ' ');
    const revUrl = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts|links&titles=${encodeURIComponent(
      actorTitle
    )}&pllimit=500&explaintext=1&format=json&origin=*`;
    const revRes = await fetch(revUrl);
    if (revRes.ok) {
      const revData = await revRes.json();
      const pages = revData?.query?.pages;
      if (pages) {
        const pageObj: any = Object.values(pages)[0];
        if (pageObj && !pageObj.missing) {
          const extractText = normalizeSearchText(String(pageObj?.extract || ''));
          const links: { title: string }[] = Array.isArray(pageObj?.links) ? pageObj.links : [];
          const movieNorm = movie.normTitle;

          const hasLink = links.some((l) => normalizeSearchText(l.title).includes(movieNorm));
          const inExtract = extractText.includes(movieNorm);

          if (hasLink || inExtract) {
            if (!actor.movieIds.includes(movie.id)) actor.movieIds.push(movie.id);
            if (!movie.actorIds.includes(actor.id)) movie.actorIds.push(actor.id);
            return true;
          }
        }
      }
    }
  } catch {
    // Fallback to false if offline and not in local graph
  }

  return false;
}

function toEndpoint(node: ActorNode | MovieNode, type: 'actor' | 'movie'): ChainEndpoint {
  if (type === 'actor') {
    const a = node as ActorNode;
    return {
      type: 'actor',
      id: a.id,
      label: a.name,
      sublabel: a.knownFor,
      wikiSlug: a.wikiSlug,
      thumbnailUrl: a.thumbnailUrl
    };
  }
  const m = node as MovieNode;
  return {
    type: 'movie',
    id: m.id,
    label: m.title,
    sublabel: `${m.year}`,
    wikiSlug: m.wikiSlug,
    thumbnailUrl: m.thumbnailUrl
  };
}

// Breadth-first search (BFS) to find the exact shortest alternating path between any two Actor/Movie endpoints
export function findShortestPath(
  startType: 'actor' | 'movie',
  startId: string,
  targetType: 'actor' | 'movie',
  targetId: string
): ChainPuzzle['shortestPath'] | null {
  interface QueueItem {
    nodeType: 'actor' | 'movie';
    id: string;
    path: ChainPuzzle['shortestPath'];
  }

  const startEntity =
    startType === 'actor' ? ACTORS_MAP.get(startId) : MOVIES_MAP.get(startId);
  if (!startEntity) return null;

  const initialStep =
    startType === 'actor'
      ? {
          type: 'actor' as const,
          id: startEntity.id,
          label: (startEntity as ActorNode).name,
          sublabel: (startEntity as ActorNode).knownFor
        }
      : {
          type: 'movie' as const,
          id: startEntity.id,
          label: (startEntity as MovieNode).title,
          sublabel: `${(startEntity as MovieNode).year}`
        };

  const queue: QueueItem[] = [
    {
      nodeType: startType,
      id: startId,
      path: [initialStep]
    }
  ];

  const visited = new Set<string>([`${startType}:${startId}`]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.nodeType === targetType && current.id === targetId) {
      return current.path;
    }

    if (current.path.length >= 7) continue;

    if (current.nodeType === 'actor') {
      const actor = ACTORS_MAP.get(current.id);
      if (!actor) continue;
      for (const mId of actor.movieIds) {
        const key = `movie:${mId}`;
        if (!visited.has(key)) {
          visited.add(key);
          const movie = MOVIES_MAP.get(mId);
          if (!movie) continue;
          queue.push({
            nodeType: 'movie',
            id: mId,
            path: [
              ...current.path,
              {
                type: 'movie',
                id: movie.id,
                label: movie.title,
                sublabel: `${movie.year}`
              }
            ]
          });
        }
      }
    } else {
      const movie = MOVIES_MAP.get(current.id);
      if (!movie) continue;
      for (const aId of movie.actorIds) {
        const key = `actor:${aId}`;
        if (!visited.has(key)) {
          visited.add(key);
          const actor = ACTORS_MAP.get(aId);
          if (!actor) continue;
          queue.push({
            nodeType: 'actor',
            id: aId,
            path: [
              ...current.path,
              {
                type: 'actor',
                id: actor.id,
                label: actor.name,
                sublabel: actor.knownFor
              }
            ]
          });
        }
      }
    }
  }

  return null;
}

const SEED_MOVIE_IDS = new Set(SEED_MOVIES.map((m) => m[0]));

export function generateCastChainPuzzle(
  excludeIds: string[] = [],
  preferredMode?: PuzzleMode
): ChainPuzzle {
  const recognizableMovies = Array.from(SEED_MOVIE_IDS)
    .map((id) => MOVIES_MAP.get(id))
    .filter((m): m is MovieNode => Boolean(m && m.actorIds.length >= 4));

  const recognizableActors = Array.from(ACTORS_MAP.values()).filter(
    (a) => !a.isDynamic && a.movieIds.some((mId) => SEED_MOVIE_IDS.has(mId)) && a.movieIds.length >= 3
  );

  // Rotate across Movie → Actor (flipped setup), Actor ↔ Actor (direct or loose), and Actor → Movie
  const modes: PuzzleMode[] = ['movie_actor', 'actor_actor', 'actor_movie'];
  const chosenMode: PuzzleMode =
    preferredMode || modes[excludeIds.length % modes.length];

  for (let attempt = 0; attempt < 180; attempt++) {
    if (chosenMode === 'actor_actor') {
      const actorA = recognizableActors[Math.floor(Math.random() * recognizableActors.length)];
      const actorB = recognizableActors[Math.floor(Math.random() * recognizableActors.length)];
      if (!actorA || !actorB || actorA.id === actorB.id) continue;

      const pairId = `${actorA.id}__${actorB.id}`;
      if (excludeIds.includes(pairId)) continue;

      const shortest = findShortestPath('actor', actorA.id, 'actor', actorB.id);
      if (shortest && shortest.length >= 3 && shortest.length <= 7) {
        const movieCount = shortest.filter((n) => n.type === 'movie').length;
        return {
          id: pairId,
          mode: 'actor_actor',
          modeLabel:
            movieCount === 1
              ? 'Actor ↔ Actor (Direct Co-Star Link)'
              : `Actor ↔ Actor (${movieCount}-Degree Loose Link)`,
          startNode: toEndpoint(actorA, 'actor'),
          targetNode: toEndpoint(actorB, 'actor'),
          shortestPath: shortest,
          degrees: movieCount
        };
      }
    } else if (chosenMode === 'movie_actor') {
      const startMovie = recognizableMovies[Math.floor(Math.random() * recognizableMovies.length)];
      const targetActor = recognizableActors[Math.floor(Math.random() * recognizableActors.length)];
      if (!startMovie || !targetActor) continue;
      if (startMovie.actorIds.includes(targetActor.id)) continue;

      const pairId = `${startMovie.id}__${targetActor.id}`;
      if (excludeIds.includes(pairId)) continue;

      const shortest = findShortestPath('movie', startMovie.id, 'actor', targetActor.id);
      if (shortest && shortest.length >= 4 && shortest.length <= 7) {
        const movieCount = shortest.filter((n) => n.type === 'movie').length;
        return {
          id: pairId,
          mode: 'movie_actor',
          modeLabel: 'Movie → Actor Chain (Flipped Setup)',
          startNode: toEndpoint(startMovie, 'movie'),
          targetNode: toEndpoint(targetActor, 'actor'),
          shortestPath: shortest,
          degrees: movieCount
        };
      }
    } else {
      const actor = recognizableActors[Math.floor(Math.random() * recognizableActors.length)];
      const movie = recognizableMovies[Math.floor(Math.random() * recognizableMovies.length)];
      if (!actor || !movie) continue;
      if (actor.movieIds.includes(movie.id)) continue;

      const pairId = `${actor.id}__${movie.id}`;
      if (excludeIds.includes(pairId)) continue;

      const shortest = findShortestPath('actor', actor.id, 'movie', movie.id);
      if (shortest && shortest.length >= 4 && shortest.length <= 7) {
        const movieCount = shortest.filter((n) => n.type === 'movie').length;
        return {
          id: pairId,
          mode: 'actor_movie',
          modeLabel: 'Actor → Movie Chain (Original Setup)',
          startNode: toEndpoint(actor, 'actor'),
          targetNode: toEndpoint(movie, 'movie'),
          shortestPath: shortest,
          degrees: movieCount
        };
      }
    }
  }

  const fallbackActorA = ACTORS_MAP.get('a_cillian_murphy')!;
  const fallbackActorB = ACTORS_MAP.get('a_ryan_gosling')!;
  const shortest = findShortestPath('actor', fallbackActorA.id, 'actor', fallbackActorB.id)!;
  return {
    id: 'a_cillian_murphy__a_ryan_gosling',
    mode: 'actor_actor',
    modeLabel: 'Actor ↔ Actor (2-Degree Loose Link)',
    startNode: toEndpoint(fallbackActorA, 'actor'),
    targetNode: toEndpoint(fallbackActorB, 'actor'),
    shortestPath: shortest,
    degrees: 2
  };
}

const wikiCache = new Map<string, WikiMetadata>();

export async function fetchEntityOpenMetadata(
  nameOrTitle: string,
  wikiSlug?: string,
  entityType: 'actor' | 'movie' = 'actor',
  knownThumbUrl?: string
): Promise<WikiMetadata> {
  const cacheKey = `${entityType}:${wikiSlug || nameOrTitle}`;
  if (wikiCache.has(cacheKey)) {
    return wikiCache.get(cacheKey)!;
  }

  if (knownThumbUrl) {
    const meta: WikiMetadata = {
      title: nameOrTitle,
      extract: `${nameOrTitle} — Verified in the Cinema Graph.`,
      thumbnailUrl: knownThumbUrl,
      source: 'Wikipedia Cinema Index'
    };
    wikiCache.set(cacheKey, meta);
    return meta;
  }

  let bestExtract = '';

  // 1. Try Wikipedia REST Summary API
  if (wikiSlug) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSlug)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.extract) {
          bestExtract =
            data.extract.length > 180 ? `${data.extract.slice(0, 177)}...` : data.extract;
        }
        // Only return early if we actually got a valid thumbnail URL
        if (data?.thumbnail?.source) {
          const meta: WikiMetadata = {
            title: data.title || nameOrTitle,
            extract: bestExtract || nameOrTitle,
            thumbnailUrl: data.thumbnail.source,
            source: 'Wikipedia REST API'
          };
          wikiCache.set(cacheKey, meta);
          return meta;
        }
      }
    } catch {
      // Continue to MediaWiki pageimages & TVMaze fallbacks
    }
  }

  // 2. Try Wikipedia MediaWiki pageimages API with redirect resolution
  try {
    const queryTitle = (wikiSlug || nameOrTitle).replace(/_/g, ' ');
    const mwUrl = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=400&titles=${encodeURIComponent(
      queryTitle
    )}&format=json&origin=*`;
    const mwRes = await fetch(mwUrl);
    if (mwRes.ok) {
      const mwData = await mwRes.json();
      const pages = mwData?.query?.pages;
      if (pages) {
        const pageObj: any = Object.values(pages)[0];
        if (pageObj?.thumbnail?.source) {
          const meta: WikiMetadata = {
            title: pageObj.title || nameOrTitle,
            extract: bestExtract || `${nameOrTitle} — Verified in the Cinema Graph.`,
            thumbnailUrl: pageObj.thumbnail.source,
            source: 'Wikipedia MediaWiki API'
          };
          wikiCache.set(cacheKey, meta);
          return meta;
        }
      }
    }
  } catch {
    // Fall through to TVMaze
  }

  // 3. Fallback to TVMaze Open API for actor headshots / show posters
  try {
    const endpoint =
      entityType === 'actor'
        ? `https://api.tvmaze.com/search/people?q=${encodeURIComponent(nameOrTitle)}`
        : `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(nameOrTitle)}`;
    const res = await fetch(endpoint);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const item = entityType === 'actor' ? data[0].person : data[0].show;
        const imgUrl = item?.image?.medium || item?.image?.original;
        if (item && imgUrl) {
          const meta: WikiMetadata = {
            title: item.name || nameOrTitle,
            extract:
              bestExtract ||
              (entityType === 'actor'
                ? `${item.name} — Verified screen credits indexed via TVMaze Open API.`
                : `${item.name} (${item.premiered?.slice(0, 4) || 'Film/TV'}) — Verified via TVMaze Open API.`),
            thumbnailUrl: imgUrl,
            source: 'TVMaze Open API'
          };
          wikiCache.set(cacheKey, meta);
          return meta;
        }
      }
    }
  } catch {
    // Fall through
  }

  const fallback: WikiMetadata = {
    title: nameOrTitle,
    extract:
      bestExtract ||
      (entityType === 'actor'
        ? 'Verified cast member in the 6-Degrees Cinema Graph.'
        : 'Verified motion picture in the 6-Degrees Cinema Graph.'),
    source: 'Verified Cast Graph'
  };
  wikiCache.set(cacheKey, fallback);
  return fallback;
}
