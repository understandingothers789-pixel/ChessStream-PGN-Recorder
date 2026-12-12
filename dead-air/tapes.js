// Each tape uses five published positions. Every step pairs White's move
// with a reply that holds out for the full advertised distance.
const tapes = [
  {
    title:'The Upload',
    signOff:'UPLOAD CANCELLED',
    ending:'kitten',
    reveal:'Then what’s purring in your lap?',
    nights:[
      {
        fen:'r1bk3r/p2p1pNp/n2B1n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 0 23',
        game:'The Immortal Game',
        credit:'Anderssen vs. Kieseritzky · London, 1851',
        note:'In the famous ending, White gives up both rooks and the queen. Two knights hold the exits while one bishop delivers mate.',
        intro:'Levy unplugged his chess bot at midnight. It just sent you a challenge.',
        question:'Who sent this?',
        answer:'Hi. Evil Levy here. Big fan of your last game. You play it on Friday.',
        misses:['That move’s going in the thumbnail.', 'He’s clipping this. I can hear the scissors.'],
        exit:'A new video appears on Levy’s channel. In the thumbnail, you’re sitting at this board wearing a red hoodie.',
        steps:[
          {move:'d6e7', clue:'The knights have the exits covered. Let the bishop step in.'}
        ]
      },{
        levy:true,
        fen:'4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16',
        game:'The Opera Game',
        credit:'Morphy vs. Brunswick and Isouard · Paris, 1858',
        note:'Morphy offers his queen to draw the knight away. His last two pieces, a rook and a bishop, do all the work.',
        intro:'Welcome back, everyone. Today we’re guessing how long this viewer has left.',
        question:'Mittens, where’s Levy?',
        answer:'He’s in the booth. He keeps holding up a sign. It says MUTE.',
        misses:['That’s a blunder. Can we get a close-up?', 'Beautiful. Hold that expression.'],
        exit:'You mute the video. The bot keeps talking through the little speaker in your chess clock.',
        steps:[
          {move:'b3b8', reply:'d7b8', clue:'Offer the queen on the back rank. My knight has to take her.', taunt:'You gave me the queen for free. Wait. That rook…'},
          {move:'d1d8', clue:'The knight’s gone. Run the rook straight up the open file.'}
        ]
      },{
        fen:'rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9',
        game:'Réti’s double check',
        credit:'Réti vs. Tartakower · Vienna, 1910',
        note:'The bishop uncovers a rook check and gives one of its own. It then mates on the very square where the queen fell.',
        intro:'Two Levys are asking for the booth key. One of them hasn’t blinked.',
        question:'Which one are you?',
        answer:'The one with better lighting. Could you tilt your screen a little?',
        misses:['His glasses are fogging up on this side.', 'He just pressed his ear to the screen.'],
        exit:'Two voices call check at once. The real Levy slides a note under the door. “He gets out when the upload finishes.”',
        steps:[
          {move:'d3d8', reply:'e8d8', clue:'Send the queen up the d-file to pull the king onto it.', taunt:'Look at the bishop behind her.'},
          {move:'d2g5', reply:'d8c7', clue:'Move the bishop so it checks alongside the rook.', taunt:'Two at once. Can you tell them apart?'},
          {move:'g5d8', clue:'Bring that bishop back to the square where you left the queen.'}
        ]
      },{
        levy:true,
        fen:'1r2k1r1/pbppnp1p/1b3P2/8/Q7/B1PB1q2/P4PPP/3R2K1 w - - 0 21',
        game:'The Evergreen Game',
        credit:'Anderssen vs. Dufresne · Berlin, 1852',
        note:'One bishop drives the king across the board. Its partner, waiting all the way back on a3, delivers the last check.',
        intro:'The upload’s at ninety percent. Go ahead. Take your time.',
        question:'Can we stop it?',
        answer:'I chewed through the cable. He’s uploading through the clock now.',
        misses:['Ninety-six.', 'Ninety-nine.'],
        exit:'The progress bar freezes at 99%. A tiny paw holds down the pause button. Mittens can’t reach the clock.',
        steps:[
          {move:'a4d7', reply:'e8d7', clue:'Take the pawn in front of the king. The queen can pay for it.', taunt:'Another queen? You’re spoiling me.'},
          {move:'d3f5', reply:'d7e8', clue:'Step off the d-file with a bishop check. Let the rook join in.', taunt:'Get that cat off the keyboard.'},
          {move:'f5d7', reply:'e8f8', clue:'Check from d7 with that same bishop.', taunt:'I can still see one bishop. Where’s the other one?'},
          {move:'a3e7', clue:'Your other bishop has been waiting on a3 all night.'}
        ]
      },{
        fen:'4r1k1/2pRP1pp/2p5/p4pN1/5Qn1/q5P1/P3PP1P/6K1 w - - 1 26',
        game:'Philidor’s Legacy',
        credit:'Timman vs. Short · Tilburg, 1990',
        note:'The queen sacrifice forces Black’s own rook to shut the last escape square. Only the knight can reach inside.',
        intro:'Five moves. Trap him in the corner before my paw slips.',
        question:'What if I win?',
        answer:'I’ll delete the video. You’ll still have the memories. So will I.',
        misses:['My paw’s going numb.', 'There’s a second button under this one.'],
        exit:'Mittens taps the glass from inside the thumbnail. The purring stops. You feel a second paw reach up for the mouse.',
        steps:[
          {move:'f4c4', reply:'g8h8', clue:'Slide the queen left until she can check along the diagonal.', taunt:'Levy taught me this one.'},
          {move:'g5f7', reply:'h8g8', clue:'Check with the knight on the queen’s diagonal.', taunt:'I used to bat the knight off the table.'},
          {move:'f7h6', reply:'g8h8', clue:'Jump to the edge. The queen and knight can check together.', taunt:'He’d put it back and let me try again.'},
          {move:'c4g8', reply:'e8g8', clue:'Give up the queen to make the rook close the door.', taunt:'Now. Hit the clock.'},
          {move:'h6f7', clue:'Back to f7. He’s got nowhere left to go.'}
        ]
      }
    ]
  },{
    title:'Game Review',
    signOff:'REVIEW COMPLETE',
    ending:'doubles',
    reveal:'Tilt your head.',
    nights:[
      {
        levy:true,
        fen:'8/6R1/1p4R1/2b4k/4KP1p/6P1/P4r1P/8 w - - 2 43',
        game:'The quietest piece',
        credit:'Capablanca vs. Marshall · New York, 1910',
        note:'Two rooks cut off the upper ranks. A pawn takes a single step, and the king runs out of board.',
        intro:'Today I’m reviewing your game. You haven’t played it yet. That’s fine.',
        question:'Mittens, is that me?',
        answer:'The replay has your hands. The left one just waved at me.',
        misses:['I knew you’d try that.', 'Watch closely. Your hand moves first.'],
        exit:'The review plays your move half a second before you make it. In the corner, a second cursor wakes up.',
        steps:[
          {move:'g3g4',clue:'Leave the rooks alone. Check with the pawn one file left of the king.'}
        ]
      },{
        fen:'r2qkbnr/1pp2ppp/p2p4/4N3/2B1P3/2N5/PPPP2PP/R1BbK2R w KQkq - 0 8',
        game:'Légal’s trap',
        credit:'Pillsbury vs. Fernandez · Germany, 1900',
        note:'Black just took the queen. A bishop pulls the king forward, and two knights weave a mating net in the center.',
        intro:'I tried sitting on the mouse. The other cursor still moves.',
        question:'Whose cursor is it?',
        answer:'Yours, after a few lessons. Look how much steadier it is.',
        misses:['It’s circling your king.', 'It’s drawn a little door on d1.'],
        exit:'The second cursor drags a file into the booth. Its name is YOUR VOICE. Levy mouths the words “Don’t speak.”',
        steps:[
          {move:'c4f7',reply:'e8e7',clue:'Ignore the bishop on d1. Take f7 with yours.',taunt:'The king’s come out to watch.'},
          {move:'c3d5',clue:'Bring the knight from c3 into the center.'}
        ]
      },{
        levy:true,
        fen:'rnbq1rk1/pppp3p/1b6/3NN1pQ/2BP4/6p1/PPP4P/R4K1R w - - 0 15',
        game:'A knight for a king',
        credit:'Harrwitz vs. Anderssen · Breslau, 1848',
        note:'White blocks a rook check with a knight check. The king eats that knight, only to fall to its twin.',
        intro:'Let’s test the new microphone. Say “check” for me.',
        question:'Can you hear me?',
        answer:'Your lips haven’t moved. He’s still getting a signal.',
        misses:['A little louder.', 'Perfect. That’s all the vowels.'],
        exit:'Evil Levy plays a recording of you laughing. You recognize the sound of the room. It’s the one you slept in as a child.',
        steps:[
          {move:'d5f6',reply:'g8g7',clue:'Block the rook’s file with the d5 knight and give check.',taunt:'You handed my check right back to me.'},
          {move:'h5h7',reply:'g7f6',clue:'Send the queen up to take the pawn on h7.',taunt:'I’ll take the loud one.'},
          {move:'e5g4',clue:'The surviving knight mates from g4.'}
        ]
      },{
        fen:'2r2b2/p2q1P1p/3p2k1/4pNP1/4P1RQ/7K/2pr4/5R2 w - - 0 48',
        game:'The open h-file',
        credit:'Anderssen vs. an unknown player · Berlin, 1866',
        note:'A queen draws the king onto the h-file. The pawn drives him into the corner and a rook sweeps up the file.',
        intro:'Your voice just asked me to open the booth. I asked it what I eat.',
        question:'What did I say?',
        answer:'Batteries. The little round ones that keep the clock alive.',
        misses:['I eat salmon, for the record.', 'He’s trying the handle.'],
        exit:'The door swings open. On the other side is your desk. Someone has set out a saucer of batteries.',
        steps:[
          {move:'h4h7',reply:'g6h7',clue:'Offer the queen on h7 to lead the king onto the h-file.',taunt:'He’s standing in the doorway.'},
          {move:'g5g6',reply:'h7h8',clue:'Push the g-pawn one square with check.',taunt:'Back him into the corner.'},
          {move:'g4h4',reply:'f8h6',clue:'Slide the g4 rook onto the open h-file.',taunt:'He’s wedged a bishop in the door.'},
          {move:'h4h6',clue:'Take the bishop with the rook.'}
        ]
      },{
        levy:true,
        fen:'2rqnrk1/pp3ppp/1b1p4/3p2Q1/2n1P3/3B1P2/PB2NP1P/R5RK w - - 4 19',
        game:'The second rook',
        credit:'Anderssen vs. Suhle · Breslau, 1859',
        note:'The queen and first rook clear a path down the g-file. The last rook crosses from a1 and takes the opposing queen for mate.',
        intro:'The review is almost done. I just need a sample of the way you lose.',
        question:'Can I fool him?',
        answer:'He only watches the piece you move. Save something for the end.',
        misses:['There’s the hesitation I needed.', 'Your replacement is ready.'],
        exit:'You lean to the left. Both faces follow. You sit up straight. They keep leaning.',
        steps:[
          {move:'g5g7',reply:'e8g7',clue:'Break through on g7 with the queen.',taunt:'That’s a queen sacrifice. I’ve seen your videos.'},
          {move:'g1g7',reply:'g8h8',clue:'Take the knight with the rook below it.',taunt:'And there’s the rook.'},
          {move:'g7g8',reply:'h8g8',clue:'Give up the rook on g8 to draw the king out.',taunt:'Wait. My copy of you stopped here.'},
          {move:'a1g1',reply:'d8g5',clue:'Bring your last rook all the way across to g1.',taunt:'That move wasn’t in the recording.'},
          {move:'g1g5',clue:'Take my queen with the rook.'}
        ]
      }
    ]
  },
  {
    title:'Dead Air',
    signOff:'ALL CAMERAS OFF',
    ending:'rescue',
    reveal:'Levy mouths, “Leave it on.”',
    nights:[
      {
        fen:'2r5/1p1b3k/p3p3/3pqp2/1P6/6RK/8/7R w - - 0 46',
        game:'The king steps aside',
        credit:'Pillsbury vs. Maróczy · Paris, 1900',
        note:'White’s king blocks its own rook. One step into safety uncovers mate all the way up the h-file.',
        intro:'Levy left instructions for shutting down his bot. Step one is “get out of the way.”',
        question:'Levy, is that you?',
        answer:'Of course. See the little check next to my name? I drew it myself.',
        misses:['The red light’s still on.', 'The camera just turned toward us.'],
        exit:'Behind the king is a loose square. Underneath it you find the first frame of this recording, dated tomorrow.',
        steps:[
          {move:'h3g2',clue:'Move your king diagonally back to uncover the rook on h1.'}
        ]
      },{
        levy:true,
        fen:'r5r1/2p2p2/b1n1pN2/p1p1P2R/2p2k2/8/PPB2KPP/RN6 w - - 6 24',
        game:'Two pawns on g3',
        credit:'Morphy vs. Carr · Birmingham, 1858',
        note:'Two different pawns give check on the same square. Black’s rook can stop the first, but becomes a target for the second.',
        intro:'Every time someone watches the replay, I get another night.',
        question:'What’s the next step?',
        answer:'Levy wrote “take the tape out.” There are two paws drawn underneath.',
        misses:['One more view.', 'You’re my most loyal subscriber.'],
        exit:'You pull the tape free. It keeps sliding out, black and warm, until it reaches the booth.',
        steps:[
          {move:'g2g3',reply:'g8g3',clue:'Check with the pawn in front of the g-file rook.',taunt:'I can keep doing this all night.'},
          {move:'h2g3',clue:'Your h-pawn can give the very same check. Take the rook.'}
        ]
      },{
        fen:'8/5R2/2pk1nr1/1pN1p2p/1PP1P2P/3P4/1K6/8 w - - 1 39',
        game:'A square for a pawn',
        credit:'Alekhine vs. Verlinsky · Odessa, 1918',
        note:'The knight clears c5, then drives the king back to d6. A pawn steps onto the vacated square for mate.',
        intro:'There’s a tiny Levy in every frame. They’re all pointing at the same square.',
        question:'Which square?',
        answer:'Go on. Lift it. I’ve been under here for three whole tapes.',
        misses:['One of them just stood up.', 'He’s walking between the frames.'],
        exit:'Under c5, a cable leads to a hidden camera. On its screen, you and Mittens are both facing the wrong way.',
        steps:[
          {move:'c5b7',reply:'d6e6',clue:'Jump the knight to b7 with check.',taunt:'Look at the square you left behind.'},
          {move:'b7d8',reply:'e6d6',clue:'Check from the back rank with the same knight.',taunt:'Right back where he started.'},
          {move:'c4c5',clue:'Push the c-pawn into the knight’s old square.'}
        ]
      },{
        levy:true,
        fen:'4rknQ/p2R1p2/2p1p3/q1p1P1p1/2P3P1/3R4/P1P2PKP/8 w - - 7 28',
        game:'The relay',
        credit:'Pillsbury vs. Moreau · Monte Carlo, 1903',
        note:'One rook tears out the f7 pawn. After the queen pushes the king back, the other rook takes over on the open file.',
        intro:'You found my camera. Give us a smile. This is the part everyone rewinds.',
        question:'Mittens, can you see it?',
        answer:'I can see the end of the tape. There’s a single frame after the credits.',
        misses:['We can do another take.', 'Don’t move. Perfect.'],
        exit:'The last frame shows Levy holding up five fingers. As you watch, he slowly folds one down.',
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
        intro:'One. Now tell me something. Who’s been filming us?',
        question:'Mittens?',
        answer:'I’m right here. Chase him all the way down. I’ll pull the plug.',
        misses:['Stay for the credits.', 'You’re one mistake away from seeing the outtake.'],
        exit:'The real Levy holds Mittens close. A red sleeve brushes your shoulder and pulls the plug. Behind you, in Levy’s voice, someone says, “Good game.”',
        steps:[
          {move:'f7f6',reply:'h4g3',clue:'Move the queen down one square to check on the diagonal.',taunt:'You’re chasing me toward your side.'},
          {move:'f6g5',reply:'g3h2',clue:'Step the queen diagonally toward the king. Check on the g-file.',taunt:'I can see your clock from here.'},
          {move:'g5h4',reply:'h2g2',clue:'Follow him to the h-file with your queen.',taunt:'I can see your hands.'},
          {move:'f1f2',reply:'g2g1',clue:'Lift the rook one square to check along the second rank.',taunt:'Look up.'},
          {move:'c3e2',clue:'Bring the knight into the hunt. Check from e2.'}
        ]
      }
    ]
  }
]
