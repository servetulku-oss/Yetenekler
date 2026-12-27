import chess, chess.engine, os
fen="2q3k1/5ppp/8/3N4/8/8/5PPP/6K1 w - - 0 1"
b=chess.Board(fen); print(b, b.status())
for m in b.legal_moves:
    if b.piece_at(m.from_square).piece_type==chess.KNIGHT:
        c=b.copy(); san=b.san(m); c.push(m)
        a=c.attacks(m.to_square); print(san, 'check' if c.is_check() else '', 'attacksQ' if chess.C8 in a else '', 'recapturable' if c.attackers(chess.BLACK,m.to_square) else '')
if os.path.exists('/usr/games/stockfish'):
    e=chess.engine.SimpleEngine.popen_uci('/usr/games/stockfish')
    for i in e.analyse(b,chess.engine.Limit(depth=20),multipv=3): print(i['score'].white(), b.variation_san(i['pv'][:5]))
    e.quit()
n=lambda s:[chess.square_name(x) for x in chess.Board(None).attacks(s)] 
for sq in ('d4','a1','a4','e5'):
    bb=chess.Board(None); bb.set_piece_at(chess.parse_square(sq),chess.Piece(chess.KNIGHT,True)); at=bb.attacks(chess.parse_square(sq)); print(sq,len(at),[chess.square_name(x) for x in at])
light=lambda s:(chess.square_file(s)+chess.square_rank(s))%2==1
print('g1 light?',light(chess.G1),'f3 light?',light(chess.F3),'h1 light?',light(chess.H1))
