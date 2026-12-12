// Each tape uses five published positions. Every step pairs White's move
// with a reply that holds out for the full advertised distance.
const tapes = [
  {
    title:'The Upload',
    signOff:'UPLOAD CANCELLED',
    ending:'doubles',
    reveal:'A little closer. We have room.',
    nights:[
      {
        fen:'r1bk3r/p2p1pNp/n2B1n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 0 23',
        game:'The Immortal Game',
        credit:'Anderssen vs. Kieseritzky · London, 1851',
        note:'In the famous ending, White gives up both rooks and the queen. Two knights hold the exits while one bishop delivers mate.',
        intro:'Levy unplugged the bot. It’s still uploading a photo of you.',
        question:'My camera’s covered.',
        answer:'I know. Your screen makes a lovely mirror.',
        misses:['Look at the photo. See my paw in the glass?', 'Where did my paw go?'],
        exit:'Under your photo, a counter blinks. “Five mates to cancel. One down.”',
        steps:[
          {move:'d6e7', clue:'The knights have the exits covered. Let the bishop step in.'}
        ]
      },{
        levy:true,
        fen:'4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
        game:'The Opera Game',
        credit:'Morphy vs. Brunswick and Isouard · Paris, 1858',
        note:'Morphy offers his queen to draw the knight away. His last two pieces, a rook and a bishop, do all the work.',
        intro:'Keep looking at the board. I still need your eyes.',
        question:'Why can’t I just quit?',
        answer:'Levy tried. His screen went black. The upload kept going.',
        misses:['There. You blinked.', 'I’ve got the eyes now.'],
        exit:'Two taps on the booth glass. Levy holds up a sign. “That’s our code.” The Levy on camera keeps talking.',
        steps:[
          {move:'b3b8', reply:'d7b8', clue:'Offer the queen on the back rank. My knight has to take her.', taunt:'Good. Now tilt your head.'},
          {move:'d1d8', clue:'The knight’s gone. Run the rook straight up the open file.'}
        ]
      },{
        fen:'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9',
        game:'Réti’s double check',
        credit:'Réti vs. Tartakower · Vienna, 1910',
        note:'The bishop uncovers a rook check and gives one of its own. It then mates on the very square where the queen fell.',
        intro:'Levy’s in the booth with me. In the hall, there’s another pair.',
        question:'How can I tell you apart?',
        answer:'Tilt your head. See which of us tilts first.',
        misses:['The other cat just smiled.', 'I saw myself inside its mouth.'],
        exit:'The cat in the hall tilts its head before you do. The upload hits 90%.',
        steps:[
          {move:'d3d8', reply:'e8d8', clue:'Send the queen up the d-file to pull the king onto it.', taunt:'His cat moves when I move.'},
          {move:'d2g5', reply:'d8c7', clue:'Move the bishop so it checks alongside the rook.', taunt:'I stopped. She kept going.'},
          {move:'g5d8', clue:'Bring that bishop back to the square where you left the queen.'}
        ]
      },{
        levy:true,
        fen:'1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - - 0 21',
        game:'The Evergreen Game',
        credit:'Anderssen vs. Dufresne · Berlin, 1852',
        note:'One bishop drives the king across the board. Its partner, waiting all the way back on a3, delivers the last check.',
        intro:'Ninety percent. Show me your teeth.',
        question:'Why’s it still uploading?',
        answer:'It takes five mates. I can pause it for the last one.',
        misses:['Ninety-six percent.', 'Ninety-eight.'],
        exit:'Four mates. Mittens pins the pause key under one paw. The upload freezes at 99%.',
        steps:[
          {move:'a4d7', reply:'e8d7', clue:'Take the pawn in front of the king. The queen can pay for it.', taunt:'That smile will do.'},
          {move:'d3f5', reply:'d7e8', clue:'Step off the d-file with a bishop check. Let the rook join in.', taunt:'A little closer, kitten.'},
          {move:'f5d7', reply:'e8f8', clue:'Check from d7 with that same bishop.', taunt:'Save a seat for our guest.'},
          {move:'a3e7', clue:'Your other bishop has been waiting on a3 all night.'}
        ]
      },{
        fen:'4r1k1/2pRP1pp/2p5/p4pN1/5Qn1/q5P1/P3PP1P/6K1 w - - 1 26',
        game:'Philidor’s Legacy',
        credit:'Timman vs. Short · Tilburg, 1990',
        note:'The queen sacrifice forces Black’s own rook to shut the last escape square. Only the knight can reach inside.',
        intro:'Last board. My paw’s on Pause. That cat on the board isn’t me.',
        question:'What if I win?',
        answer:'You cancel the upload. I still get to keep the original.',
        misses:['Something’s pulling my paw.', 'It’s on this side of the glass.'],
        exit:'The upload vanishes. A file called LOCAL COPY opens. You feel whiskers on one cheek and the rim of a pair of glasses on the other.',
        steps:[
          {move:'f4c4', reply:'g8h8', clue:'Slide the queen left until she can check along the diagonal.', taunt:'I can hear him counting.'},
          {move:'g5f7', reply:'h8g8', clue:'Check with the knight on the queen’s diagonal.', taunt:'He says there are three of us in the picture.'},
          {move:'f7h6', reply:'g8h8', clue:'Jump to the edge. The queen and knight can check together.', taunt:'I only see two faces.'},
          {move:'c4g8', reply:'e8g8', clue:'Give up the queen to make the rook close the door.', taunt:'One more check. I’m slipping.'},
          {move:'h6f7', clue:'Back to f7. He’s got nowhere left to go.'}
        ]
      }
    ]
  },{
    title:'Game Review',
    signOff:'REVIEW COMPLETE',
    ending:'kitten',
    reveal:'If that’s Mittens, what’s in your lap?',
    nights:[
      {
        levy:true,
        fen:'8/6R1/1p4R1/2b4k/4KP1p/6P1/P4r1P/8 w - - 2 43',
        game:'The quietest piece',
        credit:'Capablanca vs. Marshall · New York, 1910',
        note:'Two rooks cut off the upper ranks. A pawn takes a single step, and the king runs out of board.',
        intro:'Here’s my copy. Watch your left hand in the replay.',
        question:'Is that really me?',
        answer:'Hold still. See? The hand on the tape just waved.',
        misses:['I knew you’d try that.', 'Watch closely. The hand on the tape moves first.'],
        exit:'The review skips to the next board. Your hand is already moving a bishop.',
        steps:[
          {move:'g3g4',clue:'Leave the rooks alone. Check with the pawn one file left of the king.'}
        ]
      },{
        fen:'r2qkbnr/1pp2ppp/p2p4/4N3/2B1P3/2N5/PPPP2PP/R1BbK2R w KQkq - 0 8',
        game:'Légal’s trap',
        credit:'Pillsbury vs. Fernandez · Germany, 1900',
        note:'Black just took the queen. A bishop pulls the king forward, and two knights weave a mating net in the center.',
        intro:'Take your hand off the mouse. There’s a second cursor.',
        question:'Who’s moving it?',
        answer:'Your copy. It’s a few moves ahead.',
        misses:['It’s circling your king.', 'It’s tracing the outline of my paw.'],
        exit:'The cursor opens a file called YOUR VOICE. Behind the glass, Levy puts a finger to his lips.',
        steps:[
          {move:'c4f7',reply:'e8e7',clue:'Ignore the bishop on d1. Take f7 with yours.',taunt:'That cursor just circled my paw.'},
          {move:'c3d5',clue:'Bring the knight from c3 into the center.'}
        ]
      },{
        levy:true,
        fen:'rnbq1rk1/pppp3p/1b6/3NN1pQ/2BP4/6p1/PPP4P/R4K1R w - - 0 15',
        game:'A knight for a king',
        credit:'Harrwitz vs. Anderssen · Breslau, 1848',
        note:'White blocks a rook check with a knight check. The king eats that knight, only to fall to its twin.',
        intro:'Say “check” for me. I need one more word.',
        question:'What if I stay quiet?',
        answer:'Good. He’s splicing your old recordings into a sentence.',
        misses:['A little louder.', 'There’s your whisper.'],
        exit:'In your voice, the speaker says, “Mittens, open the door.” There’s a creak you know from under your childhood bed.',
        steps:[
          {move:'d5f6',reply:'g8g7',clue:'Block the rook’s file with the d5 knight and give check.',taunt:'Listen. I found your first recording.'},
          {move:'h5h7',reply:'g7f6',clue:'Send the queen up to take the pawn on h7.',taunt:'Recognize that laugh?'},
          {move:'e5g4',clue:'The surviving knight mates from g4.'}
        ]
      },{
        fen:'2r2b2/p2q1P1p/3p2k1/4pNP1/4P1RQ/7K/2pr4/5R2 w - - 0 48',
        game:'The open h-file',
        credit:'Anderssen vs. an unknown player · Berlin, 1866',
        note:'A queen draws the king onto the h-file. The pawn drives him into the corner and a rook sweeps up the file.',
        intro:'I kept the booth locked. Then I heard our two taps.',
        question:'How did you know the code?',
        answer:'I rewound the tape. Would you like to hear it again?',
        misses:['I can see a paw under the door.', 'It’s purring now.'],
        exit:'The latch clicks. A kitten steps out of the replay and curls up in your lap. Mittens is still behind the glass.',
        steps:[
          {move:'h4h7',reply:'g6h7',clue:'Offer the queen on h7 to lead the king onto the h-file.',taunt:'Two more taps. From inside this time.'},
          {move:'g5g6',reply:'h7h8',clue:'Push the g-pawn one square with check.',taunt:'Levy, hold the latch!'},
          {move:'g4h4',reply:'f8h6',clue:'Slide the g4 rook onto the open h-file.',taunt:'Something’s coming through.'},
          {move:'h4h6',clue:'Take the bishop with the rook.'}
        ]
      },{
        levy:true,
        fen:'2rqnrk1/pp3ppp/1b1p4/3p2Q1/2n1P3/3B1P2/PB2NP1P/R5RK w - - 4 19',
        game:'The second rook',
        credit:'Anderssen vs. Suhle · Breslau, 1859',
        note:'The queen and first rook clear a path down the g-file. The last rook crosses from a1 and takes the opposing queen for mate.',
        purr:true,
        intro:'I muted the booth. You can still hear her purring, can’t you?',
        question:'Mittens, where are you?',
        answer:'The booth is inside her mouth. Wait till she smiles.',
        misses:['Go on. Scratch behind her ears.', 'Careful. She’s a light sleeper.'],
        exit:'The replay ends. The purring doesn’t. Two taps from the screen. Two more against your knee.',
        steps:[
          {move:'g5g7',reply:'e8g7',clue:'Break through on g7 with the queen.',taunt:'She likes you.'},
          {move:'g1g7',reply:'g8h8',clue:'Take the knight with the rook below it.',taunt:'She used to sleep at the foot of your bed.'},
          {move:'g7g8',reply:'h8g8',clue:'Give up the rook on g8 to draw the king out.',taunt:'Do you remember the floorboard?'},
          {move:'a1g1',reply:'d8g5',clue:'Bring your last rook all the way across to g1.',taunt:'She’s too heavy for it now.'},
          {move:'g1g5',clue:'Take my queen with the rook.'}
        ]
      }
    ]
  },
  {
    title:'Dead Air',
    signOff:'END OF TAPE',
    ending:'rescue',
    reveal:'Levy mouths, “Pull us out.”',
    nights:[
      {
        fen:'2r5/1p1b3k/p3p3/3pqp2/1P6/6RK/8/7R w - - 0 46',
        game:'The king steps aside',
        credit:'Pillsbury vs. Maróczy · Paris, 1900',
        note:'White’s king blocks its own rook. One step into safety uncovers mate all the way up the h-file.',
        intro:'The booth is inside the tape. Move your king. There’s a loose tile.',
        question:'Is this really Levy?',
        answer:'Ask me anything. I found his diary.',
        misses:['The red light’s still on.', 'The camera just turned toward us.'],
        exit:'A strip of film slips out from under h3. It shows you asleep tonight. It’s still afternoon.',
        steps:[
          {move:'h3g2',clue:'Move your king diagonally back to uncover the rook on h1.'}
        ]
      },{
        levy:true,
        fen:'r5r1/2p2p2/b1n1pN2/p1p1P2R/2p2k2/8/PPB2KPP/RN6 w - - 6 24',
        game:'Two pawns on g3',
        credit:'Morphy vs. Carr · Birmingham, 1858',
        note:'Two different pawns give check on the same square. Black’s rook can stop the first, but becomes a target for the second.',
        intro:'Keep pulling. The last frame is my favorite.',
        question:'How do I get you out?',
        answer:'Follow the film to the live camera. Levy left you a clue.',
        misses:['You sleep with one hand under your cheek.', 'I know which side of the bed creaks.'],
        exit:'In the last frame, the real Levy points at a chessboard. His finger is on c5.',
        steps:[
          {move:'g2g3',reply:'g8g3',clue:'Check with the pawn in front of the g-file rook.',taunt:'Careful. You’ll wake yourself.'},
          {move:'h2g3',clue:'Your h-pawn can give the very same check. Take the rook.'}
        ]
      },{
        fen:'8/5R2/2pk1nr1/1pN1p2p/1PP1P2P/3P4/1K6/8 w - - 1 39',
        game:'A square for a pawn',
        credit:'Alekhine vs. Verlinsky · Odessa, 1918',
        note:'The knight clears c5, then drives the king back to d6. A pawn steps onto the vacated square for mate.',
        intro:'Lift the knight on c5. Levy hid the camera switch there.',
        question:'What will it show?',
        answer:'My view of your bedroom door.',
        misses:['The tapping stopped.', 'It’s coming from your clock now.'],
        exit:'Your pawn presses the switch. The feed cuts to your bedroom. The door is opening. In the corner it says LIVE.',
        steps:[
          {move:'c5b7',reply:'d6e6',clue:'Jump the knight to b7 with check.',taunt:'Look at the square you left behind.'},
          {move:'b7d8',reply:'e6d6',clue:'Check from the back rank with the same knight.',taunt:'Push your c-pawn onto the switch.'},
          {move:'c4c5',clue:'Push the c-pawn into the knight’s old square.'}
        ]
      },{
        levy:true,
        fen:'4rknQ/p2R1p2/2p1p3/q1p1P1p1/2P3P1/3R4/P1P2PKP/8 w - - 7 28',
        game:'The relay',
        credit:'Pillsbury vs. Moreau · Monte Carlo, 1903',
        note:'One rook tears out the f7 pawn. After the queen pushes the king back, the other rook takes over on the open file.',
        intro:'I’m outside your bedroom. Count down with me. Five.',
        question:'Why’s he at my door?',
        answer:'He’s after the plug. If the feed dies, we’re stuck in here.',
        misses:['There’s the gap.', 'Just wide enough for my arm.'],
        exit:'A red sleeve reaches through the door. One finger hooks under the cord.',
        steps:[
          {move:'d7f7',reply:'f8f7',clue:'Use the top rook to take the f7 pawn.',taunt:'Four.'},
          {move:'h8h7',reply:'f7f8',clue:'Drop your queen one square and check along the rank.',taunt:'Three.'},
          {move:'d3f3',reply:'g8f6',clue:'Bring your other rook to f3.',taunt:'Two.'},
          {move:'f3f6',clue:'Remove the knight with the rook.'}
        ]
      },{
        levy:true,
        fen:'1q5r/1b3Q1p/8/r4p2/7k/2N5/PPP3P1/1K3R2 w - - 2 30',
        game:'The king hunt',
        credit:'Tal vs. Stean · Hastings, 1973',
        note:'Tal chases the king down to White’s back rank. A knight that sat still through the entire chase delivers mate.',
        intro:'One. Let’s turn the lights out.',
        question:'Can I still save you?',
        answer:'Mate him. It ejects the tape. We can get out before he cuts power.',
        misses:['You can feel the cuff, can’t you?', 'Sorry. My hands are cold.'],
        exit:'The tape ejects. Levy climbs out holding Mittens. Two taps under your pillow. “Did the other cat get out too?”',
        steps:[
          {move:'f7f6',reply:'h4g3',clue:'Move the queen down one square to check on the diagonal.',taunt:'Closer.'},
          {move:'f6g5',reply:'g3h2',clue:'Step the queen diagonally toward the king. Check on the g-file.',taunt:'I can read your clock from here.'},
          {move:'g5h4',reply:'h2g2',clue:'Follow him to the h-file with your queen.',taunt:'There’s the plug.'},
          {move:'f1f2',reply:'g2g1',clue:'Lift the rook one square to check along the second rank.',taunt:'Excuse my arm.'},
          {move:'c3e2',clue:'Bring the knight into the hunt. Check from e2.'}
        ]
      }
    ]
  }
]
