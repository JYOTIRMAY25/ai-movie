/**
 * DEVELOPMENT FIXTURES
 * Extracted directly from d:\\moive\\movies.csv for isolated frontend development.
 * Live API mode upgrades automatically when VITE_API_BASE_URL is reachable.
 */
import type { Movie } from '../types/movie';

export const FIXTURE_NOTICE =
  'Catalog displayed from local development fixtures (movies.csv). Connect VITE_API_BASE_URL for live API recommendations.';

export const CATALOG_FIXTURES: Movie[] = [
  {
    "id": 157336,
    "title": "Interstellar",
    "tagline": "Mankind was born on Earth. It was never meant to die here.",
    "genres": [
      "Science Fiction",
      "Drama",
      "Adventure"
    ],
    "overview": "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage across space and time.",
    "keywords": "space exploration wormhole time dilation black hole astronaut NASA future survival father daughter quantum physics gargantua relativity cosmic space flight deep space expedition singularity dimensions",
    "cast": [
      "Matthew McConaughey",
      "Anne Hathaway",
      "Jessica Chastain",
      "Michael Caine"
    ],
    "director": "Christopher Nolan",
    "rating": 8.6,
    "voteCount": 34000,
    "releaseDate": "2014-11-05",
    "year": 2014,
    "runtime": 169,
    "posterUrl": "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Mind-Bending",
      "Emotional",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 27205,
    "title": "Inception",
    "tagline": "Your mind is the scene of the crime.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure"
    ],
    "overview": "Cobb, a skilled thief who steals corporate secrets through dream-sharing technology, is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.",
    "keywords": "dream within a dream subconscious heist mind bending architect subconscious memory inception lucid dreaming spinning top inception time distortion memory illusion psychology Christopher Nolan",
    "cast": [
      "Leonardo DiCaprio",
      "Joseph Gordon-Levitt",
      "Elliot Page",
      "Tom Hardy",
      "Cillian Murphy"
    ],
    "director": "Christopher Nolan",
    "rating": 8.4,
    "voteCount": 36000,
    "releaseDate": "2010-07-15",
    "year": 2010,
    "runtime": 148,
    "posterUrl": "https://image.tmdb.org/t/p/w500/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending"
    ],
    "isFixture": true
  },
  {
    "id": 286217,
    "title": "The Martian",
    "tagline": "Bring him home.",
    "genres": [
      "Science Fiction",
      "Drama",
      "Adventure"
    ],
    "overview": "During a manned mission to Mars, Astronaut Mark Watney is presumed dead after a fierce storm and left behind by his crew. But Watney has survived and finds himself stranded and alone on the hostile planet. With only meager supplies, he must draw upon his ingenuity, wit and spirit to subsist and find a way to signal to Earth that he is alive.",
    "keywords": "mars survival astronaut isolated NASA science botany red planet space rescue communication satellite marooned solitary ingenuity space travel Ridley Scott",
    "cast": [
      "Matt Damon",
      "Jessica Chastain",
      "Kristen Wiig",
      "Jeff Daniels",
      "Michael Peña"
    ],
    "director": "Ridley Scott",
    "rating": 8.0,
    "voteCount": 18500,
    "releaseDate": "2015-09-30",
    "year": 2015,
    "runtime": 144,
    "posterUrl": "https://image.tmdb.org/t/p/w500/5BHuvQ6p9kfc091Z8RiFNhCwL4b.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 80752,
    "title": "Gravity",
    "tagline": "Don't let go.",
    "genres": [
      "Science Fiction",
      "Thriller",
      "Drama"
    ],
    "overview": "Dr. Ryan Stone, an engineer on her first space shuttle mission, and veteran astronaut Matt Kowalsky are conducting a space walk when satellite debris strikes their shuttle, destroying it and leaving them floating stranded in deep space with limited oxygen.",
    "keywords": "space debris space shuttle orbit zero gravity survival oxygen running out isolated space walk space station satellite destruction floating panic Alfonso Cuarón",
    "cast": [
      "Sandra Bullock",
      "George Clooney"
    ],
    "director": "Alfonso Cuarón",
    "rating": 7.4,
    "voteCount": 14800,
    "releaseDate": "2013-10-03",
    "year": 2013,
    "runtime": 91,
    "posterUrl": "https://image.tmdb.org/t/p/w500/kWJxzTY14iUyub6LbEMJ6m3LxxH.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 329865,
    "title": "Arrival",
    "tagline": "Why are they here?",
    "genres": [
      "Science Fiction",
      "Drama",
      "Mystery"
    ],
    "overview": "Taking place after alien spacecrafts touch down across the globe, an elite team led by expert linguist Louise Banks is brought together to investigate. As mankind teeters on the verge of global war, Banks and the team race against time for answers.",
    "keywords": "alien contact linguistics non linear time alien language communication heptapods spacecraft global crisis translation memory prophecy Denis Villeneuve",
    "cast": [
      "Amy Adams",
      "Jeremy Renner",
      "Forest Whitaker"
    ],
    "director": "Denis Villeneuve",
    "rating": 7.9,
    "voteCount": 17200,
    "releaseDate": "2016-11-10",
    "year": 2016,
    "runtime": 116,
    "posterUrl": "https://image.tmdb.org/t/p/w500/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": true,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 419704,
    "title": "Ad Astra",
    "tagline": "The answers we seek are just outside our reach.",
    "genres": [
      "Science Fiction",
      "Drama",
      "Mystery"
    ],
    "overview": "The near future, a time when the solar system is compromised by mysterious power surges. Astronaut Roy McBride undertakes a mission across an unforgiving solar system to uncover the truth about his missing father and his doomed expedition.",
    "keywords": "solar system moon base neptune astronaut space voyage father son connection surge deep space silence loneliness planetary travel James Gray",
    "cast": [
      "Brad Pitt",
      "Tommy Lee Jones",
      "Ruth Negga",
      "Donald Sutherland"
    ],
    "director": "James Gray",
    "rating": 6.1,
    "voteCount": 6200,
    "releaseDate": "2019-09-17",
    "year": 2019,
    "runtime": 123,
    "posterUrl": "https://image.tmdb.org/t/p/w500/xBHvZcjRiWyobQ9kxBhO6B2dtRI.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": true,
    "moods": [
      "Mind-Bending",
      "Emotional",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 335984,
    "title": "Blade Runner 2049",
    "tagline": "More human than human is our motto.",
    "genres": [
      "Science Fiction",
      "Mystery",
      "Drama"
    ],
    "overview": "Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos. K's discovery leads him on a quest to find Rick Deckard, a former LAPD blade runner who has been missing for 30 years.",
    "keywords": "cyberpunk replicant memory artificial intelligence futuristic los angeles neon hologram dystopia identity android synthetic human Denis Villeneuve",
    "cast": [
      "Ryan Gosling",
      "Harrison Ford",
      "Ana de Armas",
      "Sylvia Hoeks",
      "Robin Wright"
    ],
    "director": "Denis Villeneuve",
    "rating": 8.0,
    "voteCount": 13500,
    "releaseDate": "2017-10-04",
    "year": 2017,
    "runtime": 164,
    "posterUrl": "https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Mind-Bending",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 438631,
    "title": "Dune",
    "tagline": "Beyond fear, destiny awaits.",
    "genres": [
      "Science Fiction",
      "Adventure",
      "Drama"
    ],
    "overview": "Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people. As malevolent forces explode into conflict over the planet's exclusive supply of the most precious resource in existence, only those who can conquer their own fear will survive.",
    "keywords": "desert planet spice melange sandworm prophecy house atreides arrakis empire chosen one destiny Denis Villeneuve",
    "cast": [
      "Timothée Chalamet",
      "Rebecca Ferguson",
      "Oscar Isaac",
      "Zendaya",
      "Jason Momoa"
    ],
    "director": "Denis Villeneuve",
    "rating": 7.8,
    "voteCount": 11500,
    "releaseDate": "2021-09-15",
    "year": 2021,
    "runtime": 155,
    "posterUrl": "https://image.tmdb.org/t/p/w500/v1tRXZ4JtD2Iv6fjkPvT4GiwslV.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Emotional",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 693134,
    "title": "Dune: Part Two",
    "tagline": "Long live the fighters.",
    "genres": [
      "Science Fiction",
      "Adventure",
      "Drama"
    ],
    "overview": "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.",
    "keywords": "desert war fremen prophecy revenge messiah sandworm holy war spice empress paul atreides Denis Villeneuve",
    "cast": [
      "Timothée Chalamet",
      "Zendaya",
      "Rebecca Ferguson",
      "Javier Bardem",
      "Austin Butler"
    ],
    "director": "Denis Villeneuve",
    "rating": 8.5,
    "voteCount": 4800,
    "releaseDate": "2024-02-27",
    "year": 2024,
    "runtime": 166,
    "posterUrl": "https://image.tmdb.org/t/p/w500/6izwz7rsy95ARzTR3poZ8H6c5pp.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Emotional",
      "Epic",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 872585,
    "title": "Oppenheimer",
    "tagline": "The world forever changes.",
    "genres": [
      "Drama",
      "History",
      "Science"
    ],
    "overview": "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II and the subsequent security clearance hearings.",
    "keywords": "manhattan project atomic bomb physics scientist nuclear quantum mechanics world war ii history trial security clearance Christopher Nolan",
    "cast": [
      "Cillian Murphy",
      "Emily Blunt",
      "Matt Damon",
      "Robert Downey Jr.",
      "Florence Pugh"
    ],
    "director": "Christopher Nolan",
    "rating": 8.1,
    "voteCount": 8200,
    "releaseDate": "2023-07-19",
    "year": 2023,
    "runtime": 180,
    "posterUrl": "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending"
    ],
    "isFixture": true
  },
  {
    "id": 603,
    "title": "The Matrix",
    "tagline": "Free your mind.",
    "genres": [
      "Science Fiction",
      "Action"
    ],
    "overview": "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the Earth.",
    "keywords": "simulation simulated reality virtual reality cyberpunk hacker martial arts bullet time red pill choice machines dystopian savior AI Lana Wachowski Lilly Wachowski",
    "cast": [
      "Keanu Reeves",
      "Laurence Fishburne",
      "Carrie-Anne Moss",
      "Hugo Weaving"
    ],
    "director": "Lana & Lilly Wachowski",
    "rating": 8.2,
    "voteCount": 24800,
    "releaseDate": "1999-03-30",
    "year": 1999,
    "runtime": 136,
    "posterUrl": "https://image.tmdb.org/t/p/w500/dXNAPwY7VrqMAo51EKhhCJfaGb5.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending"
    ],
    "isFixture": true
  },
  {
    "id": 19995,
    "title": "Avatar",
    "tagline": "Enter the world of Pandora.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure",
      "Fantasy"
    ],
    "overview": "In the 22nd century, a paraplegic Marine is dispatched to the moon Pandora on a unique mission, but becomes torn between following orders and protecting an alien civilization.",
    "keywords": "pandora alien planet na'vi avatar blue alien unobtanium rainforest exoplanet marine military vs nature James Cameron",
    "cast": [
      "Sam Worthington",
      "Zoe Saldana",
      "Sigourney Weaver",
      "Stephen Lang"
    ],
    "director": "James Cameron",
    "rating": 7.6,
    "voteCount": 30800,
    "releaseDate": "2009-12-15",
    "year": 2009,
    "runtime": 162,
    "posterUrl": "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 76600,
    "title": "Avatar: The Way of Water",
    "tagline": "Return to Pandora.",
    "genres": [
      "Science Fiction",
      "Adventure",
      "Action"
    ],
    "overview": "Set more than a decade after the events of the first film, learn the story of the Sully family, the trouble that follows them, the lengths they go to keep each other safe, the battles they fight to stay alive, and the tragedies they endure.",
    "keywords": "ocean pandora reef clan tulkun water creatures family sanctuary marine invasion James Cameron",
    "cast": [
      "Sam Worthington",
      "Zoe Saldana",
      "Sigourney Weaver",
      "Kate Winslet"
    ],
    "director": "James Cameron",
    "rating": 7.6,
    "voteCount": 11200,
    "releaseDate": "2022-12-14",
    "year": 2022,
    "runtime": 192,
    "posterUrl": "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Emotional"
    ],
    "isFixture": true
  },
  {
    "id": 155,
    "title": "The Dark Knight",
    "tagline": "Why so serious?",
    "genres": [
      "Action",
      "Crime",
      "Drama",
      "Thriller"
    ],
    "overview": "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.",
    "keywords": "joker gotham city vigilantism anarchy criminal mastermind chaos justice moral dilemma two face hostage Batman Christopher Nolan",
    "cast": [
      "Christian Bale",
      "Heath Ledger",
      "Aaron Eckhart",
      "Michael Caine",
      "Gary Oldman"
    ],
    "director": "Christopher Nolan",
    "rating": 8.5,
    "voteCount": 32000,
    "releaseDate": "2008-07-16",
    "year": 2008,
    "runtime": 152,
    "posterUrl": "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 272,
    "title": "Batman Begins",
    "tagline": "Evil fears the knight.",
    "genres": [
      "Action",
      "Crime",
      "Drama"
    ],
    "overview": "Driven by tragedy, billionaire Bruce Wayne devotes his life to uncovering and defeating the corruption that plagues Gotham City. With the help of allies, Wayne adopts the persona of Batman, a fearsome vigilante who uses fear against criminals.",
    "keywords": "origin story league of shadows fear gas Bruce Wayne Gotham corruption martial arts ninja training vigilante Christopher Nolan",
    "cast": [
      "Christian Bale",
      "Michael Caine",
      "Liam Neeson",
      "Katie Holmes",
      "Gary Oldman"
    ],
    "director": "Christopher Nolan",
    "rating": 7.7,
    "voteCount": 20500,
    "releaseDate": "2005-06-10",
    "year": 2005,
    "runtime": 140,
    "posterUrl": "https://image.tmdb.org/t/p/w500/sPX89Td70IDDjVr85jdSBb4rWGr.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 49026,
    "title": "The Dark Knight Rises",
    "tagline": "The legend ends.",
    "genres": [
      "Action",
      "Crime",
      "Drama",
      "Thriller"
    ],
    "overview": "Following the death of District Attorney Harvey Dent, Batman assumes responsibility for Dent's crimes to protect the late attorney's reputation and is subsequently hunted by the Gotham City Police Department. Eight years later, Batman encounters the mysterious Selina Kyle and the villainous Bane, a terrorist leader who plans to destroy Gotham City.",
    "keywords": "bane revolution gotham siege nuclear bomb pit prison catwoman retribution batman dark knight trilogy conclusion Christopher Nolan",
    "cast": [
      "Christian Bale",
      "Tom Hardy",
      "Anne Hathaway",
      "Joseph Gordon-Levitt",
      "Marion Cotillard"
    ],
    "director": "Christopher Nolan",
    "rating": 7.8,
    "voteCount": 21900,
    "releaseDate": "2012-07-16",
    "year": 2012,
    "runtime": 164,
    "posterUrl": "https://image.tmdb.org/t/p/w500/hr0L2aueqlP2BYUblTTjmtn0hw4.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 414906,
    "title": "The Batman",
    "tagline": "Unmask the truth.",
    "genres": [
      "Crime",
      "Mystery",
      "Thriller",
      "Action"
    ],
    "overview": "In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.",
    "keywords": "detective riddler serial killer ciphers flooding gotham corrupted politicians noir dark moody Matt Reeves",
    "cast": [
      "Robert Pattinson",
      "Zoë Kravitz",
      "Paul Dano",
      "Colin Farrell",
      "Andy Serkis"
    ],
    "director": "Matt Reeves",
    "rating": 7.7,
    "voteCount": 9400,
    "releaseDate": "2022-03-01",
    "year": 2022,
    "runtime": 176,
    "posterUrl": "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Emotional",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 299536,
    "title": "Avengers: Infinity War",
    "tagline": "An entire universe. Once and for all.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure"
    ],
    "overview": "As the Avengers and their allies have continued to protect the world from threats too large for any one hero to handle, a new danger has emerged from the cosmic shadows: Thanos. A despot of intergalactic infamy, his goal is to collect all six Infinity Stones, artifacts of unimaginable power, and use them to inflict his twisted will on all of reality.",
    "keywords": "infinity stones thanos cosmic war superheroes marvel crossover universe extinction snap galaxy titan wakanda Russo Brothers",
    "cast": [
      "Robert Downey Jr.",
      "Chris Hemsworth",
      "Mark Ruffalo",
      "Chris Evans",
      "Scarlett Johansson"
    ],
    "director": "Anthony & Joe Russo",
    "rating": 8.2,
    "voteCount": 28500,
    "releaseDate": "2018-04-25",
    "year": 2018,
    "runtime": 149,
    "posterUrl": "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Epic",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 299534,
    "title": "Avengers: Endgame",
    "tagline": "Avenge the fallen.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure"
    ],
    "overview": "After the devastating events of Avengers: Infinity War, the universe is in ruins due to the efforts of the Mad Titan, Thanos. With the help of remaining allies, the Avengers must assemble once more in order to undo Thanos' actions and restore order to the universe once and for all, no matter what consequences may be in store.",
    "keywords": "time travel heist undoing snap quantum realm ultimate battle cap iron man assemble sacrifices marvel universe Russo Brothers",
    "cast": [
      "Robert Downey Jr.",
      "Chris Evans",
      "Mark Ruffalo",
      "Chris Hemsworth",
      "Scarlett Johansson"
    ],
    "director": "Anthony & Joe Russo",
    "rating": 8.2,
    "voteCount": 24700,
    "releaseDate": "2019-04-24",
    "year": 2019,
    "runtime": 181,
    "posterUrl": "https://image.tmdb.org/t/p/w500/jtDv3lCnST0fZRvdYFwR5CVwK2x.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Emotional"
    ],
    "isFixture": true
  },
  {
    "id": 324857,
    "title": "Spider-Man: Into the Spider-Verse",
    "tagline": "More than one wears the mask.",
    "genres": [
      "Science Fiction",
      "Animation",
      "Action",
      "Adventure"
    ],
    "overview": "Miles Morales is juggling his life between being a high school student and being a Spider-Man. However, when Wilson 'Kingpin' Fisk uses a super collider, another Spider-Man from another dimension, Peter Parker, accidentally winds up in Miles' dimension.",
    "keywords": "multiverse spider-man miles morales animated comic book art style dimensional rift spider-gwen spider-ham parallel universe leap of faith Bob Persichetti Peter Ramsey Rodney Rothman",
    "cast": [
      "Shameik Moore",
      "Jake Johnson",
      "Hailee Steinfeld",
      "Mahershala Ali",
      "Nicolas Cage"
    ],
    "director": "Bob Persichetti, Peter Ramsey & Rodney Rothman",
    "rating": 8.4,
    "voteCount": 15200,
    "releaseDate": "2018-12-06",
    "year": 2018,
    "runtime": 117,
    "posterUrl": "https://image.tmdb.org/t/p/w500/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Light & Wonder"
    ],
    "isFixture": true
  },
  {
    "id": 77,
    "title": "Memento",
    "tagline": "Some memories are best forgotten.",
    "genres": [
      "Mystery",
      "Thriller"
    ],
    "overview": "Leonard Shelby is tracking down the man who raped and murdered his wife. The difficulty of locating his wife's killer, however, is compounded by the fact that he suffers from a rare, untreatable form of short-term memory loss. Although he can recall details of his life before his accident, Leonard cannot remember what happened fifteen minutes ago, where he's going, or why.",
    "keywords": "short term memory loss polaroid tattoos backwards narrative revenge investigation deception murder mystery Christopher Nolan",
    "cast": [
      "Guy Pearce",
      "Carrie-Anne Moss",
      "Joe Pantoliano"
    ],
    "director": "Christopher Nolan",
    "rating": 8.2,
    "voteCount": 14200,
    "releaseDate": "2000-10-11",
    "year": 2000,
    "runtime": 113,
    "posterUrl": "https://image.tmdb.org/t/p/w500/nzlv62aC0octS5AklAiWpXLX9Z0.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": true,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Emotional",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 11324,
    "title": "Shutter Island",
    "tagline": "Someone is missing.",
    "genres": [
      "Drama",
      "Mystery",
      "Thriller"
    ],
    "overview": "World War II veteran turned U.S. Marshal Teddy Daniels investigates the disappearance of a patient from a hospital for the criminally insane, but his efforts are compromised by his own troubling memories and the warden's suspicious behavior.",
    "keywords": "psychiatric hospital mental asylum island storm lighthouse paranoia trauma twist ending delusion investigator Martin Scorsese",
    "cast": [
      "Leonardo DiCaprio",
      "Mark Ruffalo",
      "Ben Kingsley",
      "Michelle Williams"
    ],
    "director": "Martin Scorsese",
    "rating": 8.2,
    "voteCount": 22800,
    "releaseDate": "2010-02-14",
    "year": 2010,
    "runtime": 138,
    "posterUrl": "https://image.tmdb.org/t/p/w500/nrmXQ0zcZUL8jFLrakWc90IR8z9.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending"
    ],
    "isFixture": true
  },
  {
    "id": 550,
    "title": "Fight Club",
    "tagline": "Mischief. Mayhem. Soap.",
    "genres": [
      "Drama",
      "Thriller"
    ],
    "overview": "A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy. Their concept catches on, with underground 'fight clubs' forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.",
    "keywords": "insomnia split personality soap anti consumerism underground fights anarchy Tyler Durden alter ego twist David Fincher",
    "cast": [
      "Brad Pitt",
      "Edward Norton",
      "Helena Bonham Carter"
    ],
    "director": "David Fincher",
    "rating": 8.4,
    "voteCount": 28000,
    "releaseDate": "1999-10-15",
    "year": 1999,
    "runtime": 139,
    "posterUrl": "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 73,
    "title": "The Prestige",
    "tagline": "Are you watching closely?",
    "genres": [
      "Science Fiction",
      "Drama",
      "Mystery"
    ],
    "overview": "A mysterious story of two magicians whose intense rivalry leads them on a life-long battle for supremacy -- full of obsession, deceit, and jealousy with dangerous and deadly consequences.",
    "keywords": "stage magicians rivalry illusion obsession teleportation machine Nikola Tesla secret twin twist Christopher Nolan",
    "cast": [
      "Christian Bale",
      "Hugh Jackman",
      "Scarlett Johansson",
      "Michael Caine",
      "David Bowie"
    ],
    "director": "Christopher Nolan",
    "rating": 8.2,
    "voteCount": 15800,
    "releaseDate": "2006-10-19",
    "year": 2006,
    "runtime": 130,
    "posterUrl": "https://image.tmdb.org/t/p/w500/x2drgoXYZ8484lqyDj7L1CEVR4T.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": true,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Light & Wonder"
    ],
    "isFixture": true
  },
  {
    "id": 24428,
    "title": "The Avengers",
    "tagline": "Some assembly required.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure"
    ],
    "overview": "When an unexpected enemy threatens global safety and security, Nick Fury, Director of the international peacekeeping agency known as S.H.I.E.L.D., finds himself in need of a team to pull the world back from the brink of disaster. Spanning the globe, a daring recruitment effort begins.",
    "keywords": "superheroes iron man captain america thor hulk loki chitauri alien invasion new york battle Joss Whedon",
    "cast": [
      "Robert Downey Jr.",
      "Chris Evans",
      "Mark Ruffalo",
      "Chris Hemsworth",
      "Scarlett Johansson",
      "Tom Hiddleston"
    ],
    "director": "Joss Whedon",
    "rating": 7.7,
    "voteCount": 29800,
    "releaseDate": "2012-04-25",
    "year": 2012,
    "runtime": 143,
    "posterUrl": "https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 245891,
    "title": "John Wick",
    "tagline": "Don't set him off.",
    "genres": [
      "Action",
      "Thriller",
      "Crime"
    ],
    "overview": "Ex-hitman John Wick comes out of retirement to track down the gangsters that took everything from him. With the New York underworld as his target, John Wick proves to be an unstoppable killing machine.",
    "keywords": "assassin revenge Continental Hotel dog gun fu underground criminal syndicate babayaga Chad Stahelski",
    "cast": [
      "Keanu Reeves",
      "Michael Nyqvist",
      "Alfie Allen",
      "Willem Dafoe"
    ],
    "director": "Chad Stahelski",
    "rating": 7.4,
    "voteCount": 18200,
    "releaseDate": "2014-10-22",
    "year": 2014,
    "runtime": 101,
    "posterUrl": "https://image.tmdb.org/t/p/w500/wXqWR7dHncNRbxoEGybEy7QTe9h.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 264660,
    "title": "Ex Machina",
    "tagline": "There is nothing more human than the will to survive.",
    "genres": [
      "Science Fiction",
      "Drama",
      "Thriller"
    ],
    "overview": "Caleb, a 26-year-old coder at the world's largest internet company, wins a competition to spend a week at a private mountain retreat belonging to Nathan, the reclusive CEO of the company. But when Caleb arrives at the remote location he finds that he will have to participate in a strange and fascinating experiment in which he must interact with the world's first true artificial intelligence, housed in the body of a beautiful robot girl.",
    "keywords": "artificial intelligence turing test android manipulation isolated estate tech billionaire deception consciousness Alex Garland",
    "cast": [
      "Domhnall Gleeson",
      "Oscar Isaac",
      "Alicia Vikander"
    ],
    "director": "Alex Garland",
    "rating": 7.6,
    "voteCount": 12600,
    "releaseDate": "2015-01-21",
    "year": 2015,
    "runtime": 108,
    "posterUrl": "https://image.tmdb.org/t/p/w500/dmJW8IAKHKxFNiUnoDR7JfsK7Rp.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": true,
    "moods": [
      "Thrilling",
      "Mind-Bending"
    ],
    "isFixture": true
  },
  {
    "id": 545611,
    "title": "Everything Everywhere All at Once",
    "tagline": "The universe is so much bigger than you realize.",
    "genres": [
      "Science Fiction",
      "Action",
      "Adventure",
      "Comedy"
    ],
    "overview": "An aging Chinese immigrant is swept up in an insane adventure, in which she alone can save the world by exploring other universes connecting with the lives she could have led.",
    "keywords": "multiverse tax audit bagel chaos martial arts family reconciliation infinite possibilities absurdist comedy Daniels",
    "cast": [
      "Michelle Yeoh",
      "Stephanie Hsu",
      "Ke Huy Quan",
      "Jamie Lee Curtis"
    ],
    "director": "Daniel Kwan & Daniel Scheinert",
    "rating": 7.8,
    "voteCount": 5900,
    "releaseDate": "2022-03-24",
    "year": 2022,
    "runtime": 139,
    "posterUrl": "https://image.tmdb.org/t/p/w500/u68AjlvlutfEIcpmbYpKcdi09ut.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Emotional",
      "Light & Wonder"
    ],
    "isFixture": true
  },
  {
    "id": 278,
    "title": "The Shawshank Redemption",
    "tagline": "Fear can hold you prisoner. Hope can set you free.",
    "genres": [
      "Drama",
      "Crime"
    ],
    "overview": "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison, where he puts his accounting skills to work for an amoral warden. During his long stretch in prison, Dufresne comes to be admired by the other inmates -- including an older prisoner named Red -- for his integrity and unquenchable sense of hope.",
    "keywords": "prison escape hope friendship corruption wrongfully accused warden tunnel freedom Frank Darabont",
    "cast": [
      "Tim Robbins",
      "Morgan Freeman",
      "Bob Gunton",
      "William Sadler"
    ],
    "director": "Frank Darabont",
    "rating": 8.7,
    "voteCount": 26000,
    "releaseDate": "1994-09-23",
    "year": 1994,
    "runtime": 142,
    "posterUrl": "https://image.tmdb.org/t/p/w500/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Emotional",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 238,
    "title": "The Godfather",
    "tagline": "An offer you can't refuse.",
    "genres": [
      "Drama",
      "Crime"
    ],
    "overview": "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family. When organized crime family patriarch, Vito Corleone bareley survives an attempt on his life, his youngest son, Michael steps in to take care of the would-be killers, launching a campaign of bloody revenge.",
    "keywords": "mafia crime family mafia don mobsters succession retribution godfather new york Francis Ford Coppola",
    "cast": [
      "Marlon Brando",
      "Al Pacino",
      "James Caan",
      "Robert Duvall",
      "Diane Keaton"
    ],
    "director": "Francis Ford Coppola",
    "rating": 8.7,
    "voteCount": 19800,
    "releaseDate": "1972-03-14",
    "year": 1972,
    "runtime": 175,
    "posterUrl": "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Emotional",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 680,
    "title": "Pulp Fiction",
    "tagline": "You won't know the facts until you've seen the fiction.",
    "genres": [
      "Thriller",
      "Crime"
    ],
    "overview": "A burger-loving hitman, his philosophical partner, a drug-addled gangster's moll, and a washed-up boxer converge in four tales of violence and redemption.",
    "keywords": "non-linear narrative hitmen briefcase mob boss boxing fixed match dance contest Quentin Tarantino",
    "cast": [
      "John Travolta",
      "Samuel L. Jackson",
      "Uma Thurman",
      "Bruce Willis"
    ],
    "director": "Quentin Tarantino",
    "rating": 8.5,
    "voteCount": 27000,
    "releaseDate": "1994-09-10",
    "year": 1994,
    "runtime": 154,
    "posterUrl": "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    "backdropUrl": "/assets/hero-spotlight.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Emotional",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 13,
    "title": "Forrest Gump",
    "tagline": "Life is like a box of chocolates.",
    "genres": [
      "Comedy",
      "Drama",
      "Romance"
    ],
    "overview": "A man with a low IQ has accomplished great things in his life and been present during significant historic events—each time, discovering that the love of his life, Jenny, remains elusive.",
    "keywords": "historical events running ping pong shrimp boat vietnam war innocence running across america Robert Zemeckis",
    "cast": [
      "Tom Hanks",
      "Robin Wright",
      "Gary Sinise",
      "Sally Field"
    ],
    "director": "Robert Zemeckis",
    "rating": 8.5,
    "voteCount": 26500,
    "releaseDate": "1994-06-23",
    "year": 1994,
    "runtime": 142,
    "posterUrl": "https://image.tmdb.org/t/p/w500/Cw4hIUIAmSYfK9QfaUW5igp9La.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Mind-Bending",
      "Emotional",
      "Light & Wonder"
    ],
    "isFixture": true
  },
  {
    "id": 244786,
    "title": "Whiplash",
    "tagline": "The road to greatness can take you to the edge.",
    "genres": [
      "Drama",
      "Music"
    ],
    "overview": "Under the direction of a ruthless instructor, a talented young drummer will stop at nothing to achieve greatness, even if it means losing his sanity.",
    "keywords": "jazz drumming intense teacher perfectionism ambition obsession conservatory drumming solo Damien Chazelle",
    "cast": [
      "Miles Teller",
      "J.K. Simmons",
      "Paul Reiser",
      "Melissa Benoist"
    ],
    "director": "Damien Chazelle",
    "rating": 8.4,
    "voteCount": 14500,
    "releaseDate": "2014-10-10",
    "year": 2014,
    "runtime": 106,
    "posterUrl": "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCeuedmO.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": true,
    "moods": [
      "Light & Wonder"
    ],
    "isFixture": true
  },
  {
    "id": 98,
    "title": "Gladiator",
    "tagline": "What we do in life echoes in eternity.",
    "genres": [
      "Action",
      "Drama",
      "Adventure"
    ],
    "overview": "In the year 180, the death of Emperor Marcus Aurelius throws the Roman Empire into chaos. Maximus Decimus Meridius, one of Rome's most capable and trusted generals, is betrayed by the emperor's jealous son, Commodus. Reduced to a slave and trained as a gladiator, Maximus rises through the ranks of the arena to avenge the murder of his family and emperor.",
    "keywords": "roman empire colosseum gladiator revenge honor emperor arena combat sword fight Ridley Scott",
    "cast": [
      "Russell Crowe",
      "Joaquin Phoenix",
      "Connie Nielsen",
      "Oliver Reed"
    ],
    "director": "Ridley Scott",
    "rating": 8.2,
    "voteCount": 17800,
    "releaseDate": "2000-05-01",
    "year": 2000,
    "runtime": 155,
    "posterUrl": "https://image.tmdb.org/t/p/w500/aDb548BOkFfI4nFm0kx8A3Ezh7H.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Emotional",
      "Epic",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 597,
    "title": "Titanic",
    "tagline": "Nothing on Earth could come between them.",
    "genres": [
      "Drama",
      "Romance"
    ],
    "overview": "101-year-old Rose DeWitt Bukater tells the story of her life aboard the Titanic, 84 years later. A young Rose boards the ship with her mother and fiancé. Meanwhile, Jack Dawson and Fabrizio De Rossi win third-class tickets aboard the ship. Rose tells the story from the ship's departure to the death of Titanic on its first and last voyage.",
    "keywords": "shipwreck luxury liner iceberg forbidden love class struggle ocean tragedy James Cameron",
    "cast": [
      "Leonardo DiCaprio",
      "Kate Winslet",
      "Billy Zane",
      "Kathy Bates"
    ],
    "director": "James Cameron",
    "rating": 7.9,
    "voteCount": 24500,
    "releaseDate": "1997-11-18",
    "year": 1997,
    "runtime": 194,
    "posterUrl": "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg",
    "backdropUrl": "/assets/hero-interstellar.jpg",
    "isHiddenGem": false,
    "moods": [
      "Emotional"
    ],
    "isFixture": true
  },
  {
    "id": 120,
    "title": "The Lord of the Rings: The Fellowship of the Ring",
    "tagline": "One ring to rule them all.",
    "genres": [
      "Adventure",
      "Fantasy",
      "Action"
    ],
    "overview": "Young hobbit Frodo Baggins, after inheriting a mysterious ring from his uncle Bilbo, must leave his home and journey to the fires of Mount Doom to destroy the One Ring before the Dark Lord Sauron conquers Middle-earth.",
    "keywords": "middle-earth ring hobbits elves dwarves wizard dark lord fantasy epic quest Peter Jackson",
    "cast": [
      "Elijah Wood",
      "Ian McKellen",
      "Viggo Mortensen",
      "Sean Astin",
      "Orlando Bloom"
    ],
    "director": "Peter Jackson",
    "rating": 8.4,
    "voteCount": 24000,
    "releaseDate": "2001-12-18",
    "year": 2001,
    "runtime": 178,
    "posterUrl": "https://image.tmdb.org/t/p/w500/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Epic",
      "Dark & Gritty"
    ],
    "isFixture": true
  },
  {
    "id": 122,
    "title": "The Lord of the Rings: The Return of the King",
    "tagline": "The eye of the enemy is moving.",
    "genres": [
      "Adventure",
      "Fantasy",
      "Action"
    ],
    "overview": "Aragorn is revealed as the heir to the ancient kings as he, Gandalf and the other members of the broken fellowship struggle to save Gondor from Sauron's forces. Meanwhile, Frodo and Sam bring the Ring closer to the heart of Mordor.",
    "keywords": "epic climax mount doom one ring kingdom war final battle middle-earth coronation Peter Jackson",
    "cast": [
      "Elijah Wood",
      "Ian McKellen",
      "Viggo Mortensen",
      "Sean Astin",
      "Orlando Bloom"
    ],
    "director": "Peter Jackson",
    "rating": 8.5,
    "voteCount": 23000,
    "releaseDate": "2003-12-01",
    "year": 2003,
    "runtime": 201,
    "posterUrl": "https://image.tmdb.org/t/p/w500/rCzpDGLbOoPwLjy3OAm5NUPOTrC.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Thrilling",
      "Epic"
    ],
    "isFixture": true
  },
  {
    "id": 278927,
    "title": "The Jungle Book",
    "tagline": "The legend will never be the same.",
    "genres": [
      "Family",
      "Adventure",
      "Drama",
      "Fantasy"
    ],
    "overview": "A man-cub named Mowgli who has been raised by a family of wolves. But Mowgli finds he is no longer welcome in the jungle when fearsome tiger Shere Khan, who bears the scars of Man, promises to eliminate what he sees as a threat.",
    "keywords": "jungle animals tiger Mowgli wolf pack bear talking animals Jon Favreau",
    "cast": [
      "Neel Sethi",
      "Bill Murray",
      "Ben Kingsley",
      "Idris Elba"
    ],
    "director": "Jon Favreau",
    "rating": 6.9,
    "voteCount": 7500,
    "releaseDate": "2016-04-07",
    "year": 2016,
    "runtime": 106,
    "posterUrl": "https://image.tmdb.org/t/p/w500/2Epx7F9X7DrFptn4seqn4mzBVks.jpg",
    "backdropUrl": "/assets/hero-discovery.jpg",
    "isHiddenGem": false,
    "moods": [
      "Emotional",
      "Epic"
    ],
    "isFixture": true
  }
];
