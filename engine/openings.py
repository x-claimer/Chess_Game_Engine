OPENINGS = [
    {
        "id": "ruy-lopez",
        "name": "Ruy Lopez",
        "eco": "C60–C99",
        "moves": ["e2e4", "e7e5", "g1f3", "b8c6", "f1b5"],
        "moves_algebraic": ["e4", "e5", "Nf3", "Nc6", "Bb5"],
        "description": (
            "One of the oldest and most classical openings, dating to 1561. "
            "White immediately pressures the knight that defends the e5-pawn."
        ),
        "main_idea": (
            "Bb5 attacks Nc6, the defender of e5, aiming for long-term positional "
            "pressure rather than an immediate tactical blow."
        ),
        "level": "intermediate",
        "pros": ["Solid structure", "Long-term pressure", "Extensively studied"],
        "cons": ["Deep theory required", "Slow to create threats"],
        "color": "#f59e0b",
    },
    {
        "id": "italian-game",
        "name": "Italian Game",
        "eco": "C50–C59",
        "moves": ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4"],
        "moves_algebraic": ["e4", "e5", "Nf3", "Nc6", "Bc4"],
        "description": (
            "A classical opening targeting the f7 square, one of the weakest early in the game. "
            "White develops rapidly toward the king."
        ),
        "main_idea": "Bc4 targets f7 and controls the center, enabling fast kingside castling.",
        "level": "beginner",
        "pros": ["Easy to learn", "Attacking potential", "Great for beginners"],
        "cons": ["Black has solid responses", "Less initiative than Ruy Lopez"],
        "color": "#22c55e",
    },
    {
        "id": "sicilian-defense",
        "name": "Sicilian Defense",
        "eco": "B20–B99",
        "moves": ["e2e4", "c7c5"],
        "moves_algebraic": ["e4", "c5"],
        "description": (
            "The most popular response to 1.e4 at the highest levels. "
            "Black fights for the center asymmetrically, leading to rich double-edged play."
        ),
        "main_idea": (
            "c5 avoids symmetry and fights for d4, creating imbalances that lead to "
            "complex middlegame positions where both sides have winning chances."
        ),
        "level": "advanced",
        "pros": ["Highly dynamic", "Rich winning chances for Black", "Huge theory"],
        "cons": ["Very complex", "Requires extensive study"],
        "color": "#a855f7",
    },
    {
        "id": "queens-gambit",
        "name": "Queen's Gambit",
        "eco": "D06–D69",
        "moves": ["d2d4", "d7d5", "c2c4"],
        "moves_algebraic": ["d4", "d5", "c4"],
        "description": (
            "White offers a pawn to gain central control. "
            "It's not truly a gambit since Black cannot hold the pawn without concessions."
        ),
        "main_idea": "Pressure on d5 and a strong central presence with long-term pawn structure advantages.",
        "level": "intermediate",
        "pros": ["Solid and principled", "Many strategic plans", "Works at all levels"],
        "cons": ["Can lead to dry positions", "Black has the solid QGD"],
        "color": "#3b82f6",
    },
    {
        "id": "french-defense",
        "name": "French Defense",
        "eco": "C00–C19",
        "moves": ["e2e4", "e7e6", "d2d4", "d7d5"],
        "moves_algebraic": ["e4", "e6", "d4", "d5"],
        "description": (
            "Black builds a solid pawn chain with e6–d5. "
            "The position is often cramped but very solid, with queenside counterplay."
        ),
        "main_idea": (
            "Black accepts some space disadvantage in exchange for a solid structure, "
            "then launches queenside counterplay or attacks the center."
        ),
        "level": "intermediate",
        "pros": ["Very solid", "Clear plans", "Great for positional players"],
        "cons": ["Light-squared bishop can be passive", "White often has more space"],
        "color": "#ef4444",
    },
    {
        "id": "caro-kann",
        "name": "Caro-Kann Defense",
        "eco": "B10–B19",
        "moves": ["e2e4", "c7c6"],
        "moves_algebraic": ["e4", "c6"],
        "description": (
            "A solid response to 1.e4 that prepares ...d5 with c6 support, "
            "avoiding early weaknesses and leading to sound pawn structures."
        ),
        "main_idea": (
            "c6 prepares ...d5 with solid support, leading to sound positions "
            "that are particularly good in the endgame."
        ),
        "level": "intermediate",
        "pros": ["Solid structure", "Less theory than French", "Good endgames"],
        "cons": ["Slightly passive early on", "White can dictate play"],
        "color": "#14b8a6",
    },
]
