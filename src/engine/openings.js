export const OPENINGS = [
  {
    id: 'ruy-lopez',
    name: 'Ruy Lopez',
    eco: 'C60-C99',
    moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1b5'],
    movesAlgebraic: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'],
    description:
      'One of the oldest and most classical chess openings, dating back to 1561. White immediately attacks the knight that defends the e5-pawn.',
    mainIdea:
      'White pressures the e5-pawn by attacking its defender (Nc6) with Bb5, aiming for long-term positional superiority.',
    level: 'intermediate',
    color: 'from-amber-500 to-orange-600',
    pros: ['Solid structure', 'Long-term pressure', 'Many well-studied lines'],
    cons: ['Requires deep theoretical knowledge', 'Can be slow to develop'],
  },
  {
    id: 'italian-game',
    name: 'Italian Game',
    eco: 'C50-C59',
    moves: ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4'],
    movesAlgebraic: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'],
    description:
      'A classical opening targeting the f7 square, one of the weakest squares in Black\'s position early in the game.',
    mainIdea:
      'White develops the bishop to c4 to target f7 and control the center, enabling rapid kingside castling.',
    level: 'beginner',
    color: 'from-green-500 to-emerald-600',
    pros: ['Easy to learn', 'Strong attack potential', 'Great for beginners'],
    cons: ['Black has solid responses', 'Less initiative than Ruy Lopez'],
  },
  {
    id: 'sicilian-defense',
    name: 'Sicilian Defense',
    eco: 'B20-B99',
    moves: ['e2e4', 'c7c5'],
    movesAlgebraic: ['e4', 'c5'],
    description:
      'The most popular chess opening at the highest levels. Black fights for the center asymmetrically, leading to rich double-edged play.',
    mainIdea:
      'Black avoids a symmetrical pawn structure and fights for the d4 square, creating imbalances that lead to complex middlegame positions.',
    level: 'advanced',
    color: 'from-purple-500 to-violet-600',
    pros: ['Highly dynamic', 'Creates winning chances for Black', 'Massive theory'],
    cons: ['Very complex', 'Requires extensive study'],
  },
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06-D69',
    moves: ['d2d4', 'd7d5', 'c2c4'],
    movesAlgebraic: ['d4', 'd5', 'c4'],
    description:
      'White offers a pawn to gain central control. It\'s not truly a gambit since Black cannot hold the pawn without positional concessions.',
    mainIdea:
      'White exerts pressure on the d5-pawn and aims for a strong central presence, with long-term pawn structure advantages.',
    level: 'intermediate',
    color: 'from-blue-500 to-cyan-600',
    pros: ['Solid and principled', 'Many strategic plans', 'Suitable for all levels'],
    cons: ['Can lead to dry positions', 'Black has the solid QGD'],
  },
  {
    id: 'french-defense',
    name: 'French Defense',
    eco: 'C00-C19',
    moves: ['e2e4', 'e7e6', 'd2d4', 'd7d5'],
    movesAlgebraic: ['e4', 'e6', 'd4', 'd5'],
    description:
      'Black builds a solid pawn chain with e6-d5. The position is often cramped but very solid, with counterplay on the queenside.',
    mainIdea:
      'Black accepts some space disadvantage in exchange for a solid structure, then launches queenside counterplay or attacks the center.',
    level: 'intermediate',
    color: 'from-red-500 to-rose-600',
    pros: ['Very solid', 'Clear plans', 'Great for positional players'],
    cons: ['Light-squared bishop can be passive', 'White often has more space'],
  },
  {
    id: 'caro-kann',
    name: 'Caro-Kann Defense',
    eco: 'B10-B19',
    moves: ['e2e4', 'c7c6'],
    movesAlgebraic: ['e4', 'c6'],
    description:
      'A solid response to 1.e4 that aims to fight for the center with ...d5 while keeping the c-pawn to support it.',
    mainIdea:
      'Black prepares ...d5 with c6 support, leading to sound pawn structures and avoiding early weaknesses, often preferred by positional players.',
    level: 'intermediate',
    color: 'from-teal-500 to-cyan-600',
    pros: ['Solid structure', 'Less theory than French', 'Good endgames'],
    cons: ['Slightly passive early on', 'White can dictate play'],
  },
]
