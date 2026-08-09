import pandas as pd
import pickle
import os

def build_dataset():
    movies_data = [
        # Sci-Fi / Space / Mind-Bending
        {
            "id": 157336,
            "title": "Interstellar",
            "genres": "Science Fiction Drama Adventure",
            "overview": "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage across space and time.",
            "keywords": "space exploration wormhole time dilation black hole astronaut NASA future survival father daughter quantum physics gargantua relativity cosmic space flight deep space expedition singularity dimensions",
            "cast": "Matthew McConaughey Anne Hathaway Jessica Chastain Michael Caine Christopher Nolan",
            "vote_average": 8.6,
            "vote_count": 34000,
            "release_date": "2014-11-05",
            "poster_url": "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg"
        },
        {
            "id": 27205,
            "title": "Inception",
            "genres": "Science Fiction Action Adventure",
            "overview": "Cobb, a skilled thief who steals corporate secrets through dream-sharing technology, is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team to disaster.",
            "keywords": "dream within a dream subconscious heist mind bending architect subconscious memory inception lucid dreaming spinning top inception time distortion memory illusion psychology Christopher Nolan",
            "cast": "Leonardo DiCaprio Joseph Gordon-Levitt Elliot Page Tom Hardy Cillian Murphy Christopher Nolan",
            "vote_average": 8.4,
            "vote_count": 36000,
            "release_date": "2010-07-15",
            "poster_url": "https://image.tmdb.org/t/p/w500/oYuLEydvwPPTLMkiB19abGvII21.jpg"
        },
        {
            "id": 286217,
            "title": "The Martian",
            "genres": "Science Fiction Drama Adventure",
            "overview": "During a manned mission to Mars, Astronaut Mark Watney is presumed dead after a fierce storm and left behind by his crew. But Watney has survived and finds himself stranded and alone on the hostile planet. With only meager supplies, he must draw upon his ingenuity, wit and spirit to subsist and find a way to signal to Earth that he is alive.",
            "keywords": "mars survival astronaut isolated NASA science botany red planet space rescue communication satellite marooned solitary ingenuity space travel Ridley Scott",
            "cast": "Matt Damon Jessica Chastain Kristen Wiig Jeff Daniels Michael Peña Ridley Scott",
            "vote_average": 8.0,
            "vote_count": 18500,
            "release_date": "2015-09-30",
            "poster_url": "https://image.tmdb.org/t/p/w500/5HexAf12UdW3XDSRUt9204z9Rof.jpg"
        },
        {
            "id": 80752,
            "title": "Gravity",
            "genres": "Science Fiction Thriller Drama",
            "overview": "Dr. Ryan Stone, an engineer on her first space shuttle mission, and veteran astronaut Matt Kowalsky are conducting a space walk when satellite debris strikes their shuttle, destroying it and leaving them floating stranded in deep space with limited oxygen.",
            "keywords": "space debris space shuttle orbit zero gravity survival oxygen running out isolated space walk space station satellite destruction floating panic Alfonso Cuarón",
            "cast": "Sandra Bullock George Clooney Alfonso Cuarón",
            "vote_average": 7.4,
            "vote_count": 14800,
            "release_date": "2013-10-03",
            "poster_url": "https://image.tmdb.org/t/p/w500/kbaT5nOM2j4xXbK2Gk14v6j5Z6s.jpg"
        },
        {
            "id": 329865,
            "title": "Arrival",
            "genres": "Science Fiction Drama Mystery",
            "overview": "Taking place after alien spacecrafts touch down across the globe, an elite team led by expert linguist Louise Banks is brought together to investigate. As mankind teeters on the verge of global war, Banks and the team race against time for answers.",
            "keywords": "alien contact linguistics non linear time alien language communication heptapods spacecraft global crisis translation memory prophecy Denis Villeneuve",
            "cast": "Amy Adams Jeremy Renner Forest Whitaker Denis Villeneuve",
            "vote_average": 7.9,
            "vote_count": 17200,
            "release_date": "2016-11-10",
            "poster_url": "https://image.tmdb.org/t/p/w500/pE12QIqT6n66Qj02W1i7t8Qy8rU.jpg"
        },
        {
            "id": 419704,
            "title": "Ad Astra",
            "genres": "Science Fiction Drama Mystery",
            "overview": "The near future, a time when the solar system is compromised by mysterious power surges. Astronaut Roy McBride undertakes a mission across an unforgiving solar system to uncover the truth about his missing father and his doomed expedition.",
            "keywords": "solar system moon base neptune astronaut space voyage father son connection surge deep space silence loneliness planetary travel James Gray",
            "cast": "Brad Pitt Tommy Lee Jones Ruth Negga Donald Sutherland James Gray",
            "vote_average": 6.1,
            "vote_count": 6200,
            "release_date": "2019-09-17",
            "poster_url": "https://image.tmdb.org/t/p/w500/xBHvZcjRiWy2x4ni0knCjY2j2G2.jpg"
        },
        {
            "id": 335984,
            "title": "Blade Runner 2049",
            "genres": "Science Fiction Mystery Drama",
            "overview": "Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos. K's discovery leads him on a quest to find Rick Deckard, a former LAPD blade runner who has been missing for 30 years.",
            "keywords": "cyberpunk replicant memory artificial intelligence futuristic los angeles neon hologram dystopia identity android synthetic human Denis Villeneuve",
            "cast": "Ryan Gosling Harrison Ford Ana de Armas Sylvia Hoeks Robin Wright Denis Villeneuve",
            "vote_average": 8.0,
            "vote_count": 13500,
            "release_date": "2017-10-04",
            "poster_url": "https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg"
        },
        {
            "id": 438631,
            "title": "Dune",
            "genres": "Science Fiction Adventure Drama",
            "overview": "Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people. As malevolent forces explode into conflict over the planet's exclusive supply of the most precious resource in existence, only those who can conquer their own fear will survive.",
            "keywords": "desert planet spice melange sandworm prophecy house atreides arrakis empire chosen one destiny Denis Villeneuve",
            "cast": "Timothée Chalamet Rebecca Ferguson Oscar Isaac Zendaya Jason Momoa Denis Villeneuve",
            "vote_average": 7.8,
            "vote_count": 11500,
            "release_date": "2021-09-15",
            "poster_url": "https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94wAgMIckC.jpg"
        },
        {
            "id": 693134,
            "title": "Dune: Part Two",
            "genres": "Science Fiction Adventure Drama",
            "overview": "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the known universe, he endeavors to prevent a terrible future only he can foresee.",
            "keywords": "desert war fremen prophecy revenge messiah sandworm holy war spice empress paul atreides Denis Villeneuve",
            "cast": "Timothée Chalamet Zendaya Rebecca Ferguson Javier Bardem Austin Butler Denis Villeneuve",
            "vote_average": 8.5,
            "vote_count": 4800,
            "release_date": "2024-02-27",
            "poster_url": "https://image.tmdb.org/t/p/w500/1pdfLPoLMag8StABMwQw2PxGD2C.jpg"
        },
        {
            "id": 872585,
            "title": "Oppenheimer",
            "genres": "Drama History Science",
            "overview": "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II and the subsequent security clearance hearings.",
            "keywords": "manhattan project atomic bomb physics scientist nuclear quantum mechanics world war ii history trial security clearance Christopher Nolan",
            "cast": "Cillian Murphy Emily Blunt Matt Damon Robert Downey Jr. Florence Pugh Christopher Nolan",
            "vote_average": 8.1,
            "vote_count": 8200,
            "release_date": "2023-07-19",
            "poster_url": "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGvC2z1f2ed.jpg"
        },
        {
            "id": 603,
            "title": "The Matrix",
            "genres": "Science Fiction Action",
            "overview": "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the Earth.",
            "keywords": "simulation simulated reality virtual reality cyberpunk hacker martial arts bullet time red pill choice machines dystopian savior AI Lana Wachowski Lilly Wachowski",
            "cast": "Keanu Reeves Laurence Fishburne Carrie-Anne Moss Hugo Weaving Lana Wachowski Lilly Wachowski",
            "vote_average": 8.2,
            "vote_count": 24800,
            "release_date": "1999-03-30",
            "poster_url": "https://image.tmdb.org/t/p/w500/f89U3w9RAxWvy2L9ov9vA239CjW.jpg"
        },
        {
            "id": 19995,
            "title": "Avatar",
            "genres": "Science Fiction Action Adventure Fantasy",
            "overview": "In the 22nd century, a paraplegic Marine is dispatched to the moon Pandora on a unique mission, but becomes torn between following orders and protecting an alien civilization.",
            "keywords": "pandora alien planet na'vi avatar blue alien unobtanium rainforest exoplanet marine military vs nature James Cameron",
            "cast": "Sam Worthington Zoe Saldana Sigourney Weaver Stephen Lang James Cameron",
            "vote_average": 7.6,
            "vote_count": 30800,
            "release_date": "2009-12-15",
            "poster_url": "https://image.tmdb.org/t/p/w500/kyeqWdyUXW608qlYkRqosgbbJyK.jpg"
        },
        {
            "id": 76600,
            "title": "Avatar: The Way of Water",
            "genres": "Science Fiction Adventure Action",
            "overview": "Set more than a decade after the events of the first film, learn the story of the Sully family, the trouble that follows them, the lengths they go to keep each other safe, the battles they fight to stay alive, and the tragedies they endure.",
            "keywords": "ocean pandora reef clan tulkun water creatures family sanctuary marine invasion James Cameron",
            "cast": "Sam Worthington Zoe Saldana Sigourney Weaver Kate Winslet James Cameron",
            "vote_average": 7.6,
            "vote_count": 11200,
            "release_date": "2022-12-14",
            "poster_url": "https://image.tmdb.org/t/p/w500/t6HIwfg5WKS0EFRsB9FAqFCh me.jpg" if False else "https://image.tmdb.org/t/p/w500/t6HIwfg5WKS0EFRsB9FAqFChmFu.jpg"
        },

        # Batman / Superhero / Dark Action
        {
            "id": 155,
            "title": "The Dark Knight",
            "genres": "Action Crime Drama Thriller",
            "overview": "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.",
            "keywords": "joker gotham city vigilantism anarchy criminal mastermind chaos justice moral dilemma two face hostage Batman Christopher Nolan",
            "cast": "Christian Bale Heath Ledger Aaron Eckhart Michael Caine Gary Oldman Christopher Nolan",
            "vote_average": 8.5,
            "vote_count": 32000,
            "release_date": "2008-07-16",
            "poster_url": "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg"
        },
        {
            "id": 272,
            "title": "Batman Begins",
            "genres": "Action Crime Drama",
            "overview": "Driven by tragedy, billionaire Bruce Wayne devotes his life to uncovering and defeating the corruption that plagues Gotham City. With the help of allies, Wayne adopts the persona of Batman, a fearsome vigilante who uses fear against criminals.",
            "keywords": "origin story league of shadows fear gas Bruce Wayne Gotham corruption martial arts ninja training vigilante Christopher Nolan",
            "cast": "Christian Bale Michael Caine Liam Neeson Katie Holmes Gary Oldman Christopher Nolan",
            "vote_average": 7.7,
            "vote_count": 20500,
            "release_date": "2005-06-10",
            "poster_url": "https://image.tmdb.org/t/p/w500/4MpN4p12i6W92vRKAuB3uI1B4A.jpg"
        },
        {
            "id": 49026,
            "title": "The Dark Knight Rises",
            "genres": "Action Crime Drama Thriller",
            "overview": "Following the death of District Attorney Harvey Dent, Batman assumes responsibility for Dent's crimes to protect the late attorney's reputation and is subsequently hunted by the Gotham City Police Department. Eight years later, Batman encounters the mysterious Selina Kyle and the villainous Bane, a terrorist leader who plans to destroy Gotham City.",
            "keywords": "bane revolution gotham siege nuclear bomb pit prison catwoman retribution batman dark knight trilogy conclusion Christopher Nolan",
            "cast": "Christian Bale Tom Hardy Anne Hathaway Joseph Gordon-Levitt Marion Cotillard Christopher Nolan",
            "vote_average": 7.8,
            "vote_count": 21900,
            "release_date": "2012-07-16",
            "poster_url": "https://image.tmdb.org/t/p/w500/hr0L2aueRs2iAVawgLdyQpLEwGs.jpg"
        },
        {
            "id": 414906,
            "title": "The Batman",
            "genres": "Crime Mystery Thriller Action",
            "overview": "In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.",
            "keywords": "detective riddler serial killer ciphers flooding gotham corrupted politicians noir dark moody Matt Reeves",
            "cast": "Robert Pattinson Zoë Kravitz Paul Dano Colin Farrell Andy Serkis Matt Reeves",
            "vote_average": 7.7,
            "vote_count": 9400,
            "release_date": "2022-03-01",
            "poster_url": "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9w25onhq.jpg"
        },
        {
            "id": 299536,
            "title": "Avengers: Infinity War",
            "genres": "Action Adventure Science Fiction",
            "overview": "As the Avengers and their allies have continued to protect the world from threats too large for any one hero to handle, a new danger has emerged from the cosmic shadows: Thanos. A despot of intergalactic infamy, his goal is to collect all six Infinity Stones, artifacts of unimaginable power, and use them to inflict his twisted will on all of reality.",
            "keywords": "infinity stones thanos cosmic war superheroes marvel crossover universe extinction snap galaxy titan wakanda Russo Brothers",
            "cast": "Robert Downey Jr. Chris Hemsworth Mark Ruffalo Chris Evans Scarlett Johansson Anthony Russo Joe Russo",
            "vote_average": 8.2,
            "vote_count": 28500,
            "release_date": "2018-04-25",
            "poster_url": "https://image.tmdb.org/t/p/w500/7WsyChLLEzcqIFv2VwM2vuW1hvi.jpg"
        },
        {
            "id": 299534,
            "title": "Avengers: Endgame",
            "genres": "Action Adventure Science Fiction",
            "overview": "After the devastating events of Avengers: Infinity War, the universe is in ruins due to the efforts of the Mad Titan, Thanos. With the help of remaining allies, the Avengers must assemble once more in order to undo Thanos' actions and restore order to the universe once and for all, no matter what consequences may be in store.",
            "keywords": "time travel heist undoing snap quantum realm ultimate battle cap iron man assemble sacrifices marvel universe Russo Brothers",
            "cast": "Robert Downey Jr. Chris Evans Mark Ruffalo Chris Hemsworth Scarlett Johansson Anthony Russo Joe Russo",
            "vote_average": 8.2,
            "vote_count": 24700,
            "release_date": "2019-04-24",
            "poster_url": "https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9vKoB3pBGE.jpg"
        },
        {
            "id": 324857,
            "title": "Spider-Man: Into the Spider-Verse",
            "genres": "Animation Action Adventure Science Fiction",
            "overview": "Miles Morales is juggling his life between being a high school student and being a Spider-Man. However, when Wilson 'Kingpin' Fisk uses a super collider, another Spider-Man from another dimension, Peter Parker, accidentally winds up in Miles' dimension.",
            "keywords": "multiverse spider-man miles morales animated comic book art style dimensional rift spider-gwen spider-ham parallel universe leap of faith Bob Persichetti Peter Ramsey Rodney Rothman",
            "cast": "Shameik Moore Jake Johnson Hailee Steinfeld Mahershala Ali Nicolas Cage Bob Persichetti Peter Ramsey Rodney Rothman",
            "vote_average": 8.4,
            "vote_count": 15200,
            "release_date": "2018-12-06",
            "poster_url": "https://image.tmdb.org/t/p/w500/iiZZdoQH2ik1WylikwUtMww23Z1.jpg"
        },

        # Thrillers / Mind Games / Mystery
        {
            "id": 77,
            "title": "Memento",
            "genres": "Mystery Thriller",
            "overview": "Leonard Shelby is tracking down the man who raped and murdered his wife. The difficulty of locating his wife's killer, however, is compounded by the fact that he suffers from a rare, untreatable form of short-term memory loss. Although he can recall details of his life before his accident, Leonard cannot remember what happened fifteen minutes ago, where he's going, or why.",
            "keywords": "short term memory loss polaroid tattoos backwards narrative revenge investigation deception murder mystery Christopher Nolan",
            "cast": "Guy Pearce Carrie-Anne Moss Joe Pantoliano Christopher Nolan",
            "vote_average": 8.2,
            "vote_count": 14200,
            "release_date": "2000-10-11",
            "poster_url": "https://image.tmdb.org/t/p/w500/yuNs09hvpHVU1cBThy99J1wdb2W.jpg"
        },
        {
            "id": 11324,
            "title": "Shutter Island",
            "genres": "Drama Mystery Thriller",
            "overview": "World War II veteran turned U.S. Marshal Teddy Daniels investigates the disappearance of a patient from a hospital for the criminally insane, but his efforts are compromised by his own troubling memories and the warden's suspicious behavior.",
            "keywords": "psychiatric hospital mental asylum island storm lighthouse paranoia trauma twist ending delusion investigator Martin Scorsese",
            "cast": "Leonardo DiCaprio Mark Ruffalo Ben Kingsley Michelle Williams Martin Scorsese",
            "vote_average": 8.2,
            "vote_count": 22800,
            "release_date": "2010-02-14",
            "poster_url": "https://image.tmdb.org/t/p/w500/kve20t2wUZLbdAhxxeF2xR6XqOi.jpg"
        },
        {
            "id": 550,
            "title": "Fight Club",
            "genres": "Drama Thriller",
            "overview": "A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy. Their concept catches on, with underground 'fight clubs' forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.",
            "keywords": "insomnia split personality soap anti consumerism underground fights anarchy Tyler Durden alter ego twist David Fincher",
            "cast": "Brad Pitt Edward Norton Helena Bonham Carter David Fincher",
            "vote_average": 8.4,
            "vote_count": 28000,
            "release_date": "1999-10-15",
            "poster_url": "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg"
        },
        {
            "id": 73,
            "title": "The Prestige",
            "genres": "Drama Mystery Science Fiction",
            "overview": "A mysterious story of two magicians whose intense rivalry leads them on a life-long battle for supremacy -- full of obsession, deceit, and jealousy with dangerous and deadly consequences.",
            "keywords": "stage magicians rivalry illusion obsession teleportation machine Nikola Tesla secret twin twist Christopher Nolan",
            "cast": "Christian Bale Hugh Jackman Scarlett Johansson Michael Caine David Bowie Christopher Nolan",
            "vote_average": 8.2,
            "vote_count": 15800,
            "release_date": "2006-10-19",
            "poster_url": "https://image.tmdb.org/t/p/w500/tRNKG42gYf2h2Z3nN9XpWp4Zz.jpg"
        },
        {
            "id": 24428,
            "title": "The Avengers",
            "genres": "Action Science Fiction Adventure",
            "overview": "When an unexpected enemy threatens global safety and security, Nick Fury, Director of the international peacekeeping agency known as S.H.I.E.L.D., finds himself in need of a team to pull the world back from the brink of disaster. Spanning the globe, a daring recruitment effort begins.",
            "keywords": "superheroes iron man captain america thor hulk loki chitauri alien invasion new york battle Joss Whedon",
            "cast": "Robert Downey Jr. Chris Evans Mark Ruffalo Chris Hemsworth Scarlett Johansson Tom Hiddleston Joss Whedon",
            "vote_average": 7.7,
            "vote_count": 29800,
            "release_date": "2012-04-25",
            "poster_url": "https://image.tmdb.org/t/p/w500/RYMX2wcK3OC5yLvh2LhTfH252.jpg"
        },
        {
            "id": 245891,
            "title": "John Wick",
            "genres": "Action Thriller Crime",
            "overview": "Ex-hitman John Wick comes out of retirement to track down the gangsters that took everything from him. With the New York underworld as his target, John Wick proves to be an unstoppable killing machine.",
            "keywords": "assassin revenge Continental Hotel dog gun fu underground criminal syndicate babayaga Chad Stahelski",
            "cast": "Keanu Reeves Michael Nyqvist Alfie Allen Willem Dafoe Chad Stahelski",
            "vote_average": 7.4,
            "vote_count": 18200,
            "release_date": "2014-10-22",
            "poster_url": "https://image.tmdb.org/t/p/w500/fZPS292wPDmAn2IlJuXtFiUrLrg.jpg"
        },
        {
            "id": 264660,
            "title": "Ex Machina",
            "genres": "Science Fiction Drama Thriller",
            "overview": "Caleb, a 26-year-old coder at the world's largest internet company, wins a competition to spend a week at a private mountain retreat belonging to Nathan, the reclusive CEO of the company. But when Caleb arrives at the remote location he finds that he will have to participate in a strange and fascinating experiment in which he must interact with the world's first true artificial intelligence, housed in the body of a beautiful robot girl.",
            "keywords": "artificial intelligence turing test android manipulation isolated estate tech billionaire deception consciousness Alex Garland",
            "cast": "Domhnall Gleeson Oscar Isaac Alicia Vikander Alex Garland",
            "vote_average": 7.6,
            "vote_count": 12600,
            "release_date": "2015-01-21",
            "poster_url": "https://image.tmdb.org/t/p/w500/dmJw85yaScmR8wd53229.jpg" if False else "https://image.tmdb.org/t/p/w500/7756fV1B16u166m3308F1n81g73.jpg"
        },
        {
            "id": 545611,
            "title": "Everything Everywhere All at Once",
            "genres": "Action Adventure Science Fiction Comedy",
            "overview": "An aging Chinese immigrant is swept up in an insane adventure, in which she alone can save the world by exploring other universes connecting with the lives she could have led.",
            "keywords": "multiverse tax audit bagel chaos martial arts family reconciliation infinite possibilities absurdist comedy Daniels",
            "cast": "Michelle Yeoh Stephanie Hsu Ke Huy Quan Jamie Lee Curtis Daniel Kwan Daniel Scheinert",
            "vote_average": 7.8,
            "vote_count": 5900,
            "release_date": "2022-03-24",
            "poster_url": "https://image.tmdb.org/t/p/w500/r2J02Z2OpNTctZOSN1Y62y2242q.jpg" if False else "https://image.tmdb.org/t/p/w500/w3LxiVYm0RvScCviw2iRChqW2aV.jpg"
        },

        # Classics & Drama
        {
            "id": 278,
            "title": "The Shawshank Redemption",
            "genres": "Drama Crime",
            "overview": "Framed in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at the Shawshank prison, where he puts his accounting skills to work for an amoral warden. During his long stretch in prison, Dufresne comes to be admired by the other inmates -- including an older prisoner named Red -- for his integrity and unquenchable sense of hope.",
            "keywords": "prison escape hope friendship corruption wrongfully accused warden tunnel freedom Frank Darabont",
            "cast": "Tim Robbins Morgan Freeman Bob Gunton William Sadler Frank Darabont",
            "vote_average": 8.7,
            "vote_count": 26000,
            "release_date": "1994-09-23",
            "poster_url": "https://image.tmdb.org/t/p/w500/9cqN1wX1CoEi0CE9y6NKnwcwXy5.jpg"
        },
        {
            "id": 238,
            "title": "The Godfather",
            "genres": "Drama Crime",
            "overview": "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family. When organized crime family patriarch, Vito Corleone bareley survives an attempt on his life, his youngest son, Michael steps in to take care of the would-be killers, launching a campaign of bloody revenge.",
            "keywords": "mafia crime family mafia don mobsters succession retribution godfather new york Francis Ford Coppola",
            "cast": "Marlon Brando Al Pacino James Caan Robert Duvall Diane Keaton Francis Ford Coppola",
            "vote_average": 8.7,
            "vote_count": 19800,
            "release_date": "1972-03-14",
            "poster_url": "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg"
        },
        {
            "id": 680,
            "title": "Pulp Fiction",
            "genres": "Thriller Crime",
            "overview": "A burger-loving hitman, his philosophical partner, a drug-addled gangster's moll, and a washed-up boxer converge in four tales of violence and redemption.",
            "keywords": "non-linear narrative hitmen briefcase mob boss boxing fixed match dance contest Quentin Tarantino",
            "cast": "John Travolta Samuel L. Jackson Uma Thurman Bruce Willis Quentin Tarantino",
            "vote_average": 8.5,
            "vote_count": 27000,
            "release_date": "1994-09-10",
            "poster_url": "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg"
        },
        {
            "id": 13,
            "title": "Forrest Gump",
            "genres": "Comedy Drama Romance",
            "overview": "A man with a low IQ has accomplished great things in his life and been present during significant historic events—each time, discovering that the love of his life, Jenny, remains elusive.",
            "keywords": "historical events running ping pong shrimp boat vietnam war innocence running across america Robert Zemeckis",
            "cast": "Tom Hanks Robin Wright Gary Sinise Sally Field Robert Zemeckis",
            "vote_average": 8.5,
            "vote_count": 26500,
            "release_date": "1994-06-23",
            "poster_url": "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9LLaGFUtR.jpg"
        },
        {
            "id": 244786,
            "title": "Whiplash",
            "genres": "Drama Music",
            "overview": "Under the direction of a ruthless instructor, a talented young drummer will stop at nothing to achieve greatness, even if it means losing his sanity.",
            "keywords": "jazz drumming intense teacher perfectionism ambition obsession conservatory drumming solo Damien Chazelle",
            "cast": "Miles Teller J.K. Simmons Paul Reiser Melissa Benoist Damien Chazelle",
            "vote_average": 8.4,
            "vote_count": 14500,
            "release_date": "2014-10-10",
            "poster_url": "https://image.tmdb.org/t/p/w500/7fn624j5lj3xTme2SgiLCe3ZToD.jpg"
        },
        {
            "id": 155,
            "title": "Gladiator",
            "genres": "Action Drama Adventure",
            "overview": "In the year 180, the death of Emperor Marcus Aurelius throws the Roman Empire into chaos. Maximus Decimus Meridius, one of Rome's most capable and trusted generals, is betrayed by the emperor's jealous son, Commodus. Reduced to a slave and trained as a gladiator, Maximus rises through the ranks of the arena to avenge the murder of his family and emperor.",
            "keywords": "roman empire colosseum gladiator revenge honor emperor arena combat sword fight Ridley Scott",
            "cast": "Russell Crowe Joaquin Phoenix Connie Nielsen Oliver Reed Ridley Scott",
            "vote_average": 8.2,
            "vote_count": 17800,
            "release_date": "2000-05-01",
            "poster_url": "https://image.tmdb.org/t/p/w500/ty8TTHvVJm2L4byY2t2StmXt8Gh.jpg"
        },
        {
            "id": 597,
            "title": "Titanic",
            "genres": "Drama Romance",
            "overview": "101-year-old Rose DeWitt Bukater tells the story of her life aboard the Titanic, 84 years later. A young Rose boards the ship with her mother and fiancé. Meanwhile, Jack Dawson and Fabrizio De Rossi win third-class tickets aboard the ship. Rose tells the story from the ship's departure to the death of Titanic on its first and last voyage.",
            "keywords": "shipwreck luxury liner iceberg forbidden love class struggle ocean tragedy James Cameron",
            "cast": "Leonardo DiCaprio Kate Winslet Billy Zane Kathy Bates James Cameron",
            "vote_average": 7.9,
            "vote_count": 24500,
            "release_date": "1997-11-18",
            "poster_url": "https://image.tmdb.org/t/p/w500/9xjZS2rlVxm8SFx8kPC3aIGCOYg.jpg"
        },
        {
            "id": 120,
            "title": "The Lord of the Rings: The Fellowship of the Ring",
            "genres": "Adventure Fantasy Action",
            "overview": "Young hobbit Frodo Baggins, after inheriting a mysterious ring from his uncle Bilbo, must leave his home and journey to the fires of Mount Doom to destroy the One Ring before the Dark Lord Sauron conquers Middle-earth.",
            "keywords": "middle-earth ring hobbits elves dwarves wizard dark lord fantasy epic quest Peter Jackson",
            "cast": "Elijah Wood Ian McKellen Viggo Mortensen Sean Astin Orlando Bloom Peter Jackson",
            "vote_average": 8.4,
            "vote_count": 24000,
            "release_date": "2001-12-18",
            "poster_url": "https://image.tmdb.org/t/p/w500/6oom5WYQ2yQTMJIbnvbkBL9cHo6.jpg"
        },
        {
            "id": 122,
            "title": "The Lord of the Rings: The Return of the King",
            "genres": "Adventure Fantasy Action",
            "overview": "Aragorn is revealed as the heir to the ancient kings as he, Gandalf and the other members of the broken fellowship struggle to save Gondor from Sauron's forces. Meanwhile, Frodo and Sam bring the Ring closer to the heart of Mordor.",
            "keywords": "epic climax mount doom one ring kingdom war final battle middle-earth coronation Peter Jackson",
            "cast": "Elijah Wood Ian McKellen Viggo Mortensen Sean Astin Orlando Bloom Peter Jackson",
            "vote_average": 8.5,
            "vote_count": 23000,
            "release_date": "2003-12-01",
            "poster_url": "https://image.tmdb.org/t/p/w500/rCAbPtZ6avCjRKBxM2wBgOMkexE.jpg"
        },
        {
            "id": 278927,
            "title": "The Jungle Book",
            "genres": "Family Adventure Drama Fantasy",
            "overview": "A man-cub named Mowgli who has been raised by a family of wolves. But Mowgli finds he is no longer welcome in the jungle when fearsome tiger Shere Khan, who bears the scars of Man, promises to eliminate what he sees as a threat.",
            "keywords": "jungle animals tiger Mowgli wolf pack bear talking animals Jon Favreau",
            "cast": "Neel Sethi Bill Murray Ben Kingsley Idris Elba Jon Favreau",
            "vote_average": 6.9,
            "vote_count": 7500,
            "release_date": "2016-04-07",
            "poster_url": "https://image.tmdb.org/t/p/w500/tWqA8bCh5tmKJviWzZ2vYhGfsWb.jpg"
        }
    ]

    df = pd.DataFrame(movies_data)
    
    # Create combined tags column for Content-Based Filtering
    # Tags = Genres + Overview + Keywords + Cast
    df['tags'] = df['genres'] + " " + df['overview'] + " " + df['keywords'] + " " + df['cast']
    df['tags'] = df['tags'].apply(lambda x: x.lower() if isinstance(x, str) else "")

    print(f"Dataset successfully created with {len(df)} movies!")
    
    # Save dataset to CSV and Pickle
    data_dir = os.path.dirname(os.path.abspath(__file__))
    df_path = os.path.join(data_dir, "movies.pkl")
    with open(df_path, "wb") as f:
        pickle.dump(df, f)
    
    csv_path = os.path.join(data_dir, "movies.csv")
    df.to_csv(csv_path, index=False)
    
    print(f"Saved dataset to {df_path} and {csv_path}")
    return df

if __name__ == "__main__":
    build_dataset()
