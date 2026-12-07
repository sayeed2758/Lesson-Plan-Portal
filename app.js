/* EZEE VISION CHAMPUA — Unified browser script bundle 1.3.0. Modules below are kept in dependency order. */

/* ===== Consolidated from script.js ===== */

(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const storageKey = 'ezeeVisionLessonPortal.settings.v3';

  const soundPacks = [
    { id: 'glass', name: 'Modern Glass', category: 'Popular', icon: '✨', description: 'Crisp tactile pops & soft chimes' },
    { id: 'cyber', name: 'Cyberpunk Neon', category: 'High-Tech', icon: '⚡', description: 'Futuristic electronic laser sweeps & synth' },
    { id: 'arcade', name: '8-Bit Arcade', category: 'Gaming', icon: '👾', description: 'Classic coin chimes & chip blips' },
    { id: 'thock', name: 'Mechanical Thock', category: 'Tactile', icon: '⌨️', description: 'Satisfying deep switch clacks & springs' },
    { id: 'crystal', name: 'Crystal Chimes', category: 'Smooth', icon: '🔮', description: 'Sparkling harmonic glass bells' },
    { id: 'water', name: 'Water Drops', category: 'Playful', icon: '💧', description: 'Playful organic water drop pops' },
    { id: 'warp', name: 'Sci-Fi Warp', category: 'Sci-Fi', icon: '🚀', description: 'Interstellar hyperspace pulse & sweep' },
    { id: 'laser', name: 'Laser Blaster', category: 'Action', icon: '🔫', description: 'Twin plasma blaster pew bursts' },
    { id: 'lofi', name: 'Soft Lo-Fi', category: 'Chill', icon: '☕', description: 'Warm mellow Rhodes keys & soft taps' },
    { id: 'wood', name: 'Zen Woodblock', category: 'Minimal', icon: '🎋', description: 'Natural acoustic bamboo knocks' },
    { id: 'bass', name: 'Heavy 808 Bass', category: 'Punchy', icon: '💣', description: 'Deep punchy sub-bass kicks & drops' },
    { id: 'zap', name: 'Electric Zap', category: 'Shock', icon: '⚡', description: 'High-voltage sparks & energy arcs' }
  ];

  const themes = { purple: 'Purple White', sage: 'Sage Botanical', gold: 'Royal Gold', dark: 'Dark Violet' };

  // Class 6 syllabus database. Names/topics are stored as dropdown labels only; no textbook pages or scans are included.
  const SYLLABUS_DATA = {
  "6": {
    "English Literature": {
      "Poorvi — Unit 1: Fables and Folk Tales": [
        {
          "name": "Chapter 1: A Bottle of Dew",
          "topics": []
        },
        {
          "name": "Chapter 2: The Raven and the Fox",
          "topics": []
        },
        {
          "name": "Chapter 3: Rama to the Rescue",
          "topics": []
        }
      ],
      "Poorvi — Unit 2: Friendship": [
        {
          "name": "Chapter 4: The Unlikely Best Friends",
          "topics": []
        },
        {
          "name": "Chapter 5: A Friend's Prayer",
          "topics": []
        },
        {
          "name": "Chapter 6: The Chair",
          "topics": []
        }
      ],
      "Poorvi — Unit 3: Nurturing Nature": [
        {
          "name": "Chapter 7: Neem Baba",
          "topics": []
        },
        {
          "name": "Chapter 8: What a Bird Thought",
          "topics": []
        },
        {
          "name": "Chapter 9: Spices That Heal Us",
          "topics": []
        }
      ],
      "Poorvi — Unit 4: Sports and Wellness": [
        {
          "name": "Chapter 10: Change of Heart",
          "topics": []
        },
        {
          "name": "Chapter 11: The Winner",
          "topics": []
        },
        {
          "name": "Chapter 12: Yoga: A Way of Life",
          "topics": []
        }
      ],
      "Poorvi — Unit 5: Culture and Tradition": [
        {
          "name": "Chapter 13: Hamara Bharat — Incredible India!",
          "topics": []
        },
        {
          "name": "Chapter 14: The Kites",
          "topics": []
        },
        {
          "name": "Chapter 15: Ila Sachani: Embroidering Dreams with Her Feet",
          "topics": []
        },
        {
          "name": "Chapter 16: National War Memorial",
          "topics": []
        }
      ]
    },
    "Mathematics": {
      "Ganita Prakash": [
        {
          "name": "Chapter 1: Patterns in Mathematics",
          "topics": [
            "1.1 What is Mathematics?",
            "1.2 Patterns in Numbers",
            "1.3 Visualising Number Sequences",
            "1.4 Relations Among Number Sequences",
            "1.5 Patterns in Shapes",
            "1.6 Relation to Number Sequences"
          ]
        },
        {
          "name": "Chapter 2: Lines and Angles",
          "topics": [
            "2.1 Point",
            "2.2 Line Segment",
            "2.3 Line",
            "2.4 Ray",
            "2.5 Angle",
            "2.6 Comparing Angles",
            "2.7 Making Rotating Arms",
            "2.8 Special Types of Angles",
            "2.9 Measuring Angles",
            "2.10 Drawing Angles",
            "2.11 Types of Angles and Their Measures"
          ]
        },
        {
          "name": "Chapter 3: Number Play",
          "topics": [
            "3.1 Numbers Can Tell Us Things",
            "3.2 Supercells",
            "3.3 Patterns of Numbers on the Number Line",
            "3.4 Playing with Digits",
            "3.5 Pretty Palindromic Patterns",
            "3.6 The Magic Number of Kaprekar",
            "3.7 Clock and Calendar Numbers",
            "3.8 Mental Math",
            "3.9 Playing with Number Patterns",
            "3.10 An Unsolved Mystery — the Collatz Conjecture!",
            "3.11 Simple Estimation",
            "3.12 Games and Winning Strategies"
          ]
        },
        {
          "name": "Chapter 4: Data Handling and Presentation",
          "topics": [
            "4.1 Collecting and Organising Data",
            "4.2 Pictographs",
            "4.3 Bar Graphs",
            "4.4 Drawing a Bar Graph",
            "4.5 Artistic and Aesthetic Considerations"
          ]
        },
        {
          "name": "Chapter 5: Prime Time",
          "topics": [
            "5.1 Common Multiples and Common Factors",
            "5.2 Prime Numbers",
            "5.3 Co-prime Numbers for Safekeeping Treasures",
            "5.4 Prime Factorisation",
            "5.5 Divisibility Tests",
            "5.6 Fun with Numbers"
          ]
        },
        {
          "name": "Chapter 6: Perimeter and Area",
          "topics": [
            "6.1 Perimeter",
            "6.2 Area",
            "6.3 Area of a Triangle"
          ]
        },
        {
          "name": "Chapter 7: Fractions",
          "topics": [
            "7.1 Fractional Units and Equal Shares",
            "7.2 Fractional Units as Parts of a Whole",
            "7.3 Measuring Using Fractional Units",
            "7.4 Marking Fraction Lengths on the Number Line",
            "7.5 Mixed Fractions",
            "7.6 Equivalent Fractions",
            "7.7 Comparing Fractions",
            "7.8 Addition and Subtraction of Fractions",
            "7.9 A Pinch of History"
          ]
        },
        {
          "name": "Chapter 8: Playing with Constructions",
          "topics": [
            "8.1 Artwork",
            "8.2 Squares and Rectangles",
            "8.3 Constructing Squares and Rectangles",
            "8.4 An Exploration in Rectangles",
            "8.5 Exploring Diagonals of Rectangles and Squares",
            "8.6 Points Equidistant from Two Given Points"
          ]
        },
        {
          "name": "Chapter 9: Symmetry",
          "topics": [
            "9.1 Line of Symmetry",
            "9.2 Rotational Symmetry"
          ]
        },
        {
          "name": "Chapter 10: The Other Side of Zero",
          "topics": [
            "10.1 Bela's Building of Fun",
            "10.2 The Token Model",
            "10.3 Integers in Other Places",
            "10.4 Explorations with Integers",
            "10.5 A Pinch of History"
          ]
        }
      ]
    },
    "Science": {
      "Curiosity": [
        {
          "name": "Chapter 1: The Wonderful World of Science",
          "topics": []
        },
        {
          "name": "Chapter 2: Diversity in the Living World",
          "topics": [
            "2.1 Diversity in Plants and Animals Around Us",
            "2.2 How to Group Plants and Animals?",
            "2.2.1 How to Group Plants?",
            "2.2.2 How to Group Animals?",
            "2.3 Plants and Animals in Different Surroundings"
          ]
        },
        {
          "name": "Chapter 3: Mindful Eating: A Path to a Healthy Body",
          "topics": [
            "3.1 What Do We Eat?",
            "3.1.1 Food in Different Regions",
            "3.1.2 How Have Cooking Practices Changed Over Time?",
            "3.2 What Are the Components of Food?",
            "3.3 How to Test Different Components of Food?",
            "3.3.1 Test for Starch",
            "3.3.2 Test for Fats",
            "3.3.3 Test for Proteins",
            "3.4 Balanced Diet",
            "3.5 Millets: Nutrition-rich Cereals",
            "3.6 Food Miles: From Farm to Our Plate"
          ]
        },
        {
          "name": "Chapter 4: Exploring Magnets",
          "topics": [
            "4.1 Magnetic and Non-magnetic Materials",
            "4.2 Poles of a Magnet",
            "4.3 Finding Directions",
            "4.4 Attraction and Repulsion between Magnets",
            "4.5 Fun with Magnets"
          ]
        },
        {
          "name": "Chapter 5: Measurement of Length and Motion",
          "topics": [
            "5.1 How Do We Measure?",
            "5.2 Standard Units",
            "5.3 Correct Way of Measuring Length",
            "5.4 Measuring the Length of a Curved Line",
            "5.5 Describing Position",
            "5.6 Moving Things",
            "5.7 Types of Motion"
          ]
        },
        {
          "name": "Chapter 6: Materials Around Us",
          "topics": [
            "6.1 Observing Objects Around Us",
            "6.2 How to Group Materials?",
            "6.3 What Are the Different Properties of Materials?",
            "6.3.1 Observe and Identify Appearance of Materials",
            "6.3.2 Which Materials Are Hard?",
            "6.3.3 Explore Materials Through Which One Can See or Cannot See",
            "6.3.4 What Is Soluble in Water; What Is Not?",
            "6.3.5 How Heavy or Light?",
            "6.3.6 Space and Volume",
            "6.4 What Is Matter?"
          ]
        },
        {
          "name": "Chapter 7: Temperature and Its Measurement",
          "topics": [
            "7.1 Hot or Cold?",
            "7.2 Temperature",
            "7.3 Measuring Temperature",
            "7.3.1 Clinical Thermometer",
            "7.3.2 Laboratory Thermometer",
            "7.3.3 Air Temperature"
          ]
        },
        {
          "name": "Chapter 8: A Journey Through States of Water",
          "topics": [
            "8.1 Investigating Water's Disappearing Act",
            "8.2 Another Mystery",
            "8.3 What Are the Different States of Water?",
            "8.4 How Can We Change the States of Water?",
            "8.5 How Can Water Be Evaporated Faster or Slower?",
            "8.6 Cooling Effect",
            "8.7 How Do Clouds Give Us Rain?"
          ]
        },
        {
          "name": "Chapter 9: Methods of Separation in Everyday Life",
          "topics": [
            "Activity 9.1",
            "Activity 9.2",
            "Activity 9.3",
            "Activity 9.4",
            "Activity 9.5",
            "Activity 9.6"
          ]
        },
        {
          "name": "Chapter 10: Living Creatures: Exploring Their Characteristics",
          "topics": [
            "10.1 What Sets the Living Apart from the Non-living?",
            "10.2 Essential Conditions for Germination of a Seed",
            "10.3 Growth and Movement in Plants",
            "10.4 Life Cycle of a Plant",
            "10.5 Life Cycle of Animals",
            "10.5.1 Life Cycle of a Mosquito",
            "10.5.2 Life Cycle of a Frog"
          ]
        },
        {
          "name": "Chapter 11: Nature's Treasures",
          "topics": [
            "11.1 Air",
            "11.2 Water",
            "11.3 Energy from the Sun",
            "11.4 Forests",
            "11.5 Soil, Rocks and Minerals",
            "11.6 Fossil Fuels",
            "11.7 Natural Resources: Renewable and Non-renewable",
            "11.8 Resources We Use"
          ]
        },
        {
          "name": "Chapter 12: Beyond Earth",
          "topics": [
            "12.1 Stars and Constellations",
            "12.2 Night Sky Watching",
            "12.3 Our Solar System",
            "12.4 The Milky Way Galaxy"
          ]
        }
      ]
    },
    "Social Science": {
      "Exploring Society: India and Beyond": [
        {
          "name": "Chapter 1: Locating Places on the Earth",
          "topics": [
            "A Map and Its Components",
            "Mapping the Earth",
            "Understanding Coordinates",
            "Latitudes",
            "Longitudes",
            "Understanding Time Zones"
          ]
        },
        {
          "name": "Chapter 2: Oceans and Continents",
          "topics": [
            "The Distribution of Water and Land on the Earth",
            "Oceans",
            "Oceans and Disasters",
            "Continents",
            "Islands",
            "Oceans and Life"
          ]
        },
        {
          "name": "Chapter 3: Landforms and Life",
          "topics": [
            "Introduction",
            "Mountains",
            "Mountain Environment",
            "Life in the Mountains",
            "Plateaus",
            "Plains",
            "Life in the Plains"
          ]
        },
        {
          "name": "Chapter 4: Timeline and Sources of History",
          "topics": [
            "How Do We Learn About the Past?",
            "How Is Time Measured in History?",
            "What Are the Sources of History?",
            "The Beginnings of Human History",
            "The First Crops"
          ]
        },
        {
          "name": "Chapter 5: India, That Is Bharat",
          "topics": [
            "How Indians Named India",
            "How Foreigners Named India"
          ]
        },
        {
          "name": "Chapter 6: The Beginnings of Indian Civilisation",
          "topics": [
            "What Is a Civilisation?",
            "From Village to City",
            "Town Planning",
            "Water Management",
            "What Did the Harappans Eat?",
            "A Brisk Trade",
            "The End or a New Beginning?"
          ]
        },
        {
          "name": "Chapter 7: India's Cultural Roots",
          "topics": [
            "The Vedas and Vedic Culture",
            "What Are the Vedas?",
            "Vedic Society",
            "Vedic Schools of Thought",
            "Buddhism",
            "Jainism",
            "A Jain Story",
            "Folk and Tribal Roots"
          ]
        },
        {
          "name": "Chapter 8: Unity in Diversity, or Many in the One",
          "topics": [
            "A Rich Diversity",
            "Food for All",
            "Textiles and Clothing",
            "Festivals Galore",
            "An Epic Spread"
          ]
        },
        {
          "name": "Chapter 9: Family and Community",
          "topics": [
            "Family",
            "Roles and Responsibilities",
            "Community"
          ]
        },
        {
          "name": "Chapter 10: Grassroots Democracy — Part 1: Governance",
          "topics": [
            "Introduction",
            "Three Organs of Government",
            "Three Levels of Government",
            "Dr. A.P.J. Abdul Kalam",
            "Democracy"
          ]
        },
        {
          "name": "Chapter 11: Grassroots Democracy — Part 2: Local Government in Rural Areas",
          "topics": [
            "Panchayati Raj System",
            "Gram Panchayat",
            "Exemplary Sarpanchs",
            "Child-Friendly Panchayat Initiative",
            "Panchayat Samiti and Zila Parishad"
          ]
        },
        {
          "name": "Chapter 12: Grassroots Democracy — Part 3: Local Government in Urban Areas",
          "topics": [
            "Introduction",
            "Urban Local Bodies"
          ]
        },
        {
          "name": "Chapter 13: The Value of Work",
          "topics": [
            "Economic Activities",
            "Types of Economic Activities",
            "The Importance of Non-Economic Activities",
            "Sevā: Selfless Service",
            "The Strength of Community Participation"
          ]
        },
        {
          "name": "Chapter 14: Economic Activities Around Us",
          "topics": [
            "Introduction",
            "The Classification of Economic Activities into Economic Sectors",
            "Primary Activities",
            "Secondary Activities",
            "Tertiary Activities",
            "Interdependence Among Sectors",
            "Dairy Cooperative: From Farm to Plate"
          ]
        }
      ]
    }
  },
  "7": {
    "English Literature": {
      "Poorvi — Unit 1: Learning Together": [
        {
          "name": "Chapter 1: The Day the River Spoke",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Try Again",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 2: Three Days to See",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 2: Wit and Humour": [
        {
          "name": "Chapter 3: Animals, Birds, and Dr. Dolittle",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: A Funny Man",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 4: Say the Right Thing",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 3: Dreams and Discoveries": [
        {
          "name": "Chapter 5: My Brother’s Great Invention",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Paper Boats",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 6: North, South, East, West",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 4: Travel and Adventure": [
        {
          "name": "Chapter 7: The Tunnel",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Travel",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 8: Conquering the Summit",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 5: Bravehearts": [
        {
          "name": "Chapter 9: A Homage to Our Brave Soldiers",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: My Dear Soldiers",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 10: Rani Abbakka",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Prakash — Part I": [
        {
          "name": "Chapter 1: Large Numbers Around Us",
          "topics": [
            "1.1 A Lakh Varieties!",
            "1.2 Land of Tens",
            "1.3 Of Crores and Crores!",
            "1.4 Exact and Approximate Values",
            "1.5 Patterns in Products",
            "1.6 Did You Ever Wonder…?"
          ]
        },
        {
          "name": "Chapter 2: Arithmetic Expressions",
          "topics": [
            "2.1 Simple Expressions",
            "2.2 Reading and Evaluating Complex Expressions"
          ]
        },
        {
          "name": "Chapter 3: A Peek Beyond the Point",
          "topics": [
            "3.1 The Need for Smaller Units",
            "3.2 A Tenth Part",
            "3.3 A Hundredth Part",
            "3.4 Decimal Place Value",
            "3.5 Units of Measurement",
            "3.6 Locating and Comparing Decimals",
            "3.7 Addition and Subtraction of Decimals",
            "3.8 More on the Decimal System"
          ]
        },
        {
          "name": "Chapter 4: Expressions Using Letter-Numbers",
          "topics": [
            "4.1 The Notion of Letter-Numbers",
            "4.2 Revisiting Arithmetic Expressions",
            "4.3 Omission of the Multiplication Symbol",
            "4.4 Simplification of Algebraic Expressions",
            "4.5 Pick Patterns and Reveal Relationships"
          ]
        },
        {
          "name": "Chapter 5: Parallel and Intersecting Lines",
          "topics": [
            "5.1 Across the Line",
            "5.2 Intersecting Lines",
            "5.3 Between Lines",
            "5.4 Parallel and Perpendicular Lines in Paper Folding",
            "5.5 Transversals",
            "5.6 Corresponding Angles",
            "5.7 Drawing Parallel Lines",
            "5.8 Alternate Angles",
            "5.9 Parallel Illusions"
          ]
        },
        {
          "name": "Chapter 6: Number Play",
          "topics": [
            "6.1 Numbers Tell Us Things",
            "6.2 Picking Parity",
            "6.3 Some Explorations in Grids",
            "6.4 Virahanka–Fibonacci Numbers",
            "6.5 Digits in Disguise"
          ]
        },
        {
          "name": "Chapter 7: A Tale of Three Intersecting Lines",
          "topics": [
            "7.1 Equilateral Triangles",
            "7.2 Constructing a Triangle When Its Sides Are Given",
            "7.3 Constructing Triangles with Given Sides and Angles",
            "7.4 Constructions Related to Altitudes",
            "7.5 Types of Triangles"
          ]
        },
        {
          "name": "Chapter 8: Working with Fractions",
          "topics": [
            "8.1 Multiplication of Fractions",
            "8.2 Division of Fractions",
            "8.3 Problems Involving Fractions"
          ]
        }
      ],
      "Ganita Prakash — Part II": [
        {
          "name": "Chapter 9: Geometric Twins",
          "topics": [
            "Geometric Twins",
            "Congruence of Triangles",
            "Angles of Isosceles Triangles",
            "Angles of Equilateral Triangles"
          ]
        },
        {
          "name": "Chapter 10: Operations with Integers",
          "topics": [
            "A Quick Recap of Integers",
            "Multiplication of Integers",
            "Properties of Integer Multiplication",
            "Word Problems with Integers"
          ]
        },
        {
          "name": "Chapter 11: Finding Common Ground",
          "topics": [
            "Greatest Common Divisor (GCD)",
            "Least Common Multiple (LCM)",
            "Common Factors and Multiples",
            "Patterns and Properties",
            "Efficient Procedures"
          ]
        },
        {
          "name": "Chapter 12: Another Peek Beyond the Point",
          "topics": [
            "A Quick Recap of Decimals",
            "Decimal Multiplication",
            "Decimal Division",
            "Estimation and Checking Answers"
          ]
        },
        {
          "name": "Chapter 13: Connecting the Dots…",
          "topics": [
            "Questions and Statements",
            "Representative Values",
            "Visualising Data",
            "Data Detective",
            "Interpreting Data Displays"
          ]
        },
        {
          "name": "Chapter 14: Constructions and Tilings",
          "topics": [
            "Geometric Constructions",
            "Constructing Shapes",
            "Tiling",
            "Patterns Using Tiles"
          ]
        },
        {
          "name": "Chapter 15: Finding the Unknown",
          "topics": [
            "Finding Unknown Values",
            "Solving Equations Systematically",
            "Checking Solutions",
            "Common Errors and Corrections",
            "A Pinch of History"
          ]
        }
      ]
    },
    "Science": {
      "Curiosity": [
        {
          "name": "Chapter 1: The Ever-Evolving World of Science",
          "topics": [
            "Science as a Way of Thinking",
            "Observation and Exploration",
            "Asking Questions and Testing Ideas",
            "Patterns in Nature",
            "Interconnection of Scientific Ideas"
          ]
        },
        {
          "name": "Chapter 2: Exploring Substances: Acidic, Basic and Neutral",
          "topics": [
            "Acids, Bases and Salts",
            "Identifying Acidic and Basic Substances",
            "Natural Indicators",
            "Synthetic Indicators",
            "Neutralisation Reaction",
            "Neutralisation in Everyday Life"
          ]
        },
        {
          "name": "Chapter 3: Electricity: Circuits and Their Components",
          "topics": [
            "Electric Cells and Batteries",
            "Bulb, Switch and Connecting Wires",
            "Making a Complete Electric Circuit",
            "Circuit Diagrams and Symbols",
            "Conductors and Insulators",
            "Troubleshooting a Simple Circuit"
          ]
        },
        {
          "name": "Chapter 4: The World of Metals and Non-metals",
          "topics": [
            "Physical Properties of Metals",
            "Malleability and Ductility",
            "Sonority and Conductivity",
            "Properties of Non-metals",
            "Uses of Metals and Non-metals",
            "Reaction of Iron with Air and Water"
          ]
        },
        {
          "name": "Chapter 5: Changes Around Us: Physical and Chemical",
          "topics": [
            "Physical Changes",
            "Chemical Changes",
            "Reversible and Irreversible Changes",
            "Signs of a Chemical Change",
            "Combustion and Rusting",
            "Changes in Nature and Everyday Life"
          ]
        },
        {
          "name": "Chapter 6: Adolescence: A Stage of Growth and Change",
          "topics": [
            "Growing Up and Adolescence",
            "Changes During Puberty",
            "Secondary Sexual Characteristics",
            "Hormones and Their Role",
            "Reproductive Maturity",
            "Nutrition, Hygiene and Healthy Habits"
          ]
        },
        {
          "name": "Chapter 7: Heat Transfer in Nature",
          "topics": [
            "Heat and Temperature",
            "Conduction",
            "Convection",
            "Radiation",
            "Land Breeze and Sea Breeze",
            "Water Cycle and Heat Transfer"
          ]
        },
        {
          "name": "Chapter 8: Measurement of Time and Motion",
          "topics": [
            "Traditional Methods of Measuring Time",
            "Modern Time Measurement",
            "Oscillation and Time Period",
            "Simple Pendulum",
            "Distance and Speed",
            "Uniform and Non-uniform Motion"
          ]
        },
        {
          "name": "Chapter 9: Life Processes in Animals",
          "topics": [
            "Nutrition and Digestion in Animals",
            "Human Digestive System",
            "Breathing and Respiration",
            "Respiration in Different Animals",
            "Transport of Materials in Animals",
            "Excretion and Removal of Wastes"
          ]
        },
        {
          "name": "Chapter 10: Life Processes in Plants",
          "topics": [
            "Requirements for Plant Growth",
            "Photosynthesis",
            "Stomata and Exchange of Gases",
            "Transport of Water and Minerals",
            "Transport of Food in Plants",
            "Respiration in Plants"
          ]
        },
        {
          "name": "Chapter 11: Light: Shadows and Reflections",
          "topics": [
            "Sources of Light",
            "Straight-line Travel of Light",
            "Transparent, Translucent and Opaque Materials",
            "Formation and Properties of Shadows",
            "Reflection in a Plane Mirror",
            "Pinhole Camera, Periscope and Kaleidoscope"
          ]
        },
        {
          "name": "Chapter 12: Earth, Moon, and the Sun",
          "topics": [
            "The Sun and the Earth-Moon System",
            "Rotation of the Earth and Day-Night",
            "Revolution of the Earth and Seasons",
            "Phases and Movement of the Moon",
            "Solar Eclipse",
            "Lunar Eclipse"
          ]
        }
      ]
    },
    "Social Science": {
      "Exploring Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Geographical Diversity of India",
          "topics": [
            "The Himalayan Mountains",
            "The Northern Plains",
            "The Peninsular Plateau",
            "The Thar Desert",
            "Coastal Plains and Islands",
            "How Geography Shapes Life"
          ]
        },
        {
          "name": "Chapter 2: Understanding the Weather",
          "topics": [
            "Weather and Its Elements",
            "Temperature and Rainfall",
            "Air Pressure and Wind",
            "Humidity and Clouds",
            "Weather Instruments and Records",
            "Daily Weather Changes"
          ]
        },
        {
          "name": "Chapter 3: Climates of India",
          "topics": [
            "Weather and Climate",
            "Factors Affecting India’s Climate",
            "The Monsoon",
            "Seasons of India",
            "Regional Climatic Differences",
            "Climate and Human Activities"
          ]
        },
        {
          "name": "Chapter 4: New Beginnings: Cities and States",
          "topics": [
            "Sources for Studying Early Medieval India",
            "Growth of Cities and Towns",
            "Emergence of Regional States",
            "Trade and Craft Production",
            "Political and Social Changes"
          ]
        },
        {
          "name": "Chapter 5: The Rise of Empires",
          "topics": [
            "Emergence of Large Kingdoms",
            "Formation and Expansion of Empires",
            "Administration and Governance",
            "Trade, Agriculture and Revenue",
            "Military Organisation and Society"
          ]
        },
        {
          "name": "Chapter 6: The Age of Reorganisation",
          "topics": [
            "Political Changes after Large Empires",
            "Regional Powers and Kingdoms",
            "New Political Arrangements",
            "Changes in Society and Economy",
            "Cultural and Religious Developments"
          ]
        },
        {
          "name": "Chapter 7: The Gupta Era: An Age of Tireless Creativity",
          "topics": [
            "Gupta Political History",
            "Administration and Economy",
            "Literature and Education",
            "Science and Mathematics",
            "Art, Architecture and Sculpture",
            "Trade and Cultural Achievements"
          ]
        },
        {
          "name": "Chapter 8: How the Land Becomes Sacred",
          "topics": [
            "Sacred Geography",
            "Rivers, Mountains and Pilgrimage Sites",
            "Sacred Landscapes and Traditions",
            "Pilgrimage Networks",
            "People, Place and Belief"
          ]
        },
        {
          "name": "Chapter 9: From the Rulers to the Ruled: Types of Governments",
          "topics": [
            "Meaning of Government",
            "Monarchy and Other Forms of Rule",
            "Democracy and Republics",
            "Who Holds Power?",
            "Participation and Accountability"
          ]
        },
        {
          "name": "Chapter 10: The Constitution of India — An Introduction",
          "topics": [
            "Why a Constitution Is Needed",
            "Making of the Indian Constitution",
            "The Preamble",
            "Key Constitutional Values",
            "Rights and Duties",
            "Constitution as the Supreme Law"
          ]
        },
        {
          "name": "Chapter 11: From Barter to Money",
          "topics": [
            "Barter and Its Limitations",
            "Need for a Medium of Exchange",
            "Evolution of Money",
            "Forms of Modern Money",
            "Functions of Money",
            "Digital Payments and Safe Transactions"
          ]
        },
        {
          "name": "Chapter 12: Understanding Markets",
          "topics": [
            "What Is a Market?",
            "Buyers and Sellers",
            "Demand and Supply",
            "Price and Exchange",
            "Different Types of Markets",
            "Markets in Everyday Life"
          ]
        }
      ],
      "Exploring Society: India and Beyond — Part II": [
        {
          "name": "Chapter 1: The Story of Indian Farming",
          "topics": [
            "Agriculture and Its Importance",
            "Types of Farming",
            "Crops and Cropping Seasons",
            "Irrigation and Agricultural Practices",
            "Farmers, Markets and Technology",
            "Challenges in Agriculture"
          ]
        },
        {
          "name": "Chapter 2: India and Her Neighbours",
          "topics": [
            "India’s Geographical Neighbours",
            "Land and Maritime Boundaries",
            "Historical and Cultural Connections",
            "Trade and Connectivity",
            "Regional Cooperation"
          ]
        },
        {
          "name": "Chapter 3: Empires and Kingdoms: 6th to 10th Centuries",
          "topics": [
            "Political Landscape after the Gupta Period",
            "Regional Kingdoms",
            "Major Dynasties and Rulers",
            "Administration and Warfare",
            "Culture, Temples and Trade"
          ]
        },
        {
          "name": "Chapter 4: Turning Tides: 11th and 12th Centuries",
          "topics": [
            "Political Changes in the 11th Century",
            "Regional Powers and Conflicts",
            "New Invasions and Encounters",
            "Changes in Administration",
            "Continuity and Change in Society"
          ]
        },
        {
          "name": "Chapter 5: India, a Home to Many",
          "topics": [
            "India’s Cultural Diversity",
            "Languages and Communities",
            "Migration and Cultural Exchange",
            "Religious and Philosophical Traditions",
            "Unity in Diversity"
          ]
        },
        {
          "name": "Chapter 6: The State, the Government, and You",
          "topics": [
            "Meaning of State and Government",
            "Citizens and the State",
            "Public Services",
            "Rules, Laws and Institutions",
            "Participation and Accountability"
          ]
        },
        {
          "name": "Chapter 7: Infrastructure: Engine of India’s Development",
          "topics": [
            "Meaning and Types of Infrastructure",
            "Transport Networks",
            "Communication and Digital Infrastructure",
            "Energy, Water and Sanitation",
            "Infrastructure and Economic Development"
          ]
        },
        {
          "name": "Chapter 8: Banks and the Magic of Finance",
          "topics": [
            "Why Banks Are Needed",
            "Savings and Deposits",
            "Loans and Interest",
            "Banking Services",
            "Digital Banking and Financial Safety",
            "Financial Inclusion"
          ]
        }
      ]
    }
  },
  "8": {
    "English Literature": {
      "Poorvi — Unit 1: Wit and Wisdom": [
        {
          "name": "Chapter 1: The Wit that Won Hearts",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 2: A Concrete Example",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 3: Wisdom Paves the Way",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 2: Values and Dispositions": [
        {
          "name": "Chapter 4: A Tale of Valour: Major Somnath Sharma and the Battle of Badgam",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Somebody’s Mother",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 5: Verghese Kurien — I Too Had a Dream",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 3: Mystery and Magic": [
        {
          "name": "Chapter 6: The Case of the Fifth Word",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 7: The Magic Brush of Dreams",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 8: Spectacular Wonders",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 4: Environment": [
        {
          "name": "Chapter 9: The Cherry Tree",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Harvest Hymn",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        },
        {
          "name": "Chapter 10: Waiting for the Rain",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ],
      "Poorvi — Unit 5: Science and Curiosity": [
        {
          "name": "Chapter 11: Feathered Friend",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 12: Magnifying Glass",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 13: Bibha Chowdhuri: The Beam of Light that Lit the Path for Women in Indian Science",
          "topics": [
            "Reading and Explanation",
            "Theme, Message and Values",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Comprehension and Text-based Questions"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Prakash — Part I": [
        {
          "name": "Chapter 1: A Square and a Cube",
          "topics": [
            "Squares of Natural Numbers",
            "Patterns in Square Numbers",
            "Square Roots",
            "Cubes of Natural Numbers",
            "Cube Roots",
            "Perfect Squares and Perfect Cubes"
          ]
        },
        {
          "name": "Chapter 2: Power Play",
          "topics": [
            "Powers and Exponents",
            "Repeated Multiplication",
            "Laws of Exponents",
            "Powers of 10",
            "Large Numbers in Exponential Form",
            "Scientific Notation"
          ]
        },
        {
          "name": "Chapter 3: A Story of Numbers",
          "topics": [
            "Evolution of Number Systems",
            "Number Symbols in Ancient Civilisations",
            "Place Value Systems",
            "Decimal Number System",
            "Zero and Its Importance",
            "Comparing Numeral Systems"
          ]
        },
        {
          "name": "Chapter 4: Quadrilaterals",
          "topics": [
            "Polygons and Quadrilaterals",
            "Types of Quadrilaterals",
            "Properties of Parallelograms",
            "Properties of Rectangles and Squares",
            "Angle Sum of a Quadrilateral",
            "Diagonals of Quadrilaterals"
          ]
        },
        {
          "name": "Chapter 5: Number Play",
          "topics": [
            "Number Patterns",
            "Number Puzzles",
            "Divisibility and Remainders",
            "Reasoning with Numbers",
            "Exploring Mathematical Patterns"
          ]
        },
        {
          "name": "Chapter 6: We Distribute, Yet Things Multiply",
          "topics": [
            "Distributive Property",
            "Algebraic Expressions",
            "Multiplying Monomials and Polynomials",
            "Expansion of Algebraic Expressions",
            "Using Identities and Patterns"
          ]
        },
        {
          "name": "Chapter 7: Proportional Reasoning–1",
          "topics": [
            "Ratios and Equivalent Ratios",
            "Proportion",
            "Unit Rates",
            "Direct Proportion",
            "Solving Proportional Situations",
            "Applications in Daily Life"
          ]
        }
      ],
      "Ganita Prakash — Part II": [
        {
          "name": "Chapter 8: Fractions in Disguise",
          "topics": [
            "Fractions as Percentages",
            "Percentage of a Quantity",
            "Using Percentages",
            "Converting Fractions, Decimals and Percentages",
            "Comparing Quantities",
            "Discounts and Everyday Applications"
          ]
        },
        {
          "name": "Chapter 9: The Baudhāyana-Pythagoras Theorem",
          "topics": [
            "Doubling a Square",
            "Halving a Square",
            "Right-angled Triangles",
            "The Baudhāyana-Pythagoras Relation",
            "Integer Side-length Triples",
            "Applications of the Theorem"
          ]
        },
        {
          "name": "Chapter 10: Proportional Reasoning–2",
          "topics": [
            "Review of Ratios and Proportions",
            "Inverse Proportion",
            "Proportional Relationships",
            "Maps and Scales",
            "Pie Charts",
            "Applications of Proportional Reasoning"
          ]
        },
        {
          "name": "Chapter 11: Exploring Some Geometric Themes",
          "topics": [
            "Three-dimensional Shapes",
            "Visualising Solids",
            "Patterns and Fractals",
            "Geometric Repetition",
            "Exploring Shape and Structure"
          ]
        },
        {
          "name": "Chapter 12: Tales by Dots and Lines",
          "topics": [
            "Collecting and Representing Data",
            "Arithmetic Mean",
            "Reading Line Graphs",
            "Interpreting Trends",
            "Drawing Conclusions from Data"
          ]
        },
        {
          "name": "Chapter 13: Algebra Play",
          "topics": [
            "Algebraic Expressions and Patterns",
            "Using Variables to Represent Situations",
            "Forming Equations",
            "Solving Simple Equations",
            "Algebraic Identities and Reasoning"
          ]
        },
        {
          "name": "Chapter 14: Area",
          "topics": [
            "Area of Triangles",
            "Area of Quadrilaterals",
            "Area of Parallelograms and Trapeziums",
            "Decomposing Shapes to Find Area",
            "Applications of Area"
          ]
        }
      ]
    },
    "Science": {
      "Curiosity": [
        {
          "name": "Chapter 1: Exploring the Investigative World of Science",
          "topics": [
            "Science as an Investigation",
            "Observation and Evidence",
            "Asking Testable Questions",
            "Planning Fair Tests",
            "Recording and Interpreting Results"
          ]
        },
        {
          "name": "Chapter 2: The Invisible Living World: Beyond Our Naked Eye",
          "topics": [
            "What Is a Cell?",
            "Cell Shape and Structure",
            "Cell Membrane, Cytoplasm and Nucleus",
            "Plant and Animal Cells",
            "Microorganisms Around Us",
            "Cells as the Basic Unit of Life"
          ]
        },
        {
          "name": "Chapter 3: Health: The Ultimate Treasure",
          "topics": [
            "Health and Well-being",
            "Physical, Mental and Social Health",
            "Causes and Types of Diseases",
            "Communicable and Non-communicable Diseases",
            "Prevention and Control of Diseases",
            "Healthy Habits and Public Health"
          ]
        },
        {
          "name": "Chapter 4: Electricity: Magnetic and Heating Effects",
          "topics": [
            "Heating Effect of Electric Current",
            "Electric Fuse and Safety",
            "Magnetic Effect of Current",
            "Electromagnets",
            "Electric Bell and Its Working",
            "Safe Use of Electricity"
          ]
        },
        {
          "name": "Chapter 5: Exploring Forces",
          "topics": [
            "Force as a Push or Pull",
            "Effects of Force",
            "Force as an Interaction",
            "Contact Forces",
            "Non-contact Forces",
            "Weight and Measurement of Force"
          ]
        },
        {
          "name": "Chapter 6: Pressure, Winds, Storms, and Cyclones",
          "topics": [
            "Pressure and Its Effects",
            "Air Pressure",
            "Wind and Its Movement",
            "Unequal Heating of Earth",
            "Storms and Cyclones",
            "Safety During Cyclones"
          ]
        },
        {
          "name": "Chapter 7: Particulate Nature of Matter",
          "topics": [
            "Matter and Its Particles",
            "Arrangement of Particles in Solids",
            "Particles in Liquids and Gases",
            "Movement of Particles",
            "Diffusion",
            "Changes of State and Particle Model"
          ]
        },
        {
          "name": "Chapter 8: Nature of Matter: Elements, Compounds, and Mixtures",
          "topics": [
            "What Are Mixtures?",
            "Pure Substances",
            "Elements and Compounds",
            "Difference Between Elements and Compounds",
            "Uses of Elements, Compounds and Mixtures",
            "Minerals and Their Importance"
          ]
        },
        {
          "name": "Chapter 9: The Amazing World of Solutes, Solvents, and Solutions",
          "topics": [
            "Solute and Solvent",
            "Formation of a Solution",
            "Soluble and Insoluble Substances",
            "Concentration of Solutions",
            "Saturated and Unsaturated Solutions",
            "Separation of Components of Solutions"
          ]
        },
        {
          "name": "Chapter 10: Light: Mirrors and Lenses",
          "topics": [
            "Reflection of Light",
            "Plane Mirrors",
            "Spherical Mirrors",
            "Concave and Convex Mirrors",
            "Lenses and Image Formation",
            "Uses of Mirrors and Lenses"
          ]
        },
        {
          "name": "Chapter 11: Keeping Time with the Skies",
          "topics": [
            "Observing the Sky",
            "Apparent Motion of the Sun",
            "Phases of the Moon",
            "Calendars and Timekeeping",
            "Seasons and Celestial Cycles",
            "Using Sky Observations"
          ]
        },
        {
          "name": "Chapter 12: How Nature Works in Harmony",
          "topics": [
            "Organisms and Their Surroundings",
            "Interactions Among Organisms",
            "Food Chains and Food Webs",
            "Interdependence in Ecosystems",
            "Balance in Nature",
            "Human Activities and Ecosystem Health"
          ]
        },
        {
          "name": "Chapter 13: Our Home: Earth, a Unique Life-Sustaining Planet",
          "topics": [
            "Earth as a Habitable Planet",
            "Conditions Necessary for Life",
            "Air, Water and Suitable Temperature",
            "Earth Compared with Other Planets",
            "Habitats and Biodiversity",
            "Protecting Earth’s Life-support Systems"
          ]
        }
      ]
    },
    "Social Science": {
      "Exploring Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Natural Resources and Their Use",
          "topics": [
            "Meaning and Types of Natural Resources",
            "Renewable and Non-renewable Resources",
            "Land, Water and Forest Resources",
            "Resource Use and Human Needs",
            "Conservation and Sustainable Use"
          ]
        },
        {
          "name": "Chapter 2: Reshaping India’s Political Map",
          "topics": [
            "Regional Kingdoms and Political Change",
            "The Delhi Sultanate",
            "The Mughal Empire",
            "Vijayanagara and Other Regional Powers",
            "Rani Durgavati and Regional Resistance",
            "Changing Political Boundaries"
          ]
        },
        {
          "name": "Chapter 3: The Rise of the Marathas",
          "topics": [
            "Background to the Maratha Power",
            "Shivaji and Swarajya",
            "Administration and Ashtapradhan",
            "Maratha Military Organisation",
            "Expansion of Maratha Power",
            "Legacy of the Marathas"
          ]
        },
        {
          "name": "Chapter 4: The Colonial Era in India",
          "topics": [
            "Arrival of European Trading Companies",
            "Expansion of East India Company Rule",
            "Colonial Administration",
            "Economic and Social Impact of Colonialism",
            "Resistance to Colonial Rule",
            "Changes in Education and Society"
          ]
        },
        {
          "name": "Chapter 5: Universal Franchise and India’s Electoral System",
          "topics": [
            "Meaning of Universal Adult Franchise",
            "One Person, One Vote, One Value",
            "Constituencies and Representation",
            "Election Commission of India",
            "Voting and EVMs",
            "Free and Fair Elections"
          ]
        },
        {
          "name": "Chapter 6: The Parliamentary System: Legislature and Executive",
          "topics": [
            "Parliament and Its Houses",
            "Composition of the Lok Sabha and Rajya Sabha",
            "Law-making Process",
            "Role of the Executive",
            "Prime Minister and Council of Ministers",
            "Accountability to the Legislature"
          ]
        },
        {
          "name": "Chapter 7: Factors of Production",
          "topics": [
            "Land as a Factor of Production",
            "Labour and Human Resources",
            "Physical Capital",
            "Human Capital and Entrepreneurship",
            "Combining Factors of Production",
            "Productivity and Output"
          ]
        }
      ],
      "Exploring Society: India and Beyond — Part II": [
        {
          "name": "Chapter 1: World Geography: Some Glimpses",
          "topics": [
            "The Complexity of Mapping the Earth",
            "Oceans and Ocean Currents",
            "Continents and Major Landscapes",
            "Mountains, Plateaus and Deserts of the World",
            "People, Climate and Environment",
            "Geographical Comparisons with India"
          ]
        },
        {
          "name": "Chapter 2: India’s Long Road to Independence",
          "topics": [
            "Company Rule and Colonial Expansion",
            "Popular Resistance and Revolts",
            "The Revolt of 1857",
            "Growth of National Consciousness",
            "National Movement and Mass Participation",
            "Towards Independence"
          ]
        },
        {
          "name": "Chapter 3: A Journey Through Indian Architecture",
          "topics": [
            "Early Indian Architecture",
            "Stupas, Chaityas and Viharas",
            "Temple Architecture",
            "Indo-Islamic Architecture",
            "Colonial and Modern Architecture",
            "Architecture as Cultural Heritage"
          ]
        },
        {
          "name": "Chapter 4: The Role of the Judiciary in Our Society",
          "topics": [
            "Why Do We Need Courts?",
            "Structure of the Indian Judiciary",
            "Supreme Court and High Courts",
            "District and Subordinate Courts",
            "Independence of the Judiciary",
            "Access to Justice and Public Interest Litigation"
          ]
        },
        {
          "name": "Chapter 5: Citizenship: Rights and Duties",
          "topics": [
            "Meaning of Citizenship",
            "Constitutional Rights",
            "Fundamental Duties",
            "Responsible Citizenship",
            "Equality and Inclusion",
            "Participation in Community Life"
          ]
        },
        {
          "name": "Chapter 6: Dynamics of Population",
          "topics": [
            "Population Distribution",
            "Population Density",
            "Population Growth and Change",
            "Age and Sex Composition",
            "Migration and Urbanisation",
            "Population and Resources"
          ]
        },
        {
          "name": "Chapter 7: India’s Urban Landscape",
          "topics": [
            "Growth of Towns and Cities",
            "Urban Settlements and Functions",
            "Urban Services and Infrastructure",
            "Housing, Transport and Waste",
            "Challenges of Urbanisation",
            "Sustainable and Inclusive Cities"
          ]
        },
        {
          "name": "Chapter 8: Cultural Currents: 13th to 17th Centuries",
          "topics": [
            "Bhakti Traditions",
            "Sufi Traditions",
            "Regional Languages and Literature",
            "Music, Art and Architecture",
            "Cultural Interaction and Exchange",
            "Continuity and Change in Indian Culture"
          ]
        }
      ]
    }
  },
  "9": {
    "English Literature": {
      "Kaveri — Unit 1": [
        {
          "name": "Chapter 1: How I Taught My Grandmother to Read",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Bharat Our Land",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 2": [
        {
          "name": "Chapter 2: The Pot Maker",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Gifts of Grace: Honouring Our Vocations",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 3": [
        {
          "name": "Chapter 3: Winds of Change",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Canvas of Soil",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 4": [
        {
          "name": "Chapter 4: Vitamin-M",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: I Cannot Remember My Mother",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 5": [
        {
          "name": "Chapter 5: The World of Limitless Possibilities",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Nine Gold Medals",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 6": [
        {
          "name": "Chapter 6: Twin Melodies",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: A Friend Found in Music",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 7": [
        {
          "name": "Chapter 7: Carrier of Words",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Words",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ],
      "Kaveri — Unit 8": [
        {
          "name": "Chapter 8: Follow That Dream",
          "topics": [
            "Reading and Explanation",
            "Theme and Central Message",
            "Characters and Events",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Poem: Believe in Yourself",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Questions"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Manjari — Part I": [
        {
          "name": "Chapter 1: Orienting Yourself: The Use of Coordinates",
          "topics": [
            "The Cartesian Plane",
            "Axes, Origin and Quadrants",
            "Ordered Pairs",
            "Plotting Points",
            "Reading Coordinates from a Graph",
            "Applications of Coordinates"
          ]
        },
        {
          "name": "Chapter 2: Introduction to Linear Polynomials",
          "topics": [
            "Algebraic Expressions and Polynomials",
            "Degree and Coefficients",
            "Linear Polynomials",
            "Zeroes of a Polynomial",
            "Graphical Representation",
            "Linear Patterns and y = ax + b"
          ]
        },
        {
          "name": "Chapter 3: The World of Numbers",
          "topics": [
            "Rational Numbers and Their Properties",
            "Decimal Expansions",
            "Terminating and Non-terminating Decimals",
            "Irrational Numbers",
            "Surds and Real Numbers",
            "Number Line Representation"
          ]
        },
        {
          "name": "Chapter 4: Exploring Algebraic Identities",
          "topics": [
            "Algebraic Identities",
            "Square of a Sum and Difference",
            "Product of Sum and Difference",
            "Factorisation Using Identities",
            "Geometric Verification of Identities",
            "Applications of Algebraic Identities"
          ]
        },
        {
          "name": "Chapter 5: I’m Up and Down, and Round and Round",
          "topics": [
            "Angles and Rotations",
            "Circles and Their Elements",
            "Symmetry in Circles",
            "Chords and Angles",
            "Perpendicular Bisectors of Chords",
            "Arcs and Angles Subtended",
            "Concyclic Points"
          ]
        },
        {
          "name": "Chapter 6: Measuring Space: Perimeter and Area",
          "topics": [
            "Perimeter and Circumference",
            "Length of an Arc",
            "Area of a Circle",
            "Area of Composite Figures",
            "Heron’s Formula",
            "Applications of Perimeter and Area"
          ]
        },
        {
          "name": "Chapter 7: The Mathematics of Maybe: Introduction to Probability",
          "topics": [
            "Random Experiments",
            "Outcomes and Sample Space",
            "Favourable Outcomes",
            "Theoretical Probability",
            "Experimental Probability",
            "Tree Diagrams and Everyday Chance"
          ]
        },
        {
          "name": "Chapter 8: Predicting What Comes Next: Exploring Sequences and Progressions",
          "topics": [
            "Patterns and Sequences",
            "Explicit Rules",
            "Recursive Rules",
            "Arithmetic Progressions",
            "Geometric Progressions",
            "Sum of the First n Terms",
            "Predicting and Generalising Patterns"
          ]
        }
      ],
      "Ganita Manjari — Part II": [
        {
          "name": "Chapter 9: Propositions and Their Converses",
          "topics": [
            "Statements and Propositions",
            "If–Then Statements",
            "Converse of a Proposition",
            "Counterexamples",
            "Testing Mathematical Claims",
            "Converse of the Pythagoras Theorem"
          ]
        },
        {
          "name": "Chapter 10: How Quantities Combine: Understanding Data",
          "topics": [
            "Collecting and Organising Data",
            "Representative Values",
            "Weighted Averages",
            "Mixtures and Combined Averages",
            "Bar and Stacked-bar Charts",
            "Interpreting Data Displays"
          ]
        },
        {
          "name": "Chapter 11: The World of Algorithms",
          "topics": [
            "What Is an Algorithm?",
            "Step-by-step Procedures",
            "Factors and Greatest Common Divisor",
            "Euclid’s Algorithm",
            "Efficiency of Algorithms",
            "Applying Algorithms to Problems"
          ]
        },
        {
          "name": "Chapter 12: Quadrilaterals",
          "topics": [
            "Types of Quadrilaterals",
            "Properties of Parallelograms",
            "Midpoint Theorem",
            "Diagonals and Their Properties",
            "Centroid and Related Constructions",
            "Tiling with Quadrilaterals"
          ]
        },
        {
          "name": "Chapter 13: Two Variables, One Line",
          "topics": [
            "Linear Equations in Two Variables",
            "Solutions and Ordered Pairs",
            "Graph of a Linear Equation",
            "Slope and Intercept",
            "Pairs of Linear Equations",
            "Applications of Linear Relationships"
          ]
        },
        {
          "name": "Chapter 14: Math of Space: Surface Area and Volume",
          "topics": [
            "Three-dimensional Solids",
            "Cuboids and Cubes",
            "Cylinders and Cones",
            "Pyramids and Spheres",
            "Surface Area",
            "Volume and Capacity",
            "Applications of Mensuration"
          ]
        }
      ]
    },
    "Science": {
      "Exploration": [
        {
          "name": "Chapter 1: Exploration: Entering the World of Secondary Science",
          "topics": [
            "Science as a Process of Inquiry",
            "Observation, Questions and Evidence",
            "Designing Investigations",
            "Measurement and Data",
            "Scientific Communication and Safety"
          ]
        },
        {
          "name": "Chapter 2: Cell: The Building Block of Life",
          "topics": [
            "Discovery and Cell Theory",
            "Cell Structure and Cell Organelles",
            "Plant and Animal Cells",
            "Cell Membrane and Transport",
            "Diffusion and Osmosis",
            "Cell as the Basic Unit of Life"
          ]
        },
        {
          "name": "Chapter 3: Tissues in Action",
          "topics": [
            "Organisation in Multicellular Organisms",
            "Plant Tissues",
            "Meristematic and Permanent Tissues",
            "Animal Tissues",
            "Muscular and Nervous Tissues",
            "Functions of Different Tissues"
          ]
        },
        {
          "name": "Chapter 4: Describing Motion Around Us",
          "topics": [
            "Rest and Motion",
            "Distance and Displacement",
            "Speed and Velocity",
            "Uniform and Non-uniform Motion",
            "Distance-time Graphs",
            "Velocity-time Graphs and Acceleration"
          ]
        },
        {
          "name": "Chapter 5: Exploring Mixtures and Their Separation",
          "topics": [
            "Pure Substances and Mixtures",
            "Homogeneous and Heterogeneous Mixtures",
            "Solutions, Suspensions and Colloids",
            "Filtration and Sedimentation",
            "Evaporation, Distillation and Crystallisation",
            "Chromatography and Separation Choices"
          ]
        },
        {
          "name": "Chapter 6: How Forces Affect Motion",
          "topics": [
            "Force and Its Effects",
            "Balanced and Unbalanced Forces",
            "Newton’s Laws of Motion",
            "Inertia and Momentum",
            "Friction and Its Effects",
            "Gravity and Free Fall"
          ]
        },
        {
          "name": "Chapter 7: Work, Energy, and Simple Machines",
          "topics": [
            "Work and Its Scientific Meaning",
            "Energy and Its Forms",
            "Kinetic and Potential Energy",
            "Conservation and Transformation of Energy",
            "Power",
            "Simple Machines and Mechanical Advantage"
          ]
        },
        {
          "name": "Chapter 8: Journey Inside the Atom",
          "topics": [
            "Structure of the Atom",
            "Electrons, Protons and Neutrons",
            "Atomic Models",
            "Atomic Number and Mass Number",
            "Isotopes and Ions",
            "Electronic Configuration"
          ]
        },
        {
          "name": "Chapter 9: Atomic Foundations of Matter",
          "topics": [
            "Atoms and Molecules",
            "Laws of Chemical Combination",
            "Chemical Symbols and Formulae",
            "Valency",
            "Writing Chemical Formulae",
            "Molecular and Formula Mass"
          ]
        },
        {
          "name": "Chapter 10: Sound Waves: Characteristics and Applications",
          "topics": [
            "Production of Sound",
            "Propagation of Sound",
            "Longitudinal Waves",
            "Frequency, Amplitude and Time Period",
            "Pitch and Loudness",
            "Reflection and Applications of Sound"
          ]
        },
        {
          "name": "Chapter 11: Reproduction: How Life Continues",
          "topics": [
            "Reproduction and Its Importance",
            "Asexual Reproduction",
            "Sexual Reproduction in Plants",
            "Human Reproductive System",
            "Fertilisation and Development",
            "Reproductive Health and Responsible Behaviour"
          ]
        },
        {
          "name": "Chapter 12: Patterns in Life: Diversity and Classification",
          "topics": [
            "Need for Classification",
            "Characteristics of Living Organisms",
            "Major Groups of Organisms",
            "Plant Classification",
            "Animal Classification",
            "Adaptation and Biodiversity"
          ]
        },
        {
          "name": "Chapter 13: Earth as a System: Energy, Matter, and Life",
          "topics": [
            "Earth Systems: Geosphere, Hydrosphere and Atmosphere",
            "Energy Flow on Earth",
            "Water and Carbon Cycles",
            "Ecosystems and Life",
            "Human Impact on Earth Systems",
            "Sustainability and Environmental Responsibility"
          ]
        }
      ]
    },
    "Social Science": {
      "Understanding Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Understanding Social Science",
          "topics": [
            "Meaning and Scope of Social Science",
            "Interconnectedness of History, Geography, Civics and Economics",
            "Sources and Methods of Social Inquiry",
            "Evidence, Perspective and Interpretation",
            "Understanding Society Through Questions"
          ]
        },
        {
          "name": "Chapter 2: Shaping of the Earth’s Surface",
          "topics": [
            "Interior of the Earth",
            "Plate Tectonics",
            "Earthquakes and Volcanoes",
            "Weathering and Erosion",
            "Mountains, Plateaus and Plains",
            "External Forces Shaping Landforms"
          ]
        },
        {
          "name": "Chapter 3: Atmosphere and Climate",
          "topics": [
            "Composition and Structure of the Atmosphere",
            "Temperature and Heat Balance",
            "Air Pressure and Winds",
            "Humidity, Clouds and Precipitation",
            "Weather and Climate",
            "Climate Change and Its Impacts"
          ]
        },
        {
          "name": "Chapter 4: Early Humans and Beginning of Civilisation",
          "topics": [
            "Human Evolution and Early Humans",
            "Hunter-gatherer Communities",
            "Stone Tools and Technology",
            "Beginning of Agriculture",
            "Permanent Settlements",
            "Early Civilisations"
          ]
        },
        {
          "name": "Chapter 5: State and Society up to 1000 CE",
          "topics": [
            "Early States and Mahajanapadas",
            "Vedic Society and Ideas",
            "Buddhism and Jainism",
            "Mauryan Empire and Governance",
            "Gupta Period and Regional States",
            "Society, Economy and Culture"
          ]
        },
        {
          "name": "Chapter 6: Democracy",
          "topics": [
            "Meaning and Principles of Democracy",
            "Popular Sovereignty",
            "Equality and Rule of Law",
            "Constitutional Government",
            "Rights and Responsibilities",
            "Participation and Challenges"
          ]
        },
        {
          "name": "Chapter 7: Elections",
          "topics": [
            "Purpose of Elections",
            "Universal Adult Franchise",
            "Constituencies and Representation",
            "Candidates and Political Parties",
            "Election Commission and Electoral Process",
            "Free and Fair Elections"
          ]
        },
        {
          "name": "Chapter 8: Building Blocks in Economics: The Problem of Choice",
          "topics": [
            "Scarcity and Limited Resources",
            "Needs, Wants and Choices",
            "Opportunity Cost and Trade-offs",
            "Production Possibility Frontier",
            "Economic Systems",
            "Entrepreneurship and Economic Decisions"
          ]
        },
        {
          "name": "Chapter 9: The Price Puzzle: What Drives the Market",
          "topics": [
            "Markets and Exchange",
            "Demand",
            "Supply",
            "Market Equilibrium and Price",
            "Competition and Market Incentives",
            "Changes in Prices and Government Role"
          ]
        }
      ],
      "Understanding Society: India and Beyond — Part II": [
        {
          "name": "Chapter 1: Oceans and Life",
          "topics": [
            "Ocean Basins and Relief",
            "Ocean Water and Salinity",
            "Waves, Tides and Currents",
            "Marine Ecosystems",
            "Ocean Resources and Livelihoods",
            "Ocean Pollution and Conservation"
          ]
        },
        {
          "name": "Chapter 2: Life on Earth",
          "topics": [
            "Biosphere and Biomes",
            "Ecosystems and Habitats",
            "Biodiversity",
            "Food Chains and Food Webs",
            "Human Dependence on Nature",
            "Conservation of Life on Earth"
          ]
        },
        {
          "name": "Chapter 3: Resistance and Resilience (1000–1700 CE)",
          "topics": [
            "Regional Kingdoms and Political Change",
            "Resistance to External Powers",
            "Local Communities and Leadership",
            "Cultural and Social Resilience",
            "Sources for Medieval History",
            "Continuity and Change, 1000–1700 CE"
          ]
        },
        {
          "name": "Chapter 4: Governance and Public Policy",
          "topics": [
            "Meaning of Governance",
            "Public Policy: Formulation and Implementation",
            "Role of Institutions",
            "Citizen Participation",
            "Public Services and Accountability",
            "Evaluating Public Policies"
          ]
        },
        {
          "name": "Chapter 5: Managing Your Personal Finances",
          "topics": [
            "Needs, Wants and Financial Goals",
            "Budgeting and Saving",
            "Bank Accounts and Digital Payments",
            "Borrowing, Interest and Debt",
            "Insurance and Risk",
            "Fraud Awareness and Financial Safety"
          ]
        },
        {
          "name": "Chapter 6: From Ideas to Startups",
          "topics": [
            "Identifying a Problem or Need",
            "Generating and Evaluating Ideas",
            "Entrepreneurship and Innovation",
            "Business Models and Resources",
            "Planning a Startup",
            "Risks, Ethics and Social Impact"
          ]
        }
      ]
    }
  },
  "10": {
    "English Literature": {
      "First Flight — Prose": [
        {
          "name": "Chapter 1: A Letter to God",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 2: Nelson Mandela: Long Walk to Freedom",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 3: Two Stories about Flying",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 4: From the Diary of Anne Frank",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 5: Glimpses of India",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 6: Mijbil the Otter",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 7: Madam Rides the Bus",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 8: The Sermon at Benares",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        },
        {
          "name": "Chapter 9: The Proposal (Play)",
          "topics": [
            "Plot and Sequence of Events",
            "Characters and Setting",
            "Theme and Central Message",
            "Vocabulary and Expressions",
            "Reading Comprehension and Text-based Questions"
          ]
        }
      ],
      "First Flight — Poems": [
        {
          "name": "Poem 1: Dust of Snow",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 2: Fire and Ice",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 3: A Tiger in the Zoo",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 4: How to Tell Wild Animals",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 5: The Ball Poem",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 6: Amanda!",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 7: The Trees",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 8: Fog",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 9: The Tale of Custard the Dragon",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        },
        {
          "name": "Poem 10: For Anne Gregory",
          "topics": [
            "Stanza-wise Explanation",
            "Central Idea and Theme",
            "Poetic Devices and Imagery",
            "Rhyme, Rhythm and Tone",
            "Poetic Appreciation and Text-based Questions"
          ]
        }
      ],
      "Footprints Without Feet": [
        {
          "name": "Chapter 1: A Triumph of Surgery",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 2: The Thief’s Story",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 3: The Midnight Visitor",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 4: A Question of Trust",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 5: Footprints Without Feet",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 6: The Making of a Scientist",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 7: The Necklace",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 8: Bholi",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        },
        {
          "name": "Chapter 9: The Book That Saved the Earth",
          "topics": [
            "Plot and Sequence of Events",
            "Character Sketches",
            "Theme and Message",
            "Vocabulary and Expressions",
            "Inference and Long-answer Questions"
          ]
        }
      ]
    },
    "Mathematics": {
      "Mathematics": [
        {
          "name": "Chapter 1: Real Numbers",
          "topics": [
            "1.1 Introduction",
            "1.2 The Fundamental Theorem of Arithmetic",
            "1.3 Revisiting Irrational Numbers",
            "Prime Factorisation",
            "HCF and LCM Applications"
          ]
        },
        {
          "name": "Chapter 2: Polynomials",
          "topics": [
            "2.1 Introduction",
            "2.2 Geometrical Meaning of the Zeroes of a Polynomial",
            "2.3 Relationship between Zeroes and Coefficients",
            "Finding Zeroes Algebraically",
            "Quadratic Polynomial Applications"
          ]
        },
        {
          "name": "Chapter 3: Pair of Linear Equations in Two Variables",
          "topics": [
            "3.1 Introduction",
            "3.2 Graphical Method of Solution",
            "3.3 Algebraic Methods of Solving a Pair",
            "Substitution Method",
            "Elimination Method",
            "Word Problems and Applications"
          ]
        },
        {
          "name": "Chapter 4: Quadratic Equations",
          "topics": [
            "4.1 Introduction",
            "4.2 Quadratic Equations",
            "4.3 Solution by Factorisation",
            "4.4 Nature of Roots",
            "Quadratic Formula and Applications"
          ]
        },
        {
          "name": "Chapter 5: Arithmetic Progressions",
          "topics": [
            "5.1 Introduction",
            "Common Difference",
            "nth Term of an Arithmetic Progression",
            "Sum of First n Terms",
            "Applications of Arithmetic Progressions"
          ]
        },
        {
          "name": "Chapter 6: Triangles",
          "topics": [
            "Similar Figures",
            "Similarity of Triangles",
            "Criteria for Similarity",
            "Basic Proportionality Theorem",
            "Areas of Similar Triangles",
            "Pythagoras Theorem and Converse"
          ]
        },
        {
          "name": "Chapter 7: Coordinate Geometry",
          "topics": [
            "Introduction to the Coordinate Plane",
            "Distance Formula",
            "Section Formula",
            "Area of a Triangle",
            "Applications of Coordinate Geometry"
          ]
        },
        {
          "name": "Chapter 8: Introduction to Trigonometry",
          "topics": [
            "Trigonometric Ratios",
            "Trigonometric Ratios of Specific Angles",
            "Trigonometric Identities",
            "Complementary Angles",
            "Applications of Trigonometric Ratios"
          ]
        },
        {
          "name": "Chapter 9: Some Applications of Trigonometry",
          "topics": [
            "Line of Sight",
            "Angle of Elevation",
            "Angle of Depression",
            "Heights and Distances",
            "Solving Real-life Problems"
          ]
        },
        {
          "name": "Chapter 10: Circles",
          "topics": [
            "Tangent to a Circle",
            "Number of Tangents from a Point",
            "Tangent-Radius Relationship",
            "Lengths of Tangents from an External Point",
            "Proof-based Problems"
          ]
        },
        {
          "name": "Chapter 11: Areas Related to Circles",
          "topics": [
            "Circumference and Area of a Circle",
            "Area of a Sector",
            "Length of an Arc",
            "Area of a Segment",
            "Areas of Combined Plane Figures"
          ]
        },
        {
          "name": "Chapter 12: Surface Areas and Volumes",
          "topics": [
            "Surface Area of Combined Solids",
            "Volume of Combined Solids",
            "Conversion of Solids",
            "Frustum of a Cone",
            "Applications in Daily Life"
          ]
        },
        {
          "name": "Chapter 13: Statistics",
          "topics": [
            "Mean of Grouped Data",
            "Assumed Mean Method",
            "Step-deviation Method",
            "Median of Grouped Data",
            "Mode of Grouped Data",
            "Ogives and Graphical Interpretation"
          ]
        },
        {
          "name": "Chapter 14: Probability",
          "topics": [
            "Classical Probability",
            "Random Experiments and Outcomes",
            "Probability of an Event",
            "Complementary Events",
            "Simple Applications of Probability"
          ]
        }
      ]
    },
    "Science": {
      "Science": [
        {
          "name": "Chapter 1: Chemical Reactions and Equations",
          "topics": [
            "Chemical Reactions and Their Characteristics",
            "Writing Chemical Equations",
            "Balancing Chemical Equations",
            "Types of Chemical Reactions",
            "Oxidation and Reduction",
            "Corrosion and Rancidity"
          ]
        },
        {
          "name": "Chapter 2: Acids, Bases and Salts",
          "topics": [
            "Acids and Bases: Chemical Properties",
            "Indicators and pH Scale",
            "Reaction of Acids and Bases with Metals and Carbonates",
            "Neutralisation",
            "Importance of pH in Everyday Life",
            "Common Salts and Their Uses"
          ]
        },
        {
          "name": "Chapter 3: Metals and Non-metals",
          "topics": [
            "Physical Properties of Metals and Non-metals",
            "Chemical Properties of Metals",
            "Reactivity Series",
            "Ionic Compounds",
            "Extraction of Metals",
            "Corrosion and Its Prevention"
          ]
        },
        {
          "name": "Chapter 4: Carbon and Its Compounds",
          "topics": [
            "Covalent Bonding in Carbon",
            "Versatile Nature of Carbon",
            "Saturated and Unsaturated Hydrocarbons",
            "Homologous Series and Functional Groups",
            "Nomenclature of Carbon Compounds",
            "Ethanol, Ethanoic Acid and Soaps"
          ]
        },
        {
          "name": "Chapter 5: Periodic Classification of Elements",
          "topics": [
            "Need for Classification of Elements",
            "Early Attempts at Classification",
            "Mendeleev’s Periodic Table",
            "Modern Periodic Law",
            "Trends in the Modern Periodic Table",
            "Valency, Atomic Size and Metallic Character"
          ]
        },
        {
          "name": "Chapter 6: Life Processes",
          "topics": [
            "Nutrition in Living Organisms",
            "Autotrophic and Heterotrophic Nutrition",
            "Human Digestive System",
            "Respiration",
            "Transportation in Plants and Animals",
            "Excretion"
          ]
        },
        {
          "name": "Chapter 7: Control and Coordination",
          "topics": [
            "Nervous System in Animals",
            "Neuron and Reflex Action",
            "Human Brain and Spinal Cord",
            "Coordination in Plants",
            "Plant Hormones",
            "Hormones in Animals"
          ]
        },
        {
          "name": "Chapter 8: How Do Organisms Reproduce?",
          "topics": [
            "Importance of Reproduction",
            "Asexual Reproduction",
            "Sexual Reproduction in Flowering Plants",
            "Human Male Reproductive System",
            "Human Female Reproductive System",
            "Reproductive Health and Contraception"
          ]
        },
        {
          "name": "Chapter 9: Heredity and Evolution",
          "topics": [
            "Inheritance and Variation",
            "Mendel’s Experiments",
            "Dominant and Recessive Traits",
            "Sex Determination in Humans",
            "Inherited and Acquired Traits",
            "Evolution and Speciation"
          ]
        },
        {
          "name": "Chapter 10: Light: Reflection and Refraction",
          "topics": [
            "Reflection by Spherical Mirrors",
            "Image Formation by Concave and Convex Mirrors",
            "Mirror Formula and Magnification",
            "Refraction of Light",
            "Refraction through a Glass Slab and Lenses",
            "Lens Formula and Magnification"
          ]
        },
        {
          "name": "Chapter 11: The Human Eye and the Colourful World",
          "topics": [
            "Structure and Function of the Human Eye",
            "Power of Accommodation",
            "Defects of Vision and Their Correction",
            "Refraction through a Prism",
            "Dispersion of White Light",
            "Atmospheric Refraction and Scattering"
          ]
        },
        {
          "name": "Chapter 12: Electricity",
          "topics": [
            "Electric Current and Circuit",
            "Potential Difference",
            "Ohm’s Law",
            "Resistance and Resistivity",
            "Resistors in Series and Parallel",
            "Heating Effect and Electric Power"
          ]
        },
        {
          "name": "Chapter 13: Magnetic Effects of Electric Current",
          "topics": [
            "Magnetic Field and Field Lines",
            "Magnetic Field Due to a Current-carrying Conductor",
            "Right-hand Thumb Rule",
            "Force on a Current-carrying Conductor",
            "Electric Motor and Electromagnetic Induction",
            "Electric Generator and Domestic Circuits"
          ]
        },
        {
          "name": "Chapter 14: Sources of Energy",
          "topics": [
            "Good Source of Energy",
            "Conventional Sources of Energy",
            "Fossil Fuels and Thermal Power",
            "Solar, Wind and Hydroelectric Energy",
            "Biomass, Tidal and Geothermal Energy",
            "Environmental Consequences and Sustainable Choices"
          ]
        },
        {
          "name": "Chapter 15: Our Environment",
          "topics": [
            "Ecosystem and Its Components",
            "Food Chains and Food Webs",
            "Trophic Levels and Energy Flow",
            "Biodegradable and Non-biodegradable Substances",
            "Ozone Layer and Its Depletion",
            "Waste Management"
          ]
        },
        {
          "name": "Chapter 16: Management of Natural Resources",
          "topics": [
            "Natural Resources and Sustainable Management",
            "Forest and Wildlife Conservation",
            "Water Harvesting and Conservation",
            "Coal and Petroleum",
            "Reduce, Reuse and Recycle",
            "Role of Individuals and Communities"
          ]
        }
      ]
    },
    "Social Science": {
      "India and Contemporary World — II (History)": [
        {
          "name": "Chapter 1: The Rise of Nationalism in Europe",
          "topics": [
            "The French Revolution and the Idea of the Nation",
            "The Making of Nationalism in Europe",
            "The Age of Revolutions: 1830–1848",
            "The Making of Germany and Italy",
            "Visualising the Nation",
            "Nationalism and Imperialism"
          ]
        },
        {
          "name": "Chapter 2: Nationalism in India",
          "topics": [
            "The First World War and the Khilafat Movement",
            "Non-Cooperation Movement",
            "Civil Disobedience Movement",
            "Participation of Different Social Groups",
            "Limits of the Civil Disobedience Movement",
            "The Sense of Collective Belonging"
          ]
        },
        {
          "name": "Chapter 3: The Making of a Global World",
          "topics": [
            "The Pre-modern World",
            "Silk Routes and Early Trade",
            "Conquest, Disease and Trade",
            "The Nineteenth-century World Economy",
            "The Inter-war Economy",
            "Rebuilding the World Economy"
          ]
        },
        {
          "name": "Chapter 4: The Age of Industrialisation",
          "topics": [
            "Before the Industrial Revolution",
            "Hand Labour and Steam Power",
            "Industrialisation in the Colonies",
            "Factories and Workers",
            "Industrial Growth in India",
            "Market for Goods and Advertising"
          ]
        },
        {
          "name": "Chapter 5: Print Culture and the Modern World",
          "topics": [
            "The First Printed Books",
            "Print Comes to Europe",
            "The Print Revolution and Its Impact",
            "Print Culture and the French Revolution",
            "The Nineteenth Century and Print",
            "Print Culture in India"
          ]
        }
      ],
      "Contemporary India — II (Geography)": [
        {
          "name": "Chapter 1: Resources and Development",
          "topics": [
            "Types of Resources",
            "Development of Resources",
            "Resource Planning in India",
            "Land Resources and Land Use",
            "Soil Types and Soil Erosion",
            "Soil Conservation"
          ]
        },
        {
          "name": "Chapter 2: Forest and Wildlife Resources",
          "topics": [
            "Biodiversity and Its Importance",
            "Flora and Fauna in India",
            "Causes of Depletion",
            "Conservation of Forests and Wildlife",
            "Community and Conservation",
            "Project Tiger and Protected Areas"
          ]
        },
        {
          "name": "Chapter 3: Water Resources",
          "topics": [
            "Water Scarcity and Need for Conservation",
            "Multi-purpose River Projects",
            "Dams: Benefits and Problems",
            "Rainwater Harvesting",
            "Traditional Water Harvesting Systems",
            "Sustainable Water Management"
          ]
        },
        {
          "name": "Chapter 4: Agriculture",
          "topics": [
            "Types of Farming",
            "Cropping Seasons",
            "Major Crops of India",
            "Technological and Institutional Reforms",
            "Contribution of Agriculture to the Economy",
            "Globalisation and Indian Agriculture"
          ]
        },
        {
          "name": "Chapter 5: Minerals and Energy Resources",
          "topics": [
            "Types of Minerals",
            "Mode of Occurrence of Minerals",
            "Distribution of Minerals in India",
            "Conventional Energy Resources",
            "Non-conventional Energy Resources",
            "Conservation of Minerals and Energy"
          ]
        },
        {
          "name": "Chapter 6: Manufacturing Industries",
          "topics": [
            "Importance of Manufacturing",
            "Contribution to the National Economy",
            "Factors Affecting Industrial Location",
            "Major Industries in India",
            "Industrial Pollution and Environmental Degradation",
            "Control of Environmental Degradation"
          ]
        },
        {
          "name": "Chapter 7: Lifelines of National Economy",
          "topics": [
            "Roadways and Railways",
            "Pipelines and Waterways",
            "Major Seaports and Airports",
            "Communication Networks",
            "International Trade",
            "Tourism as a Trade"
          ]
        }
      ],
      "Democratic Politics — II (Political Science)": [
        {
          "name": "Chapter 1: Power-sharing",
          "topics": [
            "Belgium and Sri Lanka: Case Studies",
            "Majoritarianism in Sri Lanka",
            "Accommodation in Belgium",
            "Why Power Sharing Is Desirable",
            "Forms of Power Sharing"
          ]
        },
        {
          "name": "Chapter 2: Federalism",
          "topics": [
            "Meaning and Features of Federalism",
            "Federalism in India",
            "Linguistic States and Language Policy",
            "Centre-State Relations",
            "Decentralisation and Local Government"
          ]
        },
        {
          "name": "Chapter 3: Gender, Religion and Caste",
          "topics": [
            "Gender and Politics",
            "Feminist Movements and Representation",
            "Religion, Communalism and Politics",
            "Caste Inequalities",
            "Caste in Politics and Politics in Caste"
          ]
        },
        {
          "name": "Chapter 4: Political Parties",
          "topics": [
            "Meaning and Functions of Political Parties",
            "Party Systems",
            "National and Regional Parties",
            "Challenges to Political Parties",
            "Reforms in Political Parties"
          ]
        },
        {
          "name": "Chapter 5: Outcomes of Democracy",
          "topics": [
            "Accountable, Responsive and Legitimate Government",
            "Economic Growth and Development",
            "Reduction of Inequality and Poverty",
            "Accommodation of Social Diversity",
            "Dignity and Freedom of Citizens"
          ]
        }
      ],
      "Understanding Economic Development (Economics)": [
        {
          "name": "Chapter 1: Development",
          "topics": [
            "What Development Promises",
            "Different People, Different Goals",
            "Income and Other Goals",
            "National Development",
            "Income and Other Criteria",
            "Public Facilities and Sustainability"
          ]
        },
        {
          "name": "Chapter 2: Sectors of the Indian Economy",
          "topics": [
            "Primary, Secondary and Tertiary Sectors",
            "Comparing the Three Sectors",
            "Employment and Underemployment",
            "Organised and Unorganised Sectors",
            "Public and Private Sectors"
          ]
        },
        {
          "name": "Chapter 3: Money and Credit",
          "topics": [
            "Money as a Medium of Exchange",
            "Modern Forms of Money",
            "Loan Activities of Banks",
            "Terms of Credit",
            "Formal and Informal Sources of Credit",
            "Self-help Groups"
          ]
        },
        {
          "name": "Chapter 4: Globalisation and the Indian Economy",
          "topics": [
            "Production Across Countries",
            "Interlinking Production Across Countries",
            "Foreign Trade and Integration of Markets",
            "Factors Enabling Globalisation",
            "World Trade Organisation",
            "Impact of Globalisation in India"
          ]
        },
        {
          "name": "Chapter 5: Consumer Rights",
          "topics": [
            "Consumer in the Marketplace",
            "Consumer Exploitation",
            "Consumer Movement",
            "Consumer Rights and Duties",
            "Redressal Mechanisms",
            "COPRA and Consumer Awareness"
          ]
        }
      ]
    }
  }
};

  function readSettings() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (error) {
      return {};
    }
  }

  const saved = readSettings();
  let activePack = soundPacks.some((pack) => pack.id === saved.activePack) ? saved.activePack : 'glass';
  let soundEnabled = saved.soundEnabled === true;
  let volume = Number.isFinite(Number(saved.volume)) ? Math.min(100, Math.max(0, Number(saved.volume))) : 72;
  let activeTheme = Object.prototype.hasOwnProperty.call(themes, saved.theme) ? saved.theme : 'sage';
  let audioContext = null;
  let masterGain = null;
  let toastTimer = 0;

  const toast = $('#toast');
  const soundDialog = $('#soundDialog');
  const themeDialog = $('#themeDialog');
  const lessonDialog = $('#classDialog');
  const messageDialog = $('#messageDialog');
  const soundList = $('#soundList');
  const soundToggle = $('#soundToggle');
  const soundState = $('#soundState');
  const volumeSlider = $('#volumeSlider');
  const volumeValue = $('#volumeValue');
  const activePackName = $('#activePackName');
  const activeThemeName = $('#activeThemeName');
  const themeCards = $$('[data-theme-choice]');
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenuPanel');
  const mobileMenuScrim = $('#mobileMenuScrim');
  const mobileMenuClose = $('#mobileMenuClose');
  const searchInput = $('#classSearch');
  const classCards = $$('.class-card');
  const noResults = $('#noResults');

  const lessonForm = $('#lessonPlanForm');
  const planClass = $('#planClass');
  const planDate = $('#planDate');
  const planPeriod = $('#planPeriod');
  const planSubject = $('#planSubject');
  const planBookPart = $('#planBookPart');
  const planChapter = $('#planChapter');
  const chapterHint = $('#chapterHint');
  const manualChapterWrap = $('#manualChapterWrap');
  const manualChapter = $('#manualChapter');
  const lessonType = $('#lessonType');
  const otherLessonTypeWrap = $('#otherLessonTypeWrap');
  const otherLessonType = $('#otherLessonType');
  const planTopic = $('#planTopic');
  const topicPicker = $('#topicPicker');
  const topicSelectionSummary = $('#topicSelectionSummary');
  const topicHint = $('#topicHint');
  const manualTopicWrap = $('#manualTopicWrap');
  const manualTopic = $('#manualTopic');
  const messageOutput = $('#messageOutput');
  const copyMessageButton = $('#copyMessage');
  const shareMessageButton = $('#shareMessage');
  const whatsappMessage = $('#whatsappMessage');
  const classworkDescription = $('#classworkDescription');
  const homeworkDescription = $('#homeworkDescription');
  const classworkCounter = $('#classworkCounter');
  const homeworkCounter = $('#homeworkCounter');
  const starterElements = {
    classwork: { preview: $('#classworkSuggestionPreview'), count: $('#classworkSuggestionCount'), next: $('#classworkNext'), use: $('#classworkUse'), field: classworkDescription },
    homework: { preview: $('#homeworkSuggestionPreview'), count: $('#homeworkSuggestionCount'), next: $('#homeworkNext'), use: $('#homeworkUse'), field: homeworkDescription }
  };
  const starterIndexes = { classwork: 0, homework: 0 };
  const lastInsertedStarter = { classwork: '', homework: '' };
  let latestMessage = '';

  function saveSettings() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ activePack, soundEnabled, volume, theme: activeTheme }));
    } catch (error) {
      // Keep the portal usable if local storage is disabled.
    }
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  // Web Audio is resumed before scheduling notes. This fixes silent taps on mobile browsers.
  function getAudioContext() {
    if (audioContext) return audioContext;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast('Sound effects are not supported by this browser.');
      return null;
    }
    try {
      audioContext = new AudioContextClass();
      masterGain = audioContext.createGain();
      masterGain.gain.value = (volume / 100) * 0.72;
      masterGain.connect(audioContext.destination);
      return audioContext;
    } catch (error) {
      audioContext = null;
      masterGain = null;
      showToast('Could not start audio on this device.');
      return null;
    }
  }

  function tone(context, options) {
    const { start = 0, duration = 0.12, frequency = 600, endFrequency = frequency, waveform = 'sine', level = 0.12, detune = 0 } = options;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const when = context.currentTime + start;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(Math.max(20, frequency), when);
    if (endFrequency !== frequency) oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), when + duration);
    if (detune) oscillator.detune.setValueAtTime(detune, when);
    envelope.gain.setValueAtTime(0.0001, when);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0002, level), when + Math.min(0.012, duration * 0.22));
    envelope.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    oscillator.connect(envelope);
    envelope.connect(masterGain);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.025);
  }

  async function playPack(packId = activePack) {
    const context = getAudioContext();
    if (!context || !masterGain || volume <= 0) return;
    try {
      // Call resume immediately from the user's tap, then wait before scheduling sound.
      const resumePromise = context.state === 'suspended' ? context.resume() : Promise.resolve();
      await resumePromise;
      if (context.state !== 'running') return;
      masterGain.gain.setTargetAtTime((volume / 100) * 0.72, context.currentTime, 0.018);

      const notes = {
        glass: () => { tone(context, { frequency: 760, endFrequency: 980, duration: 0.12, level: 0.12 }); tone(context, { start: 0.065, frequency: 1180, endFrequency: 1420, duration: 0.16, level: 0.06 }); },
        cyber: () => { tone(context, { frequency: 190, endFrequency: 1220, duration: 0.25, waveform: 'sawtooth', level: 0.09 }); tone(context, { start: 0.035, frequency: 540, endFrequency: 170, duration: 0.19, waveform: 'triangle', level: 0.045 }); },
        arcade: () => [523, 659, 784].forEach((frequency, index) => tone(context, { start: index * 0.055, frequency, duration: 0.075, waveform: 'square', level: 0.06 })),
        thock: () => { tone(context, { frequency: 165, endFrequency: 92, duration: 0.095, waveform: 'triangle', level: 0.17 }); tone(context, { start: 0.012, frequency: 92, endFrequency: 58, duration: 0.11, level: 0.085 }); },
        crystal: () => { tone(context, { frequency: 1046, duration: 0.2, level: 0.075 }); tone(context, { start: 0.025, frequency: 1318, duration: 0.24, level: 0.055 }); tone(context, { start: 0.055, frequency: 1568, duration: 0.28, level: 0.04 }); },
        water: () => { tone(context, { frequency: 880, endFrequency: 330, duration: 0.32, level: 0.09 }); tone(context, { start: 0.055, frequency: 1320, endFrequency: 660, duration: 0.2, level: 0.04 }); },
        warp: () => { tone(context, { frequency: 95, endFrequency: 1450, duration: 0.36, waveform: 'sawtooth', level: 0.07 }); tone(context, { start: 0.04, frequency: 260, endFrequency: 72, duration: 0.32, level: 0.065 }); },
        laser: () => { tone(context, { frequency: 1480, endFrequency: 170, duration: 0.19, waveform: 'sawtooth', level: 0.09 }); tone(context, { start: 0.105, frequency: 980, endFrequency: 120, duration: 0.16, waveform: 'square', level: 0.045 }); },
        lofi: () => { tone(context, { frequency: 392, endFrequency: 370, duration: 0.19, waveform: 'triangle', level: 0.085 }); tone(context, { start: 0.025, frequency: 587, endFrequency: 554, duration: 0.22, level: 0.045 }); },
        wood: () => { tone(context, { frequency: 310, endFrequency: 190, duration: 0.075, waveform: 'triangle', level: 0.13 }); tone(context, { start: 0.025, frequency: 620, endFrequency: 490, duration: 0.075, level: 0.035 }); },
        bass: () => { tone(context, { frequency: 92, endFrequency: 42, duration: 0.32, waveform: 'triangle', level: 0.19 }); tone(context, { start: 0.012, frequency: 48, endFrequency: 34, duration: 0.27, level: 0.10 }); },
        zap: () => { tone(context, { frequency: 1750, endFrequency: 230, duration: 0.13, waveform: 'square', level: 0.075 }); tone(context, { start: 0.035, frequency: 620, endFrequency: 85, duration: 0.16, waveform: 'sawtooth', level: 0.055 }); }
      };
      (notes[packId] || notes.glass)();
    } catch (error) {
      showToast('Tap once again to enable sound on this browser.');
    }
  }

  function renderSoundPacks() {
    if (!soundList) return;
    soundList.innerHTML = soundPacks.map((pack) => {
      const selected = pack.id === activePack;
      return `<article class="sound-card${selected ? ' active' : ''}" data-pack-card="${pack.id}">
        <span class="sound-icon" aria-hidden="true">${pack.icon}</span>
        <div class="sound-info"><div class="sound-title-row"><strong class="sound-title">${pack.name}</strong><span class="sound-category">· ${pack.category}</span></div><p class="sound-description">${pack.description}</p></div>
        <div class="sound-actions"><button class="preview-button" type="button" data-preview-pack="${pack.id}" aria-label="Test ${pack.name} sound">▶ Test Sound</button><button class="select-button" type="button" data-select-pack="${pack.id}" aria-pressed="${selected}">${selected ? '✓ Active' : 'Select'}</button></div>
      </article>`;
    }).join('');
    const current = soundPacks.find((pack) => pack.id === activePack);
    if (activePackName && current) activePackName.textContent = current.name;
  }

  function updateSoundControls() {
    soundToggle?.classList.toggle('is-on', soundEnabled);
    soundToggle?.setAttribute('aria-pressed', String(soundEnabled));
    soundToggle?.setAttribute('aria-label', soundEnabled ? 'Turn sound off' : 'Turn sound on');
    if (soundState) soundState.textContent = soundEnabled ? 'Sound ON' : 'Sound OFF';
    if (volumeSlider) volumeSlider.value = String(volume);
    if (volumeValue) volumeValue.textContent = `${Math.round(volume)}%`;
  }

  function selectPack(packId) {
    if (!soundPacks.some((pack) => pack.id === packId)) return;
    activePack = packId;
    renderSoundPacks();
    saveSettings();
    if (soundEnabled) playPack(activePack);
  }

  function applyTheme(themeId) {
    if (!Object.prototype.hasOwnProperty.call(themes, themeId)) return;
    activeTheme = themeId;
    document.body.dataset.theme = themeId;
    themeCards.forEach((card) => {
      const selected = card.dataset.themeChoice === themeId;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-pressed', String(selected));
    });
    if (activeThemeName) activeThemeName.textContent = themes[themeId];
    const themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', { purple: '#f4eaff', sage: '#f4f1e5', gold: '#fbf2d8', dark: '#090611' }[themeId]);
    saveSettings();
  }

  function formatDate(date = new Date()) {
    return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
  }

  function updateDate() {
    if (planDate) planDate.value = formatDate();
  }

  function setManualField(wrapper, input, visible) {
    if (!wrapper || !input) return;
    wrapper.hidden = !visible;
    input.disabled = !visible;
    input.required = visible;
    if (!visible) input.value = '';
  }

  function getBookOptions() {
    const classKey = planClass?.value;
    const subjectKey = planSubject?.value;
    const books = SYLLABUS_DATA?.[classKey]?.[subjectKey];
    return books && typeof books === 'object' ? Object.keys(books) : [];
  }

  function updateBookPartOptions() {
    if (!planBookPart) return;
    const options = getBookOptions();
    planBookPart.innerHTML = '';
    if (options.length) {
      options.forEach((label) => planBookPart.add(new Option(label, label)));
      planBookPart.disabled = false;
      planBookPart.value = options[0];
    } else if (planClass?.value && planSubject?.value) {
      const label = planSubject.value === 'English Language' ? 'English Language — Manual Entry' : 'Manual Entry';
      planBookPart.add(new Option(label, label));
      planBookPart.disabled = false;
      planBookPart.value = label;
    } else {
      planBookPart.add(new Option('Select class and subject first', ''));
      planBookPart.disabled = true;
    }
  }

  function getSyllabusChapters() {
    const classKey = planClass?.value;
    const subjectKey = planSubject?.value;
    const partLabel = planBookPart?.value || planBookPart?.selectedOptions?.[0]?.textContent || '';
    return SYLLABUS_DATA?.[classKey]?.[subjectKey]?.[partLabel] || [];
  }

  function updateTopicOptions(chapterIndex = null) {
    if (!planTopic) return;
    if (chapterIndex === '') {
      planTopic.innerHTML = '<option value="">Select chapter first</option>';
      planTopic.disabled = true;
      if (topicPicker) topicPicker.innerHTML = '<p class="topic-picker-empty">Select a chapter to load its topics.</p>';
      if (topicSelectionSummary) topicSelectionSummary.textContent = 'No topics selected';
      if (topicHint) topicHint.textContent = 'Select a chapter to load its topic list.';
      setManualField(manualTopicWrap, manualTopic, false);
      return;
    }
    const chapterIsManual = chapterIndex === '__manual__' || chapterIndex === null;
    const chapters = getSyllabusChapters();
    const selectedChapter = chapterIsManual ? null : chapters[Number(chapterIndex)];
    const topics = Array.isArray(selectedChapter?.topics) ? selectedChapter.topics : [];

    planTopic.innerHTML = '';
    if (topicPicker) topicPicker.innerHTML = '';
    if (topics.length) {
      planTopic.add(new Option('Select topics', ''));
      topics.forEach((topic, index) => {
        planTopic.add(new Option(topic, `topic_${index}`));
        if (topicPicker) {
          const label = document.createElement('label');
          label.className = 'topic-option';
          const checkbox = document.createElement('input');
          checkbox.type = 'checkbox';
          checkbox.name = 'topicChoice';
          checkbox.value = `topic_${index}`;
          checkbox.setAttribute('aria-label', topic);
          const text = document.createElement('span');
          text.textContent = topic;
          label.append(checkbox, text);
          topicPicker.append(label);
        }
      });
      planTopic.add(new Option('Other — enter topic manually', '__manual__'));
      if (topicPicker) {
        const otherLabel = document.createElement('label');
        otherLabel.className = 'topic-option topic-option-other';
        const otherCheckbox = document.createElement('input');
        otherCheckbox.type = 'checkbox';
        otherCheckbox.name = 'topicChoice';
        otherCheckbox.value = '__manual__';
        otherCheckbox.setAttribute('aria-label', 'Add another topic manually');
        const otherText = document.createElement('span');
        otherText.textContent = '＋ Add another topic';
        otherLabel.append(otherCheckbox, otherText);
        topicPicker.append(otherLabel);
      }
      planTopic.disabled = false;
      if (topicHint) topicHint.textContent = 'Select every topic covered in this period. You can choose more than one.';
      setManualField(manualTopicWrap, manualTopic, false);
    } else {
      planTopic.add(new Option('Enter topic manually', '__manual__'));
      planTopic.value = '__manual__';
      planTopic.disabled = false;
      if (topicPicker) topicPicker.innerHTML = '<p class="topic-picker-empty">A topic list is not available for this chapter. Enter the topic below.</p>';
      if (topicHint) topicHint.textContent = 'The topic list is not available yet. Manual topic entry is enabled.';
      setManualField(manualTopicWrap, manualTopic, true);
    }
    if (topicSelectionSummary) topicSelectionSummary.textContent = topics.length ? 'No topics selected' : 'Manual topic required';
  }

  function updateChapterOptions() {
    if (!planChapter) return;
    const hasContext = Boolean(planClass.value && planSubject.value);
    planChapter.innerHTML = '';
    setManualField(manualChapterWrap, manualChapter, false);
    planTopic.innerHTML = '<option value="">Select chapter first</option>';
    planTopic.disabled = true;
    if (topicPicker) topicPicker.innerHTML = '<p class="topic-picker-empty">Select a chapter to load its topics.</p>';
    if (topicSelectionSummary) topicSelectionSummary.textContent = 'No topics selected';
    if (topicHint) topicHint.textContent = 'Select a chapter to load its topic list.';
    setManualField(manualTopicWrap, manualTopic, false);
    if (!hasContext) {
      planChapter.add(new Option('Select class and subject first', ''));
      planChapter.disabled = true;
      chapterHint.textContent = 'Choose class and subject to load the chapter list.';
      return;
    }

    const chapters = getSyllabusChapters();
    if (chapters.length) {
      planChapter.add(new Option('Select chapter', ''));
      chapters.forEach((chapter, index) => planChapter.add(new Option(chapter.name, `chapter_${index}`)));
      planChapter.add(new Option('Other — enter chapter manually', '__manual__'));
      chapterHint.textContent = 'Choose a chapter. Its topic list will load automatically.';
    } else {
      planChapter.add(new Option('Chapter list not added — enter manually', '__manual__'));
      planChapter.value = '__manual__';
      chapterHint.textContent = 'Chapter names are not loaded yet. Enter the chapter manually for now; your supplied list can be added later.';
      setManualField(manualChapterWrap, manualChapter, true);
      updateTopicOptions('__manual__');
    }
    planChapter.disabled = false;
  }

  function getSelectedText(select) {
    return select?.selectedOptions?.[0]?.textContent?.trim() || '';
  }

  function updateLessonTypeField() {
    const showOther = lessonType.value === 'other';
    setManualField(otherLessonTypeWrap, otherLessonType, showOther);
  }

  function getSelectedTopicValues() {
    const checked = topicPicker ? Array.from(topicPicker.querySelectorAll('input[name="topicChoice"]:checked')).map((input) => input.value) : [];
    if (checked.length) return checked;
    if (planTopic?.value === '__manual__' && manualTopic?.value.trim()) return ['__manual__'];
    if (!topicPicker && planTopic?.value) return [planTopic.value];
    return [];
  }

  function getSelectedTopicNames() {
    const chapters = getSyllabusChapters();
    const chapterIndex = Number(String(planChapter?.value || '').replace('chapter_', ''));
    const topicList = chapters[chapterIndex]?.topics || [];
    return getSelectedTopicValues().map((value) => {
      if (value === '__manual__') return manualTopic?.value.trim() || '';
      if (String(value).startsWith('topic_')) {
        const topicIndex = Number(String(value).replace('topic_', ''));
        return topicList[topicIndex] || '';
      }
      return '';
    }).filter(Boolean);
  }

  function syncTopicPicker() {
    const values = getSelectedTopicValues();
    const hasManual = values.includes('__manual__');
    const autoManual = planTopic?.value === '__manual__' && !topicPicker?.querySelector('input[name="topicChoice"]');
    setManualField(manualTopicWrap, manualTopic, hasManual || autoManual);
    if (planTopic) planTopic.value = values.find((value) => value !== '__manual__') || (hasManual || autoManual ? '__manual__' : '');
    const names = getSelectedTopicNames();
    if (topicSelectionSummary) {
      topicSelectionSummary.textContent = names.length ? `${names.length} topic${names.length === 1 ? '' : 's'} selected` : 'Select at least one topic';
    }
    if (topicPicker) topicPicker.classList.toggle('has-selection', names.length > 0);
    renderQuickStarter('classwork');
    renderQuickStarter('homework');
  }

  function getCurrentTopicForStarter() {
    return getSelectedTopicNames().join(', ') || manualTopic?.value.trim() || 'today’s topic';
  }

  function getClassworkStarters() {
    const topic = getCurrentTopicForStarter();
    const type = lessonType?.value || '';
    const starters = {
      'Revision': [
        `Today I revised ${topic} and revisited its key concepts with the students.`,
        `Today we reviewed ${topic} through examples and classroom discussion.`,
        `Today I helped students recall the important points of ${topic} and clarified difficult areas.`,
        `Today the class practised key questions from ${topic} to strengthen understanding.`,
        `Today I conducted a recap of ${topic} and checked students’ understanding.`
      ],
      'New Topic': [
        `Today I introduced ${topic} and explained its key concepts with examples.`,
        `Today we began learning ${topic} and discussed its main ideas in class.`,
        `Today I explained ${topic} step by step and connected it with familiar examples.`,
        `Today students explored ${topic} through explanation, questions and discussion.`,
        `Today I taught the basic concepts of ${topic} and checked students’ understanding.`
      ],
      'Previous Topic Continued': [
        `Today I continued the previous lesson on ${topic} and completed the remaining concepts.`,
        `Today we continued studying ${topic} and discussed the points left from the previous class.`,
        `Today I explained the next part of ${topic} with examples and guided practice.`,
        `Today students continued their classwork on ${topic} and clarified the connected concepts.`,
        `Today I completed the next section of ${topic} and recapped the important points.`
      ],
      'Doubt Clearing': [
        `Today I addressed students’ doubts about ${topic} and explained the difficult points.`,
        `Today we discussed common questions from ${topic} and cleared students’ confusion.`,
        `Today I re-explained the challenging concepts of ${topic} with simple examples.`,
        `Today students asked questions about ${topic}, and we worked through the answers together.`,
        `Today I checked students’ difficulties in ${topic} and provided further explanation.`
      ],
      'Practice / Written Work': [
        `Today students practised ${topic} through written exercises and guided questions.`,
        `Today I conducted written practice on ${topic} and discussed the correct approach.`,
        `Today students solved practice questions based on ${topic} in their notebooks.`,
        `Today we completed classroom exercises from ${topic} and reviewed the answers.`,
        `Today I guided students through important practice questions on ${topic}.`
      ],
      'Test / Assessment': [
        `Today students attempted a short assessment on ${topic}.`,
        `Today I conducted a class test based on ${topic} and reviewed key responses.`,
        `Today students answered assessment questions to check their understanding of ${topic}.`,
        `Today we evaluated the concepts covered in ${topic} through a short written task.`,
        `Today I checked students’ preparation on ${topic} with questions and feedback.`
      ]
    };
    return starters[type] || [
      `Today I worked with the students on ${topic} and explained the important points.`,
      `Today we discussed ${topic} with examples and classroom questions.`,
      `Today students completed guided classwork related to ${topic}.`,
      `Today I reviewed the main ideas of ${topic} and checked understanding.`,
      `Today we practised the key concepts of ${topic} together.`
    ];
  }

  function getHomeworkStarters() {
    const topic = getCurrentTopicForStarter();
    const type = lessonType?.value || '';
    const startersByType = {
      'Revision': [
        `Today I asked students to revise ${topic} and learn the important points.`,
        `Today I assigned a revision worksheet on ${topic} for practice.`,
        `Today I gave short questions from ${topic} to answer in the notebook.`,
        `Today I asked students to read ${topic} again and prepare for a short oral recap.`,
        `Today I assigned textbook questions related to ${topic} for revision.`
      ],
      'Test / Assessment': [
        `Today I asked students to revise ${topic} and prepare for the next assessment.`,
        `Today I assigned important questions from ${topic} for test preparation.`,
        `Today I gave a practice worksheet based on ${topic}.`,
        `Today students were asked to learn the key terms and definitions from ${topic}.`,
        `Today I assigned written answers from ${topic} for assessment practice.`
      ],
      'Practice / Written Work': [
        `Today I gave a worksheet on ${topic} for additional practice.`,
        `Today I assigned textbook exercise questions related to ${topic}.`,
        `Today I asked students to complete the remaining written questions on ${topic}.`,
        `Today I assigned five practice questions based on ${topic}.`,
        `Today I asked students to solve the given questions on ${topic} in their notebooks.`
      ]
    };
    return startersByType[type] || [
      `Today I assigned a worksheet on ${topic} for practice.`,
      `Today I gave textbook exercise questions related to ${topic}.`,
      `Today I asked students to write answers to the important questions from ${topic}.`,
      `Today I asked students to revise ${topic} and prepare the key points for the next class.`,
      `Today I assigned reading and written practice on ${topic} for the next class.`
    ];
  }

  function renderQuickStarter(kind) {
    const ui = starterElements[kind];
    if (!ui?.preview || !ui?.count) return;
    const suggestions = kind === 'classwork' ? getClassworkStarters() : getHomeworkStarters();
    const index = starterIndexes[kind] % suggestions.length;
    ui.preview.classList.remove('is-changing');
    ui.preview.textContent = suggestions[index];
    ui.count.textContent = `${index + 1} / ${suggestions.length}`;
    // Restart the small text transition without using a timer.
    void ui.preview.offsetWidth;
    ui.preview.classList.add('is-changing');
  }

  function useQuickStarter(kind) {
    const ui = starterElements[kind];
    if (!ui?.field) return;
    const suggestions = kind === 'classwork' ? getClassworkStarters() : getHomeworkStarters();
    const suggestion = suggestions[starterIndexes[kind] % suggestions.length];
    const currentValue = ui.field.value.trim();
    if (!currentValue || ui.field.value === lastInsertedStarter[kind]) {
      ui.field.value = suggestion;
    } else {
      ui.field.value = `${ui.field.value.trimEnd()}\n${suggestion}`;
    }
    lastInsertedStarter[kind] = ui.field.value;
    ui.field.focus();
    ui.field.dispatchEvent(new Event('input', { bubbles: true }));
    showToast(kind === 'classwork' ? 'Classwork starter inserted. Add your lesson details.' : 'Homework starter inserted. Add pages or exercise details.');
  }

  function resetQuickStarters() {
    starterIndexes.classwork = 0;
    starterIndexes.homework = 0;
    lastInsertedStarter.classwork = '';
    lastInsertedStarter.homework = '';
    renderQuickStarter('classwork');
    renderQuickStarter('homework');
  }

  function resetLessonForm(classNumber = '') {
    lessonForm.reset();
    resetQuickStarters();
    if (classNumber) planClass.value = String(classNumber);
    updateDate();
    updateBookPartOptions();
    updateChapterOptions();
    updateLessonTypeField();
  }

  function openLessonPlan(classNumber) {
    resetLessonForm(classNumber);
    openDialog(lessonDialog);
  }

  function selectedClassworkStatus() {
    return $('input[name="classworkStatus"]:checked', lessonForm)?.value || '';
  }

  function makeLessonMessage() {
    const period = planPeriod?.value?.trim() || '';
    const subject = planSubject.value.trim();
    const chapter = planChapter.value === '__manual__' ? manualChapter.value.trim() : (() => {
      const chapters = getSyllabusChapters();
      const index = Number(String(planChapter.value).replace('chapter_', ''));
      return chapters[index]?.name || getSelectedText(planChapter);
    })();
    const topics = getSelectedTopicNames();
    const topic = topics.join(', ');
    const chapterMatch = chapter.match(/^\s*(?:Chapter\s*)?(\d+)\s*[:.)–—-]\s*(.+)$/i);
    const chapterLine = chapterMatch
      ? ` *Chapter ${chapterMatch[1]}:* ${chapterMatch[2].trim()}`
      : ` *Chapter:* ${chapter}`;
    const classwork = $('#classworkDescription').value.trim();
    const homework = $('#homeworkDescription').value.trim();

    return [
      ' *EZEE VISION CHAMPUA*',
      '*Daily Class Update*',
      '',
      ` *Date:* ${planDate.value}`,
      ` *Period:* ${period}`,
      ` *Subject:* ${subject}`,
      chapterLine,
      ` *Topic:* ${topic}`,
      '',
      ' *Classwork:*',
      classwork,
      '',
      ' *Homework:*',
      homework,
      '',
      'Please complete the homework on time.'
    ].join('\n');
  }

  function showMessagePreview(message) {
    latestMessage = message;
    messageOutput.textContent = message;
    whatsappMessage.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
    closeDialog(lessonDialog);
    openDialog(messageDialog);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = text;
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.focus();
        temporary.select();
        const successful = document.execCommand('copy');
        temporary.remove();
        if (!successful) throw new Error('Clipboard unavailable');
      }
      showToast('Message copied. Paste it into your class group.');
    } catch (error) {
      showToast('Copy was blocked by the browser. Select the message and copy it manually.');
    }
  }

  // Teacher Account panel colour palettes. This is independent from the public site theme.
  const authDialog = $('#accountDialog');
  const authPaletteButtons = $$('[data-auth-palette-choice]');
  const authPaletteStorageKey = 'ezeeVisionTeacherAccess.palette.v1';
  const authPalettes = ['amber', 'ocean', 'rose', 'emerald', 'violet'];
  function applyAuthPalette(palette) {
    const selected = authPalettes.includes(palette) ? palette : 'emerald';
    if (authDialog) authDialog.dataset.authTheme = selected;
    authPaletteButtons.forEach((button) => {
      const active = button.dataset.authPaletteChoice === selected;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem(authPaletteStorageKey, selected); } catch (error) { /* Storage can be unavailable in private browsing. */ }
  }
  let savedAuthPalette = 'emerald';
  try { savedAuthPalette = localStorage.getItem(authPaletteStorageKey) || 'emerald'; } catch (error) { /* Use the default palette. */ }
  applyAuthPalette(savedAuthPalette);
  authPaletteButtons.forEach((button) => button.addEventListener('click', () => applyAuthPalette(button.dataset.authPaletteChoice)));

  // Fail visibly instead of leaving the Account form inert if the Firebase
  // module or its network imports are unavailable in a WebView.
  const teacherAuthForm = $('#teacherAuthForm');
  const teacherAuthStatus = $('#authStatus');
  const teacherAuthSubmit = $('#authSubmit');
  const teacherAuthModeToggle = $('#authModeToggle');
  const teacherAuthModeHint = $('#authModeHint');
  function setTeacherAuthMode(mode) {
    const create = mode === 'create';
    if (teacherAuthForm) teacherAuthForm.dataset.authMode = create ? 'create' : 'signin';
    if (teacherAuthSubmit) teacherAuthSubmit.textContent = create ? 'Create Account' : 'Sign In';
    if (teacherAuthModeToggle) teacherAuthModeToggle.textContent = create ? 'Back to Sign In' : 'Create Account';
    if (teacherAuthModeHint) teacherAuthModeHint.textContent = create
      ? 'Create an account only for a trusted teacher who is authorised to use this portal.'
      : 'Sign in with your existing teacher account. Only trusted teachers should create accounts.';
    const password = $('#teacherPassword');
    if (password) password.value = '';
    if (teacherAuthStatus) { teacherAuthStatus.hidden = true; teacherAuthStatus.textContent = ''; }
  }
  if (teacherAuthForm && !teacherAuthForm.dataset.authMode) teacherAuthForm.dataset.authMode = 'signin';
  teacherAuthModeToggle?.addEventListener('click', () => {
    setTeacherAuthMode(teacherAuthForm?.dataset.authMode === 'create' ? 'signin' : 'create');
  });
  teacherAuthForm?.addEventListener('submit', (event) => {
    if (window.EVCloud?.ready) return;
    event.preventDefault();
    if (teacherAuthStatus) {
      teacherAuthStatus.textContent = 'Teacher sign-in service is not ready. Check your internet connection and Firebase setup, then refresh the portal.';
      teacherAuthStatus.dataset.state = 'error';
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.setAttribute('role', 'alert');
    }
  }, true);
  // A failed module/CDN request should be visible inside the Account screen,
  // rather than leaving the user with buttons that appear to do nothing.
  window.addEventListener('error', (event) => {
    const source = String(event.filename || event.target?.src || '');
    if (!/firebase|gstatic/i.test(source)) return;
    if (teacherAuthStatus) {
      teacherAuthStatus.textContent = 'Firebase could not load. Check your internet connection, then refresh the portal.';
      teacherAuthStatus.dataset.state = 'error';
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.setAttribute('role', 'alert');
    }
  }, true);
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const detail = `${reason?.stack || ''} ${reason?.message || reason || ''}`;
    if (!/firebase|gstatic|identitytoolkit/i.test(detail)) return;
    if (teacherAuthStatus) {
      teacherAuthStatus.textContent = 'Firebase authentication could not start. Check your internet connection and Firebase Email/Password settings, then refresh the portal.';
      teacherAuthStatus.dataset.state = 'error';
      teacherAuthStatus.hidden = false;
      teacherAuthStatus.setAttribute('role', 'alert');
    }
  });

  // Initial settings and panels.
  applyTheme(activeTheme);
  renderSoundPacks();
  updateSoundControls();
  updateDate();
  $('#currentYear').textContent = new Date().getFullYear();

  $('#soundOpen')?.addEventListener('click', () => openDialog(soundDialog));
  $('#themeOpen')?.addEventListener('click', () => openDialog(themeDialog));
  $('#pageRefresh')?.addEventListener('click', () => window.location.reload());

  soundToggle?.addEventListener('click', async () => {
    soundEnabled = !soundEnabled;
    updateSoundControls();
    saveSettings();
    if (soundEnabled) await playPack(activePack);
  });

  volumeSlider?.addEventListener('input', () => {
    volume = Math.min(100, Math.max(0, Number(volumeSlider.value) || 0));
    if (masterGain && audioContext) masterGain.gain.setTargetAtTime((volume / 100) * 0.72, audioContext.currentTime, 0.025);
    updateSoundControls();
    saveSettings();
  });

  soundList?.addEventListener('click', (event) => {
    const previewButton = event.target.closest('[data-preview-pack]');
    const selectButton = event.target.closest('[data-select-pack]');
    if (previewButton) {
      playPack(previewButton.dataset.previewPack);
      return;
    }
    if (selectButton) selectPack(selectButton.dataset.selectPack);
  });

  themeCards.forEach((card) => card.addEventListener('click', () => applyTheme(card.dataset.themeChoice)));

  $$('[data-close]').forEach((button) => button.addEventListener('click', () => closeDialog(document.getElementById(button.dataset.close))));
  [soundDialog, themeDialog, lessonDialog, messageDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(dialog); });
  });

  function setMobileMenu(open, restoreFocus = false) {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.hidden = !open;
    if (mobileMenuScrim) mobileMenuScrim.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menuToggle.setAttribute('title', open ? 'Close navigation' : 'Open navigation');
    menuToggle.classList.toggle('is-open', open);
    document.body.classList.toggle('ev-menu-open', open);
    if (open) {
      window.requestAnimationFrame(() => mobileMenu.querySelector('a, button')?.focus({ preventScroll: true }));
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }
  function openMobileMenu() { setMobileMenu(true); }
  function closeMobileMenu(restoreFocus = false) { setMobileMenu(false, restoreFocus); }

  // Expose one small bridge so the Firebase teacher-login handler can close
  // the same menu without duplicating visibility and accessibility state.
  window.EVNavigation = Object.freeze({ open: openMobileMenu, close: closeMobileMenu });

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMobileMenu(!isOpen);
  });
  mobileMenuScrim?.addEventListener('click', () => closeMobileMenu(true));
  mobileMenuClose?.addEventListener('click', () => closeMobileMenu(true));
  mobileMenu?.querySelectorAll('a[href^="#"]').forEach((link) => link.addEventListener('click', () => closeMobileMenu()));
  mobileMenu?.querySelector('[data-open-teacher]')?.addEventListener('click', () => closeMobileMenu());
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') closeMobileMenu(true);
  });

  function syncNavigationState(hash = window.location.hash || '#home') {
    const links = document.querySelectorAll('.main-navigation a[href^="#"], .mobile-menu-panel a[href^="#"]');
    links.forEach((link) => {
      const active = link.getAttribute('href') === hash;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
  syncNavigationState();
  window.addEventListener('hashchange', () => syncNavigationState());

  searchInput?.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase().replace(/\s+/g, ' ');
    let visibleCount = 0;
    classCards.forEach((card) => {
      const number = card.dataset.class;
      const matches = !query || `class ${number}`.includes(query) || number === query;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    if (noResults) noResults.hidden = visibleCount !== 0;
  });

  classCards.forEach((card) => card.addEventListener('click', () => openLessonPlan(card.dataset.class)));
  function updateCharacterCounter(field, counter) {
    if (!field || !counter) return;
    const count = field.value.length;
    counter.textContent = `${count} character${count === 1 ? '' : 's'}`;
    counter.classList.toggle('is-ready', count >= 3);
  }
  classworkDescription?.addEventListener('input', () => updateCharacterCounter(classworkDescription, classworkCounter));
  homeworkDescription?.addEventListener('input', () => updateCharacterCounter(homeworkDescription, homeworkCounter));
  updateCharacterCounter(classworkDescription, classworkCounter);
  updateCharacterCounter(homeworkDescription, homeworkCounter);

  planClass?.addEventListener('change', () => { updateBookPartOptions(); updateChapterOptions(); });
  planSubject?.addEventListener('change', () => { updateBookPartOptions(); updateChapterOptions(); });
  planBookPart?.addEventListener('change', updateChapterOptions);
  planChapter?.addEventListener('change', () => {
    const manual = planChapter.value === '__manual__';
    setManualField(manualChapterWrap, manualChapter, manual);
    updateTopicOptions(manual ? '__manual__' : planChapter.value.replace('chapter_', ''));
  });
  // Use the native label + checkbox/radio activation model. An earlier
  // delegated click handler called preventDefault() after the browser's
  // pre-activation had already toggled the control, then toggled it again.
  // On Android WebView that cancelled the final state, making topics and
  // classwork status appear unclickable. Change events are the single source
  // of truth for the dependent UI.
  topicPicker?.addEventListener('change', (event) => {
    if (event.target.matches('input[name="topicChoice"]')) syncTopicPicker();
  });
  manualTopic?.addEventListener('input', () => {
    if (topicSelectionSummary && getSelectedTopicValues().includes('__manual__')) {
      const names = getSelectedTopicNames();
      topicSelectionSummary.textContent = names.length ? `${names.length} topic${names.length === 1 ? '' : 's'} selected` : 'Enter the additional topic';
    }
    renderQuickStarter('classwork');
    renderQuickStarter('homework');
  });
  lessonType?.addEventListener('change', () => {
    updateLessonTypeField();
    starterIndexes.classwork = 0;
    starterIndexes.homework = 0;
    renderQuickStarter('classwork');
    renderQuickStarter('homework');
  });
  starterElements.classwork.next?.addEventListener('click', () => {
    starterIndexes.classwork = (starterIndexes.classwork + 1) % 5;
    renderQuickStarter('classwork');
  });
  starterElements.homework.next?.addEventListener('click', () => {
    starterIndexes.homework = (starterIndexes.homework + 1) % 5;
    renderQuickStarter('homework');
  });
  starterElements.classwork.use?.addEventListener('click', () => useQuickStarter('classwork'));
  starterElements.homework.use?.addEventListener('click', () => useQuickStarter('homework'));

  lessonForm?.addEventListener('reset', () => {
    window.setTimeout(() => {
      updateDate();
      updateBookPartOptions();
      updateChapterOptions();
      updateLessonTypeField();
      syncTopicPicker();
      updateCharacterCounter(classworkDescription, classworkCounter);
      updateCharacterCounter(homeworkDescription, homeworkCounter);
    }, 0);
  });

  function clearLessonFormFeedback() {
    const summary = $('#lessonFormStatus');
    if (summary) { summary.hidden = true; summary.textContent = ''; }
    $$('.lesson-validation-error', lessonForm).forEach((node) => node.remove());
    $$('[aria-invalid="true"]', lessonForm).forEach((node) => node.removeAttribute('aria-invalid'));
    $('.topic-field', lessonForm)?.classList.remove('has-validation-error');
    $('.status-field', lessonForm)?.classList.remove('has-validation-error');
  }

  function getFirstLessonFormIssue() {
    const required = [
      [planClass, 'Choose the class.'],
      [planPeriod, 'Choose Period 1 or Period 2.'],
      [planSubject, 'Choose the subject.'],
      [planBookPart, 'Choose the book or unit.'],
      [planChapter, 'Choose a chapter.'] ,
      [lessonType, 'Choose the lesson type.']
    ];
    for (const [control, message] of required) {
      if (control && !control.disabled && !String(control.value || '').trim()) return { control, message };
    }
    if (planChapter?.value === '__manual__' && manualChapter && !manualChapter.disabled && !manualChapter.value.trim()) {
      return { control: manualChapter, message: 'Enter the chapter name.' };
    }
    if (lessonType?.value === 'other' && otherLessonType && !otherLessonType.disabled && !otherLessonType.value.trim()) {
      return { control: otherLessonType, message: 'Enter the lesson type.' };
    }
    const topics = getSelectedTopicNames();
    if (!topics.length) {
      const firstChoice = topicPicker?.querySelector('input[name="topicChoice"]');
      return { control: firstChoice || (manualTopic && !manualTopic.disabled ? manualTopic : topicPicker), message: 'Select at least one topic covered in this period.' };
    }
    if (!selectedClassworkStatus()) {
      return { control: $('input[name="classworkStatus"]', lessonForm), message: 'Select Completed or Partially Completed for classwork status.' };
    }
    if (!classworkDescription?.value.trim() || classworkDescription.value.trim().length < 3) {
      return { control: classworkDescription, message: 'Describe the classwork in at least 3 characters.' };
    }
    if (!homeworkDescription?.value.trim() || homeworkDescription.value.trim().length < 3) {
      return { control: homeworkDescription, message: 'Describe the homework in at least 3 characters.' };
    }
    return null;
  }

  function showLessonFormIssue(issue) {
    clearLessonFormFeedback();
    const summary = $('#lessonFormStatus');
    if (summary) { summary.textContent = issue.message; summary.hidden = false; }
    const control = issue.control;
    const owner = control?.matches?.('input[name="topicChoice"]') ? $('.topic-field', lessonForm)
      : control?.matches?.('input[name="classworkStatus"]') ? $('.status-field', lessonForm)
      : control?.closest?.('.field');
    if (owner) {
      owner.classList.add('has-validation-error');
      const note = document.createElement('small');
      note.className = 'lesson-validation-error';
      note.textContent = issue.message;
      owner.append(note);
      owner.setAttribute('aria-invalid', 'true');
    }
    if (control?.setAttribute) control.setAttribute('aria-invalid', 'true');
    const scrollTarget = owner || control;
    scrollTarget?.scrollIntoView?.({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    if (control?.focus) window.setTimeout(() => control.focus({ preventScroll: true }), 120);
    showToast(issue.message);
  }

  lessonForm?.addEventListener('input', clearLessonFormFeedback);
  lessonForm?.addEventListener('change', clearLessonFormFeedback);
  lessonForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    updateDate();
    const issue = getFirstLessonFormIssue();
    if (issue) { showLessonFormIssue(issue); return; }
    clearLessonFormFeedback();
    try {
      const period = planPeriod?.value?.trim() || '';
      const topics = getSelectedTopicNames();
      const message = makeLessonMessage();
      if (!message || !message.trim()) throw new Error('The class update message could not be generated. Check the lesson details and try again.');
      const record = {
        classNumber: planClass.value,
        dateLabel: planDate.value,
        period,
        subject: planSubject.value,
        bookPart: getSelectedText(planBookPart),
        chapter: planChapter.value === '__manual__' ? manualChapter.value.trim() : getSelectedText(planChapter),
        topics,
        topic: topics.join(', '),
        lessonType: lessonType.value === 'other' ? otherLessonType.value.trim() : lessonType.value,
        classworkStatus: selectedClassworkStatus(),
        classwork: $('#classworkDescription').value.trim(),
        homework: $('#homeworkDescription').value.trim(),
        message
      };
      window.dispatchEvent(new CustomEvent('ezee:lesson-created', { detail: record }));
      showMessagePreview(message);
    } catch (error) {
      const message = error?.message || 'The lesson update could not be prepared. Please review the form and try again.';
      const summary = $('#lessonFormStatus');
      if (summary) { summary.textContent = message; summary.hidden = false; }
      showToast(message);
      console.error('Lesson review failed:', error);
    }
  });

  copyMessageButton?.addEventListener('click', () => copyText(latestMessage));
  shareMessageButton?.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share({ title: 'EZEE VISION CHAMPUA — Class Update', text: latestMessage }); }
      catch (error) { if (error.name !== 'AbortError') showToast('Sharing is not available here. Use Copy Message or WhatsApp.'); }
    } else {
      await copyText(latestMessage);
    }
  });

  resetQuickStarters();
  syncTopicPicker();

  // Premium scroll reveals. Content stays visible by default; enhancement is only enabled
  // when IntersectionObserver exists and the visitor has not requested reduced motion.
  const motionTargets = $$('[data-motion-reveal]');
  const reducedMotionRequested = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (motionTargets.length && 'IntersectionObserver' in window && !reducedMotionRequested) {
    document.documentElement.classList.add('motion-enhanced');
    const motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('motion-visible');
        motionObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    motionTargets.forEach((target) => motionObserver.observe(target));
  }

  $('#timerButton')?.addEventListener('click', () => showToast('Teaching Timer will be added in a later update.'));
  $('#noticeButton')?.addEventListener('click', () => showToast('You are all caught up. Notifications will appear here.'));

  // One chosen sound is used on taps throughout the portal. Preview/select controls have their own sound path.
  document.addEventListener('click', (event) => {
    const control = event.target.closest('button, a');
    if (!control || !soundEnabled) return;
    if (control.matches('[data-preview-pack], [data-select-pack], #soundToggle, #copyMessage, #shareMessage, #pageRefresh')) return;
    if (control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    playPack(activePack);
  }, true);

  $$('.brand-logo').forEach((image) => image.setAttribute('draggable', 'false'));
})();


/* ===== Consolidated from phase17-motion.js ===== */

/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 17
   Lightweight motion lifecycle manager.
   - Pauses hero-only motion when the hero leaves the viewport.
   - Pauses decorative animation when the browser tab is hidden.
   - Leaves all page content visible if observers are unavailable.
   ====================================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const hero = document.querySelector('.hero-section');

  const syncPageVisibility = () => {
    body.classList.toggle('ev-page-hidden', document.visibilityState !== 'visible');
  };

  syncPageVisibility();
  document.addEventListener('visibilitychange', syncPageVisibility, { passive: true });
  window.addEventListener('pageshow', syncPageVisibility, { passive: true });

  if (!hero || !('IntersectionObserver' in window)) {
    // No observer: keep the original CSS animations running normally.
    hero?.classList.add('ev-motion-in-view');
    return;
  }

  root.classList.add('ev-motion-observer');
  const heroObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target !== hero) continue;
      hero.classList.toggle('ev-motion-in-view', entry.isIntersecting);
    }
  }, {
    threshold: 0.01,
    rootMargin: '40px 0px 40px 0px'
  });

  heroObserver.observe(hero);
})();


/* ===== Consolidated from phase19-analytics.js ===== */

/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 19
   Teacher Analytics Dashboard
   Uses only the signed-in teacher's records exposed by lesson-tools.js.
   No extra database collection, tracking or third-party chart dependency.
   ====================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const dialog = $('#analyticsDialog');
  const content = $('#analyticsContent');
  const openButton = $('#teacherAnalytics');
  const refreshButton = $('#analyticsRefresh');
  const printButton = $('#analyticsPrint');
  const rangeControl = $('#analyticsRange');
  const classControl = $('#analyticsClassFilter');
  const subjectControl = $('#analyticsSubjectFilter');
  const periodControl = $('#analyticsPeriodFilter');
  const scopeLabel = $('#analyticsScope');

  if (!dialog || !content || !openButton) return;

  const toast = (message) => {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(window.__evAnalyticsToast);
    window.__evAnalyticsToast = setTimeout(() => node.classList.remove('show'), 3600);
  };

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function teacherApi() {
    return window.EVLessonTools || null;
  }

  function getRecords() {
    const records = teacherApi()?.getRecords?.();
    return Array.isArray(records) ? records : [];
  }

  function parseRecordDate(record) {
    const raw = String(record?.dateLabel || record?.date || '').trim();
    let date = null;
    let match = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (!date) {
      match = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
      if (match) date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
    }
    if (!date || Number.isNaN(date.getTime())) {
      match = raw.match(/(\d{1,2})\s+([A-Za-z]{3,})\s+(\d{4})/);
      if (match) date = new Date(`${match[2]} ${match[1]}, ${match[3]} 12:00:00`);
    }
    if (!date || Number.isNaN(date.getTime())) {
      const parsed = raw ? new Date(raw) : null;
      if (parsed && !Number.isNaN(parsed.getTime())) date = parsed;
    }
    if (!date || Number.isNaN(date.getTime())) {
      const clientDate = record?.createdAtClient ? new Date(record.createdAtClient) : null;
      if (clientDate && !Number.isNaN(clientDate.getTime())) date = clientDate;
    }
    if ((!date || Number.isNaN(date.getTime())) && record?.createdAt?.toDate) {
      const timestampDate = record.createdAt.toDate();
      if (!Number.isNaN(timestampDate.getTime())) date = timestampDate;
    }
    if (!date || Number.isNaN(date.getTime())) return null;
    date.setHours(0, 0, 0, 0);
    return date;
  }

  function classKey(record) {
    const match = String(record?.classNumber || '').match(/\d+/);
    return match ? match[0] : '';
  }

  function periodKey(record) {
    const value = String(record?.period || '').trim();
    if (!value) return 'Not recorded';
    const match = value.match(/period\s*(1|2)/i);
    if (match) return `Period ${match[1]}`;
    if (/^1$/.test(value)) return 'Period 1';
    if (/^2$/.test(value)) return 'Period 2';
    return value;
  }

  function monthKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  }

  function formatShortDate(date) {
    return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(date);
  }

  function startForRange(range, now = new Date()) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (range === '7d') start.setDate(start.getDate() - 6);
    else if (range === '30d') start.setDate(start.getDate() - 29);
    else if (range === 'month') start.setDate(1);
    else return null;
    return start;
  }

  function fillDynamicOptions(records) {
    const selectedClass = classControl.value;
    const selectedSubject = subjectControl.value;
    const classes = [...new Set(records.map(classKey).filter(Boolean))].sort((a, b) => Number(a) - Number(b));
    const subjects = [...new Set(records.map((record) => String(record.subject || '').trim()).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));

    classControl.innerHTML = '<option value="">All classes</option>' + classes.map((value) =>
      `<option value="${escapeHtml(value)}">Class ${escapeHtml(value)}</option>`).join('');
    subjectControl.innerHTML = '<option value="">All subjects</option>' + subjects.map((value) =>
      `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
    if (classes.includes(selectedClass)) classControl.value = selectedClass;
    if (subjects.includes(selectedSubject)) subjectControl.value = selectedSubject;
  }

  function getFilteredRecords(source = getRecords()) {
    const range = rangeControl.value || '30d';
    const start = startForRange(range);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    const classValue = classControl.value;
    const subjectValue = subjectControl.value;
    const periodValue = periodControl.value;

    return source.filter((record) => {
      const date = parseRecordDate(record);
      if (start && (!date || date < start || date > today)) return false;
      if (classValue && classKey(record) !== classValue) return false;
      if (subjectValue && String(record.subject || '').trim() !== subjectValue) return false;
      if (periodValue === '__unknown__' && periodKey(record) !== 'Not recorded') return false;
      if (periodValue && periodValue !== '__unknown__' && periodKey(record) !== periodValue) return false;
      return true;
    });
  }

  function getMetrics(records) {
    const dates = records.map(parseRecordDate).filter(Boolean);
    const teachingDays = new Set(dates.map((date) => date.getTime())).size;
    const classes = new Set(records.map(classKey).filter(Boolean));
    const subjects = new Set(records.map((record) => String(record.subject || '').trim()).filter(Boolean));
    return {
      lessons: records.length,
      days: teachingDays,
      classes: classes.size,
      subjects: subjects.size,
      average: teachingDays ? (records.length / teachingDays) : 0
    };
  }

  function countBy(records, keyFn) {
    const counts = new Map();
    records.forEach((record) => {
      const key = keyFn(record);
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return [...counts.entries()].map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  }

  function makeTrend(records, range) {
    const valid = records.map((record) => ({ record, date: parseRecordDate(record) })).filter((item) => item.date);
    const now = new Date();
    const buckets = [];
    if (range === '7d') {
      const start = startForRange('7d', now);
      for (let index = 0; index < 7; index += 1) {
        const date = new Date(start);
        date.setDate(start.getDate() + index);
        buckets.push({ key: date.getTime(), label: new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(date), value: 0 });
      }
      valid.forEach(({ date }) => {
        const bucket = buckets.find((item) => item.key === date.getTime());
        if (bucket) bucket.value += 1;
      });
      return { title: 'Daily activity', note: 'Lesson entries recorded over the last 7 days', buckets };
    }
    if (range === '30d' || range === 'month') {
      const start = startForRange(range, now);
      const days = range === 'month' ? new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() : 30;
      const weekCount = Math.ceil(days / 7);
      for (let index = 0; index < weekCount; index += 1) {
        const first = index * 7 + 1;
        const last = Math.min(first + 6, days);
        buckets.push({ key: index, label: `W${index + 1}`, detail: `${first}–${last}`, value: 0 });
      }
      valid.forEach(({ date }) => {
        if (date < start) return;
        const diffDays = Math.floor((date.getTime() - start.getTime()) / 86400000);
        const bucketIndex = Math.floor(diffDays / 7);
        if (buckets[bucketIndex]) buckets[bucketIndex].value += 1;
      });
      return { title: 'Weekly activity', note: range === 'month' ? 'Teaching activity by week this month' : 'Teaching activity across the last 30 days', buckets };
    }
    let monthStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const hasRecentActivity = valid.some(({ date }) => date >= monthStart);
    let trendNote = 'Recent 6-month trend · All-time totals include older records';
    if (!hasRecentActivity && valid.length) {
      const latestDate = new Date(Math.max(...valid.map(({ date }) => date.getTime())));
      monthStart = new Date(latestDate.getFullYear(), latestDate.getMonth() - 5, 1);
      trendNote = `Last recorded activity was ${new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' }).format(latestDate)} · Showing the 6-month period around that activity`;
    }
    for (let index = 0; index < 6; index += 1) {
      const date = new Date(monthStart.getFullYear(), monthStart.getMonth() + index, 1);
      buckets.push({ key: monthKey(date), label: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date), value: 0 });
    }
    valid.forEach(({ date }) => {
      const key = monthKey(date);
      const bucket = buckets.find((item) => item.key === key);
      if (bucket) bucket.value += 1;
    });
    return { title: 'Monthly activity', note: trendNote, buckets };
  }

  function verticalChart(trend) {
    const max = Math.max(1, ...trend.buckets.map((item) => item.value));
    return `<article class="ev-an-panel ev-an-trend-panel">
      <div class="ev-an-panel-head"><div><span class="ev-an-kicker">ACTIVITY TREND</span><h3>${escapeHtml(trend.title)}</h3><p>${escapeHtml(trend.note)}</p></div><span class="ev-an-panel-mark">↗</span></div>
      <div class="ev-an-vertical-chart" role="img" aria-label="${escapeHtml(trend.title)}: ${trend.buckets.map((item) => `${item.label} ${item.value}`).join(', ')}">
        ${trend.buckets.map((item) => {
          const height = item.value ? Math.max(7, Math.round((item.value / max) * 100)) : 0;
          return `<div class="ev-an-vbar-item"><span class="ev-an-vbar-value">${item.value || ''}</span><div class="ev-an-vbar-track"><i style="height:${height}%"></i></div><span class="ev-an-vbar-label">${escapeHtml(item.label)}</span></div>`;
        }).join('')}
      </div>
    </article>`;
  }

  function horizontalChart(title, kicker, rows, emptyText = 'No records for this selection.') {
    const max = Math.max(1, ...rows.map((item) => item.value));
    const body = rows.length ? rows.map((item) => {
      const width = item.value ? Math.max(2, Math.round((item.value / max) * 100)) : 0;
      const share = rows.reduce((sum, row) => sum + row.value, 0);
      const percent = share ? Math.round((item.value / share) * 100) : 0;
      return `<div class="ev-an-hbar-row"><div class="ev-an-hbar-meta"><span>${escapeHtml(item.label)}</span><strong>${item.value}<small>${percent}%</small></strong></div><div class="ev-an-hbar-track"><i style="width:${width}%"></i></div></div>`;
    }).join('') : `<p class="ev-an-chart-empty">${escapeHtml(emptyText)}</p>`;
    return `<article class="ev-an-panel"><div class="ev-an-panel-head"><div><span class="ev-an-kicker">${escapeHtml(kicker)}</span><h3>${escapeHtml(title)}</h3></div></div><div class="ev-an-hbar-list">${body}</div></article>`;
  }

  function insights(records, classes, subjects) {
    const weekdays = countBy(records, (record) => {
      const date = parseRecordDate(record);
      return date ? new Intl.DateTimeFormat('en-IN', { weekday: 'long' }).format(date) : '';
    });
    const topClass = classes[0];
    const topSubject = subjects[0];
    const topDay = weekdays[0];
    const items = [
      { label: 'Most taught class', value: topClass ? (/^\d+$/.test(topClass.label) ? `Class ${topClass.label}` : topClass.label) : '—', detail: topClass ? `${topClass.value} lesson entries` : 'No class data yet' },
      { label: 'Top subject', value: topSubject?.label || '—', detail: topSubject ? `${topSubject.value} lesson entries` : 'No subject data yet' },
      { label: 'Most active weekday', value: topDay?.label || '—', detail: topDay ? `${topDay.value} lesson entries` : 'No date data yet' }
    ];
    return `<article class="ev-an-panel ev-an-insights-panel"><div class="ev-an-panel-head"><div><span class="ev-an-kicker">AT A GLANCE</span><h3>Teaching insights</h3><p>Patterns calculated from the records in this view</p></div><span class="ev-an-panel-mark">✦</span></div><div class="ev-an-insight-list">${items.map((item, index) => `<div class="ev-an-insight"><span class="ev-an-insight-number">0${index + 1}</span><div><small>${escapeHtml(item.label)}</small><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.detail)}</span></div></div>`).join('')}</div></article>`;
  }

  function render() {
    const source = getRecords();
    fillDynamicOptions(source);
    const filtered = getFilteredRecords(source);
    const metrics = getMetrics(filtered);
    const range = rangeControl.value || '30d';
    const classes = countBy(filtered, (record) => classKey(record) || 'Not recorded');
    const subjects = countBy(filtered, (record) => String(record.subject || '').trim() || 'Subject not recorded');
    const periods = countBy(filtered, periodKey);
    const rangeLabel = ({ '7d': 'Last 7 days', '30d': 'Last 30 days', month: 'This month', all: 'All time' })[range] || 'Selected range';

    if (scopeLabel) scopeLabel.textContent = `Showing ${filtered.length} of ${source.length} saved lessons · ${rangeLabel}`;
    const hasRecords = filtered.length > 0;
    if (!hasRecords) {
      content.innerHTML = `<div class="ev-an-empty"><span class="ev-an-empty-icon">▤</span><h3>No lesson data in this view</h3><p>Try a wider date range or clear the class, subject and period filters. Analytics only appears after lesson records are saved to your teacher account.</p></div>`;
      return;
    }

    const trend = makeTrend(filtered, range);
    const subjectRows = subjects.slice(0, 6);
    const classRows = [...classes].sort((a, b) => {
      const aNum = Number(a.label) || 99;
      const bNum = Number(b.label) || 99;
      return aNum - bNum;
    }).map((item) => ({ ...item, label: /^\d+$/.test(item.label) ? `Class ${item.label}` : item.label }));
    const average = metrics.average.toFixed(metrics.average >= 10 ? 0 : 1);

    content.innerHTML = `
      <section class="ev-an-kpis" aria-label="Teaching performance summary">
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-lessons">▤</span><small>Lesson entries</small><strong>${metrics.lessons}</strong><span>Saved lesson plans</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-days">◷</span><small>Teaching days</small><strong>${metrics.days}</strong><span>Distinct dates with lessons</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-classes">⌂</span><small>Classes covered</small><strong>${metrics.classes}</strong><span>Different classes taught</span></article>
        <article class="ev-an-kpi"><span class="ev-an-kpi-icon ev-an-icon-average">↗</span><small>Average per day</small><strong>${average}</strong><span>Lessons per teaching day</span></article>
      </section>
      <section class="ev-an-chart-grid" aria-label="Teaching activity charts">
        ${verticalChart(trend)}
        ${horizontalChart('Class-wise coverage', 'CLASS DISTRIBUTION', classRows)}
        ${horizontalChart('Subject distribution', 'SUBJECT MIX', subjectRows)}
        ${horizontalChart('Period breakdown', 'PERIOD ANALYSIS', periods)}
        ${insights(filtered, classes, subjects)}
      </section>
      <p class="ev-an-data-note">Based on ${filtered.length} saved lesson ${filtered.length === 1 ? 'entry' : 'entries'} for the selected filters. Unrecorded dates are excluded from teaching-day and trend calculations.</p>`;
  }

  function showDialog() {
    const user = teacherApi()?.getTeacher?.();
    if (!user) {
      toast('Please sign in as a teacher before opening analytics.');
      $('#teacherSignIn')?.click();
      return;
    }
    if (!dialog.open) {
      window.EVApp?.beforePanelOpen('teacher');
      dialog.showModal();
    }
    render();
  }

  function csvEscape(value) {
    return `"${String(value ?? '').replace(/"/g, '""')}"`;
  }

  function buildPrintHtml(records) {
    const metrics = getMetrics(records);
    const classes = countBy(records, (record) => classKey(record) ? `Class ${classKey(record)}` : 'Not recorded');
    const subjects = countBy(records, (record) => String(record.subject || '').trim() || 'Not recorded');
    const periods = countBy(records, periodKey);
    const trend = makeTrend(records, 'all');
    const teacher = teacherApi()?.getTeacher?.();
    const generated = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
    const rangeLabel = ({ '7d': 'Last 7 days', '30d': 'Last 30 days', month: 'This month', all: 'All time' })[rangeControl.value || '30d'] || 'Selected range';
    const activeFilters = [
      rangeLabel,
      classControl.value ? `Class ${classControl.value}` : '',
      subjectControl.value || '',
      periodControl.value === '__unknown__' ? 'Period not recorded' : (periodControl.value || '')
    ].filter(Boolean).join(' · ');
    const sections = [
      ['Class-wise coverage', classes],
      ['Subject distribution', subjects],
      ['Period breakdown', periods],
      ['Recent six-month trend', trend.buckets.map((item) => ({ label: item.label, value: item.value }))]
    ];
    const tables = sections.map(([title, rows]) => `<section><h2>${escapeHtml(title)}</h2><table><thead><tr><th>Category</th><th>Lesson entries</th></tr></thead><tbody>${rows.length ? rows.map((item) => `<tr><td>${escapeHtml(item.label)}</td><td>${item.value}</td></tr>`).join('') : '<tr><td colspan="2">No data</td></tr>'}</tbody></table></section>`).join('');
    const logoUrl = new URL('./assets/ev-logo.webp', window.location.href).href;
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EZEE VISION CHAMPUA – Teaching Analytics</title><style>
      @page{size:A4 portrait;margin:14mm}*{box-sizing:border-box}body{margin:0;color:#20362b;font:10pt Arial,Helvetica,sans-serif;line-height:1.45}.head{text-align:center;padding:12px 14px;border:1.5px solid #245b43;border-radius:10px;background:#f3f7ef}.logo{width:48px;height:48px;object-fit:contain}.brand{font-size:15pt;font-weight:800;letter-spacing:1.2px;color:#174833}.sub{font-size:7pt;letter-spacing:1.5px;color:#718075;margin-top:3px}.title{font-size:19pt;font-weight:800;margin:12px 0 3px}.meta{font-size:8pt;color:#65736a}.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px;text-align:left}.stat{border:1px solid #dce5d9;border-radius:7px;padding:8px;background:#fff}.stat small{display:block;text-transform:uppercase;font-size:6.5pt;color:#718075;letter-spacing:.5px}.stat strong{display:block;font-size:16pt;color:#245b43;margin-top:2px}section{margin:16px 0}h2{font-size:12pt;color:#174833;border-bottom:1px solid #dce5d9;padding-bottom:5px}table{width:100%;border-collapse:collapse;font-size:9pt}th,td{text-align:left;padding:7px 9px;border:1px solid #dce5d9}th{background:#eff4ed;color:#245b43}td:last-child,th:last-child{text-align:right;width:28%}.foot{text-align:center;margin-top:24px;padding-top:8px;border-top:1px solid #dce5d9;font-size:7pt;color:#819087}@media print{body{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style></head><body>
      <header class="head"><img class="logo" src="${escapeHtml(logoUrl)}" alt="EZEE VISION"><div class="brand">EZEE VISION CHAMPUA</div><div class="sub">TEACHER WORKSPACE · PRIVATE ACADEMIC RECORDS</div><div class="title">TEACHING ANALYTICS REPORT</div><div class="meta">Teacher: ${escapeHtml(teacher?.email || 'Signed-in teacher')} · Generated: ${escapeHtml(generated)}<br>View: ${escapeHtml(activeFilters)}</div>
      <div class="stats"><div class="stat"><small>Lesson entries</small><strong>${metrics.lessons}</strong></div><div class="stat"><small>Teaching days</small><strong>${metrics.days}</strong></div><div class="stat"><small>Classes covered</small><strong>${metrics.classes}</strong></div><div class="stat"><small>Average per day</small><strong>${metrics.average.toFixed(1)}</strong></div></div></header>
      ${tables}<footer class="foot">EZEE VISION CHAMPUA · Teaching Analytics · Private to the signed-in teacher</footer></body></html>`;
  }

  function printReport() {
    const records = getFilteredRecords();
    if (!records.length) { toast('There are no records to include in this report.'); return; }
    const html = buildPrintHtml(records);
    if (window.AndroidBridge?.printHtml) {
      window.AndroidBridge.printHtml('EZEE VISION CHAMPUA – Teaching Analytics', html);
      toast('Opening the A4 analytics report.');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) { toast('Allow pop-ups to open the print report.'); return; }
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => printWindow.print();
  }

  openButton.addEventListener('click', showDialog);
  [rangeControl, classControl, subjectControl, periodControl].forEach((control) => control?.addEventListener('change', render));
  refreshButton?.addEventListener('click', async () => {
    const api = teacherApi();
    if (!api?.loadAllRecords) { toast('Analytics data service is not ready. Reload the portal.'); return; }
    refreshButton.disabled = true;
    refreshButton.setAttribute('aria-busy', 'true');
    refreshButton.textContent = 'Refreshing…';
    try {
      await api.loadAllRecords(true);
      render();
    } finally {
      refreshButton.disabled = false;
      refreshButton.removeAttribute('aria-busy');
      refreshButton.textContent = '↻ Refresh';
    }
  });
  printButton?.addEventListener('click', printReport);
  window.addEventListener('ezee:records-updated', () => {
    if (dialog.open) render();
  });

  window.EVAnalytics = { render, getFilteredRecords };
})();


/* ===== Consolidated from phase20-accessibility.js ===== */

/* ======================================================================
   EZEE VISION CHAMPUA — PHASE 20
   Accessible form feedback and keyboard/mobile micro UX.
   No lesson records, Firebase calls or analytics calculations are changed.
   ====================================================================== */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const formControls = 'input:not([type="hidden"]), select, textarea';

  function addDescribedBy(element, id) {
    if (!element || !id) return;
    const current = new Set((element.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean));
    current.add(id);
    element.setAttribute('aria-describedby', Array.from(current).join(' '));
  }

  function ensureHelperDescriptions() {
    $$('.field').forEach((field, index) => {
      const controls = $$(formControls, field).filter((control) => !control.hidden && control.type !== 'hidden');
      const helpers = $$(':scope > .field-hint, :scope > .field-meta', field);
      controls.forEach((control) => {
        helpers.forEach((helper, helperIndex) => {
          if (!helper.id) helper.id = `ev-field-help-${index + 1}-${helperIndex + 1}`;
          addDescribedBy(control, helper.id);
        });
      });
    });

    const picker = $('#topicPicker');
    if (picker) {
      addDescribedBy(picker, 'topicHint');
      addDescribedBy(picker, 'topicSelectionSummary');
    }
  }

  function errorOwner(control) {
    if (!control) return null;
    if (control.matches('input[type="radio"][name="classworkStatus"]')) return $('.status-field');
    if (control.matches('input[name="topicChoice"]')) return $('#topicPicker')?.closest('.topic-field') || $('#topicPicker');
    return control.closest('.field') || control.parentElement;
  }

  function errorTarget(control) {
    if (control?.matches('input[type="radio"][name="classworkStatus"]')) return $('.status-field');
    if (control?.matches('input[name="topicChoice"]')) return $('#topicPicker');
    return control;
  }

  function errorMessage(control) {
    if (!control) return 'Please check this field.';
    const validity = control.validity;
    if (validity?.valueMissing) {
      if (control.tagName === 'SELECT') return 'Choose an option to continue.';
      if (control.type === 'email') return 'Enter your teacher email address.';
      if (control.type === 'password') return 'Enter your password.';
      return 'This field is required.';
    }
    if (validity?.typeMismatch && control.type === 'email') return 'Enter a valid email address, for example name@example.com.';
    if (validity?.tooShort) return `Enter at least ${control.minLength} characters.`;
    if (validity?.patternMismatch) return 'Use the requested format for this field.';
    if (control.matches('input[type="radio"][name="classworkStatus"]')) return 'Select whether the classwork was completed or partially completed.';
    return control.validationMessage || 'Please check this field.';
  }

  function showError(control, message) {
    const owner = errorOwner(control);
    const target = errorTarget(control);
    if (!owner || !target) return;
    const key = control.id || control.name || 'field';
    const id = `ev-a11y-error-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    let error = document.getElementById(id);
    if (!error) {
      error = document.createElement('small');
      error.id = id;
      error.className = 'ev-a11y-field-error';
      error.setAttribute('role', 'alert');
      owner.appendChild(error);
    }
    error.textContent = message || errorMessage(control);
    target.setAttribute('aria-invalid', 'true');
    addDescribedBy(target, id);
    if (owner !== target && owner.matches('.status-field, .topic-field')) owner.setAttribute('aria-invalid', 'true');
    return target;
  }

  function clearError(control) {
    if (!control) return;
    const owner = errorOwner(control);
    const target = errorTarget(control);
    if (!owner || !target) return;
    const key = control.id || control.name || 'field';
    const id = `ev-a11y-error-${key.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    document.getElementById(id)?.remove();
    target.removeAttribute('aria-invalid');
    const remaining = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter((value) => value && value !== id);
    if (remaining.length) target.setAttribute('aria-describedby', remaining.join(' '));
    else target.removeAttribute('aria-describedby');
    if (owner.matches('.status-field, .topic-field')) owner.removeAttribute('aria-invalid');
  }

  function bindFormValidation(form) {
    if (!form) return;
    form.addEventListener('invalid', (event) => {
      showError(event.target);
    }, true);

    form.addEventListener('input', (event) => {
      const control = event.target;
      if (control.matches(formControls) && !control.matches('input[name="topicChoice"]') && control.validity?.valid) clearError(control);
    });
    form.addEventListener('change', (event) => {
      const control = event.target;
      if (control.matches(formControls) && !control.matches('input[name="topicChoice"]') && control.validity?.valid) clearError(control);
      if (control.matches('input[type="radio"][name="classworkStatus"]')) {
        if ($('input[name="classworkStatus"]:checked', form)) clearError(control);
      }
    });

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        $$('.ev-a11y-field-error', form).forEach((node) => node.remove());
        $$('[aria-invalid="true"]', form).forEach((node) => {
          node.removeAttribute('aria-invalid');
          const remaining = (node.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && !id.startsWith('ev-a11y-error-'));
          if (remaining.length) node.setAttribute('aria-describedby', remaining.join(' '));
          else node.removeAttribute('aria-describedby');
        });
      }, 0);
    });
  }

  function bindCustomTopicValidation() {
    const form = $('#lessonPlanForm');
    const picker = $('#topicPicker');
    const manual = $('#manualTopic');
    if (!form || !picker) return;

    const validTopicsExist = () => {
      const selected = $$('input[name="topicChoice"]:checked', picker);
      if (selected.some((input) => input.value !== '__manual__')) return true;
      if (selected.some((input) => input.value === '__manual__') && manual?.value.trim()) return true;
      return !selected.length && manual && !manual.disabled && Boolean(manual.value.trim());
    };

    const topicErrorControl = () => picker.querySelector('input[name="topicChoice"]') || (manual && !manual.disabled ? manual : picker);
    picker.addEventListener('change', () => {
      if (validTopicsExist()) clearError(topicErrorControl());
    });
    manual?.addEventListener('input', () => {
      if (validTopicsExist()) clearError(topicErrorControl());
    });

    // Run before the existing lesson submit handler so incomplete topic groups
    // receive an inline message and are not submitted or saved accidentally.
    form.addEventListener('submit', (event) => {
      if (validTopicsExist()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const firstChoice = picker.querySelector('input[name="topicChoice"]');
      const target = showError(firstChoice || manual || picker, 'Select at least one topic, or enter the topic manually.');
      if (target?.focus) target.focus({ preventScroll: true });
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      picker.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }, true);
  }

  function bindMobileMenuFocus() {
    const toggle = $('#menuToggle');
    const panel = $('#mobileMenuPanel');
    const close = $('#mobileMenuClose');
    const scrim = $('#mobileMenuScrim');
    if (!toggle || !panel) return;

    toggle.addEventListener('click', () => {
      window.requestAnimationFrame(() => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        if (expanded) panel.querySelector('a:not([aria-disabled="true"]), button:not(:disabled)')?.focus({ preventScroll: true });
        else toggle.focus({ preventScroll: true });
      });
    });
    [close, scrim].filter(Boolean).forEach((button) => button.addEventListener('click', () => {
      window.requestAnimationFrame(() => toggle.focus({ preventScroll: true }));
    }));
    panel.addEventListener('click', (event) => {
      if (!event.target.closest('a, button')) return;
      const link = event.target.closest('a[href^="#"]');
      if (link) {
        const target = document.querySelector(link.getAttribute('href'));
        if (target && target !== document.body) {
          window.setTimeout(() => {
            if (!panel.hidden && toggle.getAttribute('aria-expanded') === 'true') return;
            if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
            target.focus?.({ preventScroll: true });
          }, 180);
        }
      }
    });
  }

  function enhanceDynamicStatus() {
    const topicSummary = $('#topicSelectionSummary');
    if (topicSummary) {
      topicSummary.setAttribute('role', 'status');
      topicSummary.setAttribute('aria-live', 'polite');
      topicSummary.setAttribute('aria-atomic', 'true');
    }
    const toast = $('#toast');
    if (toast) {
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.setAttribute('aria-atomic', 'true');
    }
    const analyticsScope = $('#analyticsScope');
    analyticsScope?.setAttribute('aria-atomic', 'true');
  }

  function initialise() {
    ensureHelperDescriptions();
    bindFormValidation($('#lessonPlanForm'));
    bindFormValidation($('#teacherAuthForm'));
    // Lesson topic and required-field validation is handled by the unified submit flow above.
    bindMobileMenuFocus();
    enhanceDynamicStatus();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialise, { once: true });
  else initialise();
})();


/* ===== Consolidated from phase21-app-navigation.js ===== */

/* EZEE VISION CHAMPUA — unified app navigation controller.
   Keeps four tabs synchronised across the global bar and full-screen panels. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const home = $('#home');
  const teacher = $('#teacherPortalScreen');
  const footer = $('.site-footer');
  const globalNav = $('#appBottomNav');
  const accountDialog = $('#accountDialog');
  const historyDialog = $('#historyDialog');
  const analyticsDialog = $('#analyticsDialog');
  const panelDialogs = [accountDialog, historyDialog, analyticsDialog].filter(Boolean);
  if (!home || !teacher || !globalNav) return;

  let activeView = 'home';
  const programmaticClose = new WeakSet();

  function setTab(tab) {
    $$('[data-app-tab]').forEach((button) => {
      const active = button.dataset.appTab === tab;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    document.body.dataset.appTab = tab;
  }

  function setView(view, shouldScroll = true) {
    activeView = view === 'teacher' ? 'teacher' : 'home';
    home.hidden = activeView !== 'home';
    teacher.hidden = activeView !== 'teacher';
    if (footer) footer.hidden = activeView !== 'home';
    document.body.dataset.appView = activeView;
    setTab(activeView);

    $$('.main-navigation .nav-link').forEach((link) => {
      const isHome = link.matches('a[href="#home"]') && activeView === 'home';
      const isTeacher = link.matches('[data-open-teacher]') && activeView === 'teacher';
      link.classList.toggle('active', isHome || isTeacher);
      if (isHome || isTeacher) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const target = activeView === 'teacher' ? teacher : home;
      window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
    }
  }

  function closePanelDialogs() {
    panelDialogs.forEach((dialog) => {
      if (dialog.open) {
        programmaticClose.add(dialog);
        dialog.close();
      }
    });
  }

  function openAccount() {
    const button = $('#teacherSignIn');
    if (button && !button.disabled) {
      button.click();
      return;
    }
    if (accountDialog && !accountDialog.open) {
      setTab('account');
      accountDialog.showModal();
    }
  }

  function openDiary() {
    if (!window.EVCloud?.user) {
      setTab('account');
      openAccount();
      return;
    }
    const historyButton = $('#teacherHistory');
    if (historyButton && !historyButton.disabled) {
      historyButton.click();
      return;
    }
    if (historyDialog && !historyDialog.open) {
      setTab('diary');
      historyDialog.showModal();
      window.EVLessonTools?.loadAllRecords?.(false);
    }
  }

  function navigate(tab) {
    if (tab === 'home' || tab === 'teacher') {
      closePanelDialogs();
      setView(tab);
      return;
    }
    if (tab === 'diary') {
      if (historyDialog?.open) { setTab('diary'); return; }
      closePanelDialogs();
      setTab('diary');
      openDiary();
      return;
    }
    if (tab === 'account') {
      if (accountDialog?.open) { setTab('account'); return; }
      closePanelDialogs();
      setTab('account');
      openAccount();
    }
  }

  function handleAndroidBack() {
    const openPanel = panelDialogs.find((dialog) => dialog.open);
    if (openPanel) {
      openPanel.dispatchEvent(new Event('cancel', { cancelable: true }));
      if (openPanel.open) {
        programmaticClose.add(openPanel);
        openPanel.close();
      }
      return true;
    }
    const otherDialog = [...document.querySelectorAll('dialog[open]')].pop();
    if (otherDialog) {
      otherDialog.close();
      return true;
    }
    if (activeView === 'teacher') {
      setView('home');
      return true;
    }
    return false;
  }

  // Each app panel owns an embedded copy of the same four-button navigation.
  $$('.ev-app-panel-nav-host').forEach((host) => {
    const clone = globalNav.cloneNode(true);
    clone.removeAttribute('id');
    clone.classList.remove('ev-app-bottom-nav--global');
    clone.classList.add('ev-app-bottom-nav--embedded');
    clone.setAttribute('aria-label', 'App navigation');
    host.appendChild(clone);
  });

  document.addEventListener('click', (event) => {
    const tabButton = event.target.closest('[data-app-tab]');
    if (tabButton) {
      event.preventDefault();
      navigate(tabButton.dataset.appTab);
      return;
    }
    const appLink = event.target.closest('a[href="#home"], a[href="#classes"]');
    if (appLink && !appLink.hasAttribute('data-no-app-route')) {
      event.preventDefault();
      const target = appLink.getAttribute('href');
      closePanelDialogs();
      setView('home', false);
      if (target === '#classes') {
        window.requestAnimationFrame(() => $('#classes')?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start'
        }));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  });

  panelDialogs.forEach((dialog) => {
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closePanelDialogs();
      setView(activeView);
    });
    dialog.addEventListener('close', () => {
      if (programmaticClose.has(dialog)) {
        programmaticClose.delete(dialog);
        return;
      }
      if (!panelDialogs.some((item) => item.open)) setTab(activeView);
    });
  });

  window.EVApp = Object.freeze({
    navigate,
    beforePanelOpen: (tab) => setTab(tab),
    handleAndroidBack,
    get activeView() { return activeView; },
    get currentTab() { return document.body.dataset.appTab || activeView; }
  });

  setView('home', false);
})();
