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
          "name": "Unit 1: Learning Together",
          "topics": [
            "The Day the River Spoke",
            "Try Again",
            "Three Days to See"
          ]
        }
      ],
      "Poorvi — Unit 2: Wit and Humour": [
        {
          "name": "Unit 2: Wit and Humour",
          "topics": [
            "Animals, Birds, and Dr. Dolittle",
            "A Funny Man",
            "Say the Right Thing"
          ]
        }
      ],
      "Poorvi — Unit 3: Dreams and Discoveries": [
        {
          "name": "Unit 3: Dreams and Discoveries",
          "topics": [
            "My Brother’s Great Invention",
            "Paper Boats",
            "North, South, East, West"
          ]
        }
      ],
      "Poorvi — Unit 4: Travel and Adventure": [
        {
          "name": "Unit 4: Travel and Adventure",
          "topics": [
            "The Tunnel",
            "Travel",
            "Conquering the Summit"
          ]
        }
      ],
      "Poorvi — Unit 5: Bravehearts": [
        {
          "name": "Unit 5: Bravehearts",
          "topics": [
            "A Homage to Our Brave Soldiers",
            "My Dear Soldiers",
            "Rani Abbakka"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Prakash — Part I": [
        {
          "name": "Chapter 1: Large Numbers Around Us",
          "topics": []
        },
        {
          "name": "Chapter 2: Arithmetic Expressions",
          "topics": []
        },
        {
          "name": "Chapter 3: A Peek Beyond the Point",
          "topics": []
        },
        {
          "name": "Chapter 4: Expressions Using Letter-Numbers",
          "topics": []
        },
        {
          "name": "Chapter 5: Parallel and Intersecting Lines",
          "topics": []
        },
        {
          "name": "Chapter 6: Number Play",
          "topics": []
        },
        {
          "name": "Chapter 7: A Tale of Three Intersecting Lines",
          "topics": []
        },
        {
          "name": "Chapter 8: Working with Fractions",
          "topics": []
        }
      ],
      "Ganita Prakash — Part II": [
        {
          "name": "Chapter 9: Geometric Twins",
          "topics": []
        },
        {
          "name": "Chapter 10: Operations with Integers",
          "topics": []
        },
        {
          "name": "Chapter 11: Finding Common Ground",
          "topics": []
        },
        {
          "name": "Chapter 12: Another Peek Beyond the Point",
          "topics": []
        },
        {
          "name": "Chapter 13: Connecting the Dots...",
          "topics": []
        },
        {
          "name": "Chapter 14: Constructions and Tilings",
          "topics": []
        },
        {
          "name": "Chapter 15: Finding the Unknown",
          "topics": []
        }
      ]
    },
    "Science": {
      "Curiosity": [
        {
          "name": "Chapter 1: The Ever-Evolving World of Science",
          "topics": []
        },
        {
          "name": "Chapter 2: Exploring Substances: Acidic, Basic, and Neutral",
          "topics": []
        },
        {
          "name": "Chapter 3: Electricity: Circuits and Their Components",
          "topics": []
        },
        {
          "name": "Chapter 4: The World of Metals and Non-metals",
          "topics": []
        },
        {
          "name": "Chapter 5: Changes Around Us: Physical and Chemical",
          "topics": []
        },
        {
          "name": "Chapter 6: Adolescence: A Stage of Growth and Change",
          "topics": []
        },
        {
          "name": "Chapter 7: Heat Transfer in Nature",
          "topics": []
        },
        {
          "name": "Chapter 8: Measurement of Time and Motion",
          "topics": []
        },
        {
          "name": "Chapter 9: Life Processes in Animals",
          "topics": []
        },
        {
          "name": "Chapter 10: Life Processes in Plants",
          "topics": []
        },
        {
          "name": "Chapter 11: Light: Shadows and Reflections",
          "topics": []
        },
        {
          "name": "Chapter 12: Earth, Moon, and the Sun",
          "topics": []
        }
      ]
    },
    "Social Science": {
      "Exploring Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Geographical Diversity of India",
          "topics": []
        },
        {
          "name": "Chapter 2: Understanding the Weather",
          "topics": []
        },
        {
          "name": "Chapter 3: Climates of India",
          "topics": []
        },
        {
          "name": "Chapter 4: New Beginnings: Cities and States",
          "topics": []
        },
        {
          "name": "Chapter 5: The Rise of Empires",
          "topics": []
        },
        {
          "name": "Chapter 6: The Age of Reorganisation",
          "topics": []
        },
        {
          "name": "Chapter 7: The Gupta Era: An Age of Tireless Creativity",
          "topics": []
        },
        {
          "name": "Chapter 8: How the Land Becomes Sacred",
          "topics": []
        },
        {
          "name": "Chapter 9: From the Rulers to the Ruled: Types of Governments",
          "topics": []
        },
        {
          "name": "Chapter 10: The Constitution of India — An Introduction",
          "topics": []
        },
        {
          "name": "Chapter 11: From Barter to Money",
          "topics": []
        },
        {
          "name": "Chapter 12: Understanding Markets",
          "topics": []
        }
      ],
      "Exploring Society: India and Beyond — Part II": [
        {
          "name": "Chapter 13: The Story of Indian Farming",
          "topics": []
        },
        {
          "name": "Chapter 14: India and Her Neighbours",
          "topics": []
        },
        {
          "name": "Chapter 15: Empires and Kingdoms: 6th to 10th Centuries",
          "topics": []
        },
        {
          "name": "Chapter 16: Turning Tides: 11th and 12th Centuries",
          "topics": []
        },
        {
          "name": "Chapter 17: India, a Home to Many",
          "topics": []
        },
        {
          "name": "Chapter 18: The State, the Government, and You",
          "topics": []
        },
        {
          "name": "Chapter 19: Infrastructure: Engine of India’s Development",
          "topics": []
        },
        {
          "name": "Chapter 20: Banks and the Magic of Finance",
          "topics": []
        }
      ]
    }
  },
  "8": {
    "English Literature": {
      "Poorvi — Unit 1: Wit and Wisdom": [
        {
          "name": "Unit 1: Wit and Wisdom",
          "topics": [
            "The Wit that Won Hearts",
            "A Concrete Example",
            "Wisdom Paves the Way"
          ]
        }
      ],
      "Poorvi — Unit 2: Values and Dispositions": [
        {
          "name": "Unit 2: Values and Dispositions",
          "topics": [
            "A Tale of Valour: Major Somnath Sharma and the Battle of Badgam",
            "Somebody’s Mother",
            "Verghese Kurien — I Too Had a Dream"
          ]
        }
      ],
      "Poorvi — Unit 3: Mystery and Magic": [
        {
          "name": "Unit 3: Mystery and Magic",
          "topics": [
            "The Case of the Fifth Word",
            "The Magic Brush of Dreams",
            "Spectacular Wonders"
          ]
        }
      ],
      "Poorvi — Unit 4: Environment": [
        {
          "name": "Unit 4: Environment",
          "topics": [
            "The Cherry Tree",
            "Harvest Hymn",
            "Waiting for the Rain"
          ]
        }
      ],
      "Poorvi — Unit 5: Science and Curiosity": [
        {
          "name": "Unit 5: Science and Curiosity",
          "topics": [
            "Feathered Friend",
            "Magnifying Glass",
            "Bibha Chowdhuri: The Beam of Light that Lit the Path for Women in Indian Science"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Prakash — Part I": [
        {
          "name": "Chapter 1: A Square and a Cube",
          "topics": []
        },
        {
          "name": "Chapter 2: Power Play",
          "topics": []
        },
        {
          "name": "Chapter 3: A Story of Numbers",
          "topics": []
        },
        {
          "name": "Chapter 4: Quadrilaterals",
          "topics": []
        },
        {
          "name": "Chapter 5: Number Play",
          "topics": []
        },
        {
          "name": "Chapter 6: We Distribute, Yet Things Multiply",
          "topics": []
        },
        {
          "name": "Chapter 7: Proportional Reasoning — 1",
          "topics": []
        }
      ],
      "Ganita Prakash — Part II": [
        {
          "name": "Chapter 8: Fractions in Disguise",
          "topics": []
        },
        {
          "name": "Chapter 9: The Baudhāyana-Pythagoras Theorem",
          "topics": []
        },
        {
          "name": "Chapter 10: Proportional Reasoning — 2",
          "topics": []
        },
        {
          "name": "Chapter 11: Exploring Some Geometric Themes",
          "topics": []
        },
        {
          "name": "Chapter 12: Tales by Dots and Lines",
          "topics": []
        },
        {
          "name": "Chapter 13: Algebra Play",
          "topics": []
        },
        {
          "name": "Chapter 14: Area",
          "topics": []
        }
      ]
    },
    "Science": {
      "Curiosity": [
        {
          "name": "Chapter 1: Exploring the Investigative World of Science",
          "topics": []
        },
        {
          "name": "Chapter 2: The Invisible Living World: Beyond Our Naked Eye",
          "topics": []
        },
        {
          "name": "Chapter 3: Health: The Ultimate Treasure",
          "topics": []
        },
        {
          "name": "Chapter 4: Electricity: Magnetic and Heating Effects",
          "topics": []
        },
        {
          "name": "Chapter 5: Exploring Forces",
          "topics": []
        },
        {
          "name": "Chapter 6: Pressure, Winds, Storms, and Cyclones",
          "topics": []
        },
        {
          "name": "Chapter 7: Particulate Nature of Matter",
          "topics": []
        },
        {
          "name": "Chapter 8: Nature of Matter: Elements, Compounds, and Mixtures",
          "topics": []
        },
        {
          "name": "Chapter 9: The Amazing World of Solutes, Solvents, and Solutions",
          "topics": []
        },
        {
          "name": "Chapter 10: Light: Mirrors and Lenses",
          "topics": []
        },
        {
          "name": "Chapter 11: Keeping Time with the Skies",
          "topics": []
        },
        {
          "name": "Chapter 12: How Nature Works in Harmony",
          "topics": []
        },
        {
          "name": "Chapter 13: Our Home: Earth, a Unique Life-Sustaining Planet",
          "topics": []
        }
      ]
    },
    "Social Science": {
      "Exploring Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Natural Resources and Their Use",
          "topics": []
        },
        {
          "name": "Chapter 2: Reshaping India’s Political Map",
          "topics": []
        },
        {
          "name": "Chapter 3: The Rise of the Marathas",
          "topics": []
        },
        {
          "name": "Chapter 4: The Colonial Era in India",
          "topics": []
        },
        {
          "name": "Chapter 5: Universal Franchise and India’s Electoral System",
          "topics": []
        },
        {
          "name": "Chapter 6: The Parliamentary System: Legislature and Executive",
          "topics": []
        },
        {
          "name": "Chapter 7: Factors of Production",
          "topics": []
        }
      ],
      "Exploring Society: India and Beyond — Part II": [
        {
          "name": "Chapter 8: World Geography: Some Glimpses",
          "topics": []
        },
        {
          "name": "Chapter 9: India’s Long Road to Independence",
          "topics": []
        },
        {
          "name": "Chapter 10: A Journey Through Indian Architecture",
          "topics": []
        },
        {
          "name": "Chapter 11: The Role of the Judiciary in Our Society",
          "topics": []
        },
        {
          "name": "Chapter 12: Citizenship: Rights and Duties",
          "topics": []
        },
        {
          "name": "Chapter 13: Dynamics of Population",
          "topics": []
        },
        {
          "name": "Chapter 14: India’s Urban Landscape",
          "topics": []
        },
        {
          "name": "Chapter 15: Cultural Currents: 13th to 17th Centuries",
          "topics": []
        }
      ]
    }
  },
  "9": {
    "English Literature": {
      "Kaveri — Unit 1": [
        {
          "name": "Unit 1: Reading and Reflection",
          "topics": [
            "How I Taught My Grandmother to Read",
            "Bharat Our Land"
          ]
        }
      ],
      "Kaveri — Unit 2": [
        {
          "name": "Unit 2: Work and Vocation",
          "topics": [
            "The Pot Maker",
            "Gifts of Grace: Honouring Our Vocations"
          ]
        }
      ],
      "Kaveri — Unit 3": [
        {
          "name": "Unit 3: Change and Growth",
          "topics": [
            "Winds of Change",
            "Canvas of Soil"
          ]
        }
      ],
      "Kaveri — Unit 4": [
        {
          "name": "Unit 4: Memory and Relationships",
          "topics": [
            "Vitamin-M",
            "I Cannot Remember My Mother"
          ]
        }
      ],
      "Kaveri — Unit 5": [
        {
          "name": "Unit 5: Possibilities and Achievement",
          "topics": [
            "The World of Limitless Possibilities",
            "Nine Gold Medals"
          ]
        }
      ],
      "Kaveri — Unit 6": [
        {
          "name": "Unit 6: Music and Harmony",
          "topics": [
            "Twin Melodies",
            "A Friend Found in Music"
          ]
        }
      ],
      "Kaveri — Unit 7": [
        {
          "name": "Unit 7: Language and Expression",
          "topics": [
            "Carrier of Words",
            "Words"
          ]
        }
      ],
      "Kaveri — Unit 8": [
        {
          "name": "Unit 8: Aspirations",
          "topics": [
            "Follow That Dream",
            "Believe in Yourself"
          ]
        }
      ]
    },
    "Mathematics": {
      "Ganita Manjari — Part I": [
        {
          "name": "Chapter 1: Orienting Yourself: The Use of Coordinates",
          "topics": []
        },
        {
          "name": "Chapter 2: Introduction to Linear Polynomials",
          "topics": []
        },
        {
          "name": "Chapter 3: The World of Numbers",
          "topics": []
        },
        {
          "name": "Chapter 4: Exploring Algebraic Identities",
          "topics": []
        },
        {
          "name": "Chapter 5: I’m Up and Down, and Round and Round",
          "topics": []
        },
        {
          "name": "Chapter 6: Measuring Space: Perimeter and Area",
          "topics": []
        },
        {
          "name": "Chapter 7: The Mathematics of Maybe: Introduction to Probability",
          "topics": []
        },
        {
          "name": "Chapter 8: Predicting What Comes Next: Exploring Sequences and Progressions",
          "topics": []
        }
      ],
      "Ganita Manjari — Part II": [
        {
          "name": "Chapter 9: Propositions and Their Converses",
          "topics": []
        },
        {
          "name": "Chapter 10: How Quantities Combine: Understanding Data",
          "topics": []
        },
        {
          "name": "Chapter 11: The World of Algorithms",
          "topics": []
        },
        {
          "name": "Chapter 12: Quadrilaterals",
          "topics": []
        },
        {
          "name": "Chapter 13: Two Variables, One Line",
          "topics": []
        },
        {
          "name": "Chapter 14: Math of Space: Surface Area and Volume",
          "topics": []
        }
      ]
    },
    "Science": {
      "Exploration": [
        {
          "name": "Chapter 1: Exploration: Entering the World of Secondary Science",
          "topics": []
        },
        {
          "name": "Chapter 2: Cell: The Building Block of Life",
          "topics": []
        },
        {
          "name": "Chapter 3: Tissues in Action",
          "topics": []
        },
        {
          "name": "Chapter 4: Describing Motion Around Us",
          "topics": []
        },
        {
          "name": "Chapter 5: Exploring Mixtures and Their Separation",
          "topics": []
        },
        {
          "name": "Chapter 6: How Forces Affect Motion",
          "topics": []
        },
        {
          "name": "Chapter 7: Work, Energy, and Simple Machines",
          "topics": []
        },
        {
          "name": "Chapter 8: Journey Inside the Atom",
          "topics": []
        },
        {
          "name": "Chapter 9: Atomic Foundations of Matter",
          "topics": []
        },
        {
          "name": "Chapter 10: Sound Waves: Characteristics and Applications",
          "topics": []
        },
        {
          "name": "Chapter 11: Reproduction: How Life Continues",
          "topics": []
        },
        {
          "name": "Chapter 12: Patterns in Life: Diversity and Classification",
          "topics": []
        },
        {
          "name": "Chapter 13: Earth as a System: Energy, Matter, and Life",
          "topics": []
        }
      ]
    },
    "Social Science": {
      "Understanding Society: India and Beyond — Part I": [
        {
          "name": "Chapter 1: Understanding Social Science",
          "topics": []
        },
        {
          "name": "Chapter 2: Shaping of the Earth’s Surface",
          "topics": []
        },
        {
          "name": "Chapter 3: Atmosphere and Climate",
          "topics": []
        },
        {
          "name": "Chapter 4: Early Humans and Beginning of Civilisation",
          "topics": []
        },
        {
          "name": "Chapter 5: State and Society up to 1000 CE",
          "topics": []
        },
        {
          "name": "Chapter 6: Democracy",
          "topics": []
        },
        {
          "name": "Chapter 7: Elections",
          "topics": []
        },
        {
          "name": "Chapter 8: Building Blocks in Economics: The Problem of Choice",
          "topics": []
        },
        {
          "name": "Chapter 9: The Price Puzzle: What Drives the Market",
          "topics": []
        }
      ],
      "Understanding Society: India and Beyond — Part II": [
        {
          "name": "Chapter 10: Oceans and Life",
          "topics": []
        },
        {
          "name": "Chapter 11: Life on Earth",
          "topics": []
        },
        {
          "name": "Chapter 12: Resistance and Resilience (1000–1700 CE)",
          "topics": []
        },
        {
          "name": "Chapter 13: Governance and Public Policy",
          "topics": []
        },
        {
          "name": "Chapter 14: Managing Your Personal Finances",
          "topics": []
        },
        {
          "name": "Chapter 15: From Ideas to Startups",
          "topics": []
        }
      ]
    }
  },
  "10": {
    "English Literature": {
      "First Flight — Prose": [
        {
          "name": "Chapter 1: A Letter to God",
          "topics": []
        },
        {
          "name": "Chapter 2: Nelson Mandela: Long Walk to Freedom",
          "topics": []
        },
        {
          "name": "Chapter 3: Two Stories about Flying",
          "topics": []
        },
        {
          "name": "Chapter 4: From the Diary of Anne Frank",
          "topics": []
        },
        {
          "name": "Chapter 5: Glimpses of India",
          "topics": []
        },
        {
          "name": "Chapter 6: Mijbil the Otter",
          "topics": []
        },
        {
          "name": "Chapter 7: Madam Rides the Bus",
          "topics": []
        },
        {
          "name": "Chapter 8: The Sermon at Benares",
          "topics": []
        },
        {
          "name": "Chapter 9: The Proposal",
          "topics": []
        }
      ],
      "First Flight — Poems": [
        {
          "name": "Poem: Dust of Snow",
          "topics": []
        },
        {
          "name": "Poem: Fire and Ice",
          "topics": []
        },
        {
          "name": "Poem: A Tiger in the Zoo",
          "topics": []
        },
        {
          "name": "Poem: How to Tell Wild Animals",
          "topics": []
        },
        {
          "name": "Poem: The Ball Poem",
          "topics": []
        },
        {
          "name": "Poem: Amanda!",
          "topics": []
        },
        {
          "name": "Poem: The Trees",
          "topics": []
        },
        {
          "name": "Poem: Fog",
          "topics": []
        },
        {
          "name": "Poem: The Tale of Custard the Dragon",
          "topics": []
        },
        {
          "name": "Poem: For Anne Gregory",
          "topics": []
        }
      ],
      "Footprints Without Feet": [
        {
          "name": "Chapter 1: A Triumph of Surgery",
          "topics": []
        },
        {
          "name": "Chapter 2: The Thief’s Story",
          "topics": []
        },
        {
          "name": "Chapter 3: The Midnight Visitor",
          "topics": []
        },
        {
          "name": "Chapter 4: A Question of Trust",
          "topics": []
        },
        {
          "name": "Chapter 5: Footprints Without Feet",
          "topics": []
        },
        {
          "name": "Chapter 6: The Making of a Scientist",
          "topics": []
        },
        {
          "name": "Chapter 7: The Necklace",
          "topics": []
        },
        {
          "name": "Chapter 8: Bholi",
          "topics": []
        },
        {
          "name": "Chapter 9: The Book That Saved the Earth",
          "topics": []
        }
      ]
    },
    "Mathematics": {
      "Mathematics": [
        {
          "name": "Chapter 1: Real Numbers",
          "topics": []
        },
        {
          "name": "Chapter 2: Polynomials",
          "topics": []
        },
        {
          "name": "Chapter 3: Pair of Linear Equations in Two Variables",
          "topics": []
        },
        {
          "name": "Chapter 4: Quadratic Equations",
          "topics": []
        },
        {
          "name": "Chapter 5: Arithmetic Progressions",
          "topics": []
        },
        {
          "name": "Chapter 6: Triangles",
          "topics": []
        },
        {
          "name": "Chapter 7: Coordinate Geometry",
          "topics": []
        },
        {
          "name": "Chapter 8: Introduction to Trigonometry",
          "topics": []
        },
        {
          "name": "Chapter 9: Some Applications of Trigonometry",
          "topics": []
        },
        {
          "name": "Chapter 10: Circles",
          "topics": []
        },
        {
          "name": "Chapter 11: Areas Related to Circles",
          "topics": []
        },
        {
          "name": "Chapter 12: Surface Areas and Volumes",
          "topics": []
        },
        {
          "name": "Chapter 13: Statistics",
          "topics": []
        },
        {
          "name": "Chapter 14: Probability",
          "topics": []
        }
      ]
    },
    "Science": {
      "Science": [
        {
          "name": "Chapter 1: Chemical Reactions and Equations",
          "topics": []
        },
        {
          "name": "Chapter 2: Acids, Bases and Salts",
          "topics": []
        },
        {
          "name": "Chapter 3: Metals and Non-metals",
          "topics": []
        },
        {
          "name": "Chapter 4: Carbon and Its Compounds",
          "topics": []
        },
        {
          "name": "Chapter 5: Life Processes",
          "topics": []
        },
        {
          "name": "Chapter 6: Control and Coordination",
          "topics": []
        },
        {
          "name": "Chapter 7: How Do Organisms Reproduce?",
          "topics": []
        },
        {
          "name": "Chapter 8: Heredity",
          "topics": []
        },
        {
          "name": "Chapter 9: Light — Reflection and Refraction",
          "topics": []
        },
        {
          "name": "Chapter 10: The Human Eye and the Colourful World",
          "topics": []
        },
        {
          "name": "Chapter 11: Electricity",
          "topics": []
        },
        {
          "name": "Chapter 12: Magnetic Effects of Electric Current",
          "topics": []
        },
        {
          "name": "Chapter 13: Our Environment",
          "topics": []
        }
      ]
    },
    "Social Science": {
      "India and the Contemporary World — II (History)": [
        {
          "name": "Chapter 1: The Rise of Nationalism in Europe",
          "topics": []
        },
        {
          "name": "Chapter 2: Nationalism in India",
          "topics": []
        },
        {
          "name": "Chapter 3: The Making of a Global World",
          "topics": []
        },
        {
          "name": "Chapter 4: The Age of Industrialisation",
          "topics": []
        },
        {
          "name": "Chapter 5: Print Culture and the Modern World",
          "topics": []
        }
      ],
      "Contemporary India — II (Geography)": [
        {
          "name": "Chapter 1: Resources and Development",
          "topics": []
        },
        {
          "name": "Chapter 2: Forest and Wildlife Resources",
          "topics": []
        },
        {
          "name": "Chapter 3: Water Resources",
          "topics": []
        },
        {
          "name": "Chapter 4: Agriculture",
          "topics": []
        },
        {
          "name": "Chapter 5: Minerals and Energy Resources",
          "topics": []
        },
        {
          "name": "Chapter 6: Manufacturing Industries",
          "topics": []
        },
        {
          "name": "Chapter 7: Lifelines of National Economy",
          "topics": []
        }
      ],
      "Democratic Politics — II (Political Science)": [
        {
          "name": "Chapter 1: Power-sharing",
          "topics": []
        },
        {
          "name": "Chapter 2: Federalism",
          "topics": []
        },
        {
          "name": "Chapter 3: Gender, Religion and Caste",
          "topics": []
        },
        {
          "name": "Chapter 4: Political Parties",
          "topics": []
        },
        {
          "name": "Chapter 5: Outcomes of Democracy",
          "topics": []
        }
      ],
      "Understanding Economic Development (Economics)": [
        {
          "name": "Chapter 1: Development",
          "topics": []
        },
        {
          "name": "Chapter 2: Sectors of the Indian Economy",
          "topics": []
        },
        {
          "name": "Chapter 3: Money and Credit",
          "topics": []
        },
        {
          "name": "Chapter 4: Globalisation and the Indian Economy",
          "topics": []
        },
        {
          "name": "Chapter 5: Consumer Rights",
          "topics": []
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
  const searchInput = $('#classSearch');
  const classCards = $$('.class-card');
  const noResults = $('#noResults');

  const lessonForm = $('#lessonPlanForm');
  const planClass = $('#planClass');
  const planDate = $('#planDate');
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
  const topicHint = $('#topicHint');
  const manualTopicWrap = $('#manualTopicWrap');
  const manualTopic = $('#manualTopic');
  const messageOutput = $('#messageOutput');
  const copyMessageButton = $('#copyMessage');
  const shareMessageButton = $('#shareMessage');
  const whatsappMessage = $('#whatsappMessage');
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
      topicHint.textContent = 'Select a chapter to load its topic list.';
      setManualField(manualTopicWrap, manualTopic, false);
      return;
    }
    const chapterIsManual = chapterIndex === '__manual__' || chapterIndex === null;
    const chapters = getSyllabusChapters();
    const selectedChapter = chapterIsManual ? null : chapters[Number(chapterIndex)];
    const topics = Array.isArray(selectedChapter?.topics) ? selectedChapter.topics : [];

    planTopic.innerHTML = '';
    if (topics.length) {
      planTopic.add(new Option('Select topic', ''));
      topics.forEach((topic, index) => planTopic.add(new Option(topic, `topic_${index}`)));
      planTopic.add(new Option('Other — enter topic manually', '__manual__'));
      planTopic.disabled = false;
      topicHint.textContent = 'Select a topic from the selected chapter, or enter a different topic manually.';
      setManualField(manualTopicWrap, manualTopic, false);
    } else {
      planTopic.add(new Option('Topic list not added — enter manually', '__manual__'));
      planTopic.value = '__manual__';
      planTopic.disabled = false;
      topicHint.textContent = 'Your topic list has not been added yet. Enter the topic in the field below.';
      setManualField(manualTopicWrap, manualTopic, true);
    }
  }

  function updateChapterOptions() {
    if (!planChapter) return;
    const hasContext = Boolean(planClass.value && planSubject.value);
    planChapter.innerHTML = '';
    setManualField(manualChapterWrap, manualChapter, false);
    planTopic.innerHTML = '<option value="">Select chapter first</option>';
    planTopic.disabled = true;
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

  function resetLessonForm(classNumber = '') {
    lessonForm.reset();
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
    const classNumber = planClass.value;
    const subject = planSubject.value;
    const part = getSelectedText(planBookPart);
    const chapter = planChapter.value === '__manual__' ? manualChapter.value.trim() : (() => {
      const chapters = getSyllabusChapters();
      const index = Number(String(planChapter.value).replace('chapter_', ''));
      return chapters[index]?.name || getSelectedText(planChapter);
    })();
    const topic = planTopic.value === '__manual__' ? manualTopic.value.trim() : (() => {
      const chapters = getSyllabusChapters();
      const chapterIndex = Number(String(planChapter.value).replace('chapter_', ''));
      const topics = chapters[chapterIndex]?.topics || [];
      const topicIndex = Number(String(planTopic.value).replace('topic_', ''));
      return topics[topicIndex] || getSelectedText(planTopic);
    })();
    const type = lessonType.value === 'other' ? otherLessonType.value.trim() : lessonType.value;
    const classworkStatus = selectedClassworkStatus();
    const classwork = $('#classworkDescription').value.trim();
    const homework = $('#homeworkDescription').value.trim();

    return [
      '📚 EZEE VISION CHAMPUA — CLASS UPDATE',
      `Date: ${planDate.value}`,
      `Class: ${`Class ${classNumber}`}`,
      `Subject: ${subject}`,
      `Book / Unit: ${part}`,
      `Chapter: ${chapter}`,
      `Topic: ${topic}`,
      `Lesson Type: ${type}`,
      '',
      `CLASSWORK (${classworkStatus}):`,
      classwork,
      '',
      'HOMEWORK:',
      homework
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

  // Initial settings and panels.
  applyTheme(activeTheme);
  renderSoundPacks();
  updateSoundControls();
  updateDate();
  $('#currentYear').textContent = new Date().getFullYear();

  $('#soundOpen')?.addEventListener('click', () => openDialog(soundDialog));
  $('#themeOpen')?.addEventListener('click', () => openDialog(themeDialog));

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

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
    if (mobileMenu) mobileMenu.hidden = isOpen;
  });
  mobileMenu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileMenu.hidden = true;
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  }));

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
  planClass?.addEventListener('change', () => { updateBookPartOptions(); updateChapterOptions(); });
  planSubject?.addEventListener('change', () => { updateBookPartOptions(); updateChapterOptions(); });
  planBookPart?.addEventListener('change', updateChapterOptions);
  planChapter?.addEventListener('change', () => {
    const manual = planChapter.value === '__manual__';
    setManualField(manualChapterWrap, manualChapter, manual);
    updateTopicOptions(manual ? '__manual__' : planChapter.value.replace('chapter_', ''));
  });
  planTopic?.addEventListener('change', () => setManualField(manualTopicWrap, manualTopic, planTopic.value === '__manual__'));
  lessonType?.addEventListener('change', updateLessonTypeField);

  lessonForm?.addEventListener('reset', () => {
    window.setTimeout(() => {
      updateDate();
      updateBookPartOptions();
      updateChapterOptions();
      updateLessonTypeField();
    }, 0);
  });

  lessonForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    updateDate();
    if (!lessonForm.reportValidity()) return;
    if (!selectedClassworkStatus()) {
      showToast('Please select the classwork completion status.');
      return;
    }
    const message = makeLessonMessage();
    const record = {
      classNumber: planClass.value,
      dateLabel: planDate.value,
      subject: planSubject.value,
      bookPart: getSelectedText(planBookPart),
      chapter: planChapter.value === '__manual__' ? manualChapter.value.trim() : getSelectedText(planChapter),
      topic: planTopic.value === '__manual__' ? manualTopic.value.trim() : getSelectedText(planTopic),
      lessonType: lessonType.value === 'other' ? otherLessonType.value.trim() : lessonType.value,
      classworkStatus: selectedClassworkStatus(),
      classwork: $('#classworkDescription').value.trim(),
      homework: $('#homeworkDescription').value.trim(),
      message
    };
    window.dispatchEvent(new CustomEvent('ezee:lesson-created', { detail: record }));
    showMessagePreview(message);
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

  $('#timerButton')?.addEventListener('click', () => showToast('Teaching Timer will be added in a later update.'));
  $('#noticeButton')?.addEventListener('click', () => showToast('You are all caught up. Notifications will appear here.'));

  // One chosen sound is used on taps throughout the portal. Preview/select controls have their own sound path.
  document.addEventListener('click', (event) => {
    const control = event.target.closest('button, a');
    if (!control || !soundEnabled) return;
    if (control.matches('[data-preview-pack], [data-select-pack], #soundToggle, #copyMessage, #shareMessage')) return;
    if (control.disabled || control.getAttribute('aria-disabled') === 'true') return;
    playPack(activePack);
  }, true);

  $$('.brand-logo').forEach((image) => image.setAttribute('draggable', 'false'));
})();
