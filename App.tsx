
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Player, GameState, Move } from './types';
import { 
  createInitialBoard, 
  getValidMoves, 
  executeMove, 
  countPieces, 
  BOARD_SIZE 
} from './gameLogic';
import { getGeminiMove } from './services/geminiService';

const App: React.FC = () => {
  const [board, setBoard] = useState<Player[][]>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<Player>('BLACK');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [winner, setWinner] = useState<Player | 'DRAW' | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiColor, setAiColor] = useState<Player>('WHITE');

  const validMoves = useMemo(() => getValidMoves(board, currentPlayer), [board, currentPlayer]);
  const scores = useMemo(() => countPieces(board), [board]);

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer('BLACK');
    setIsGameOver(false);
    setWinner(null);
    setIsAiThinking(false);
  };

  const handleMove = useCallback(async (row: number, col: number) => {
    if (isGameOver || isAiThinking || board[row][col] !== null) return;
    
    const isValid = validMoves.some(m => m.row === row && m.col === col);
    if (!isValid) return;

    const nextBoard = executeMove(board, row, col, currentPlayer);
    setBoard(nextBoard);

    // Determine next player
    const nextPlayer = currentPlayer === 'BLACK' ? 'WHITE' : 'BLACK';
    const nextMoves = getValidMoves(nextBoard, nextPlayer);
    const samePlayerMoves = getValidMoves(nextBoard, currentPlayer);

    if (nextMoves.length > 0) {
      setCurrentPlayer(nextPlayer);
    } else if (samePlayerMoves.length > 0) {
      // Current player continues if opponent has no moves
      alert(`${nextPlayer} has no valid moves! ${currentPlayer} plays again.`);
    } else {
      // No more moves for either player
      setIsGameOver(true);
      const finalScores = countPieces(nextBoard);
      if (finalScores.black > finalScores.white) setWinner('BLACK');
      else if (finalScores.white > finalScores.black) setWinner('WHITE');
      else setWinner('DRAW');
    }
  }, [board, currentPlayer, isGameOver, isAiThinking, validMoves]);

  // AI Turn Logic
  useEffect(() => {
    if (aiEnabled && currentPlayer === aiColor && !isGameOver && !isAiThinking) {
      const runAi = async () => {
        setIsAiThinking(true);
        // Add a slight delay for realism
        await new Promise(r => setTimeout(r, 800));
        const move = await getGeminiMove(board, aiColor);
        if (move) {
          handleMove(move.row, move.col);
        }
        setIsAiThinking(false);
      };
      runAi();
    }
  }, [currentPlayer, aiColor, aiEnabled, board, isGameOver, isAiThinking, handleMove]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-slate-900 selection:bg-indigo-500/30">
      {/* Header */}
      <div className="max-w-xl w-full flex flex-col items-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400 mb-2">
          Gemini Othello
        </h1>
        <p className="text-slate-400 text-sm md:text-base font-medium">Master the strategy against Advanced AI</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start justify-center max-w-6xl w-full">
        {/* Sidebar / Stats */}
        <div className="w-full lg:w-64 space-y-4 order-2 lg:order-1">
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 backdrop-blur-sm shadow-xl">
            <h2 className="text-lg font-semibold mb-4 text-slate-300">Score Board</h2>
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-3 rounded-xl transition-all ${currentPlayer === 'BLACK' ? 'bg-indigo-500/20 border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-slate-700/30'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full piece-black ring-2 ring-slate-600"></div>
                  <span className="font-bold">Black</span>
                </div>
                <span className="text-2xl font-mono font-bold text-indigo-300">{scores.black}</span>
              </div>
              <div className={`flex items-center justify-between p-3 rounded-xl transition-all ${currentPlayer === 'WHITE' ? 'bg-indigo-500/20 border border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'bg-slate-700/30'}`}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full piece-white ring-2 ring-slate-300"></div>
                  <span className="font-bold text-slate-100">White</span>
                </div>
                <span className="text-2xl font-mono font-bold text-indigo-300">{scores.white}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 backdrop-blur-sm">
             <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-4">Settings</h2>
             <div className="flex flex-col gap-4">
               <label className="flex items-center justify-between cursor-pointer group">
                 <span className="text-slate-300 group-hover:text-white transition-colors">AI Opponent</span>
                 <input 
                   type="checkbox" 
                   checked={aiEnabled} 
                   onChange={(e) => setAiEnabled(e.target.checked)} 
                   className="w-10 h-5 bg-slate-700 rounded-full appearance-none checked:bg-indigo-500 transition-all relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-5 cursor-pointer"
                 />
               </label>
               <div className="flex items-center justify-between">
                 <span className="text-slate-300">AI Color</span>
                 <select 
                   value={aiColor || ''} 
                   onChange={(e) => setAiColor(e.target.value as Player)}
                   className="bg-slate-700 border-none rounded-lg px-2 py-1 text-sm text-slate-100 outline-none ring-1 ring-slate-600 focus:ring-indigo-500"
                 >
                   <option value="WHITE">White</option>
                   <option value="BLACK">Black</option>
                 </select>
               </div>
               <button 
                onClick={resetGame}
                className="w-full mt-2 py-2.5 px-4 bg-slate-700 hover:bg-slate-600 text-slate-100 rounded-xl font-medium transition-all flex items-center justify-center gap-2 border border-slate-600 active:scale-95"
               >
                 <i className="fa-solid fa-rotate-right"></i>
                 Restart Game
               </button>
             </div>
          </div>
        </div>

        {/* Board Container */}
        <div className="relative order-1 lg:order-2">
          {isGameOver && (
            <div className="absolute inset-0 z-20 flex items-center justify-center backdrop-blur-md rounded-2xl bg-slate-900/60 transition-all animate-in fade-in zoom-in duration-500">
              <div className="bg-slate-800 border-2 border-indigo-500 p-8 rounded-3xl shadow-2xl text-center max-w-xs w-full">
                <i className="fa-solid fa-trophy text-5xl text-yellow-400 mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.3)]"></i>
                <h2 className="text-3xl font-bold mb-2">Game Over!</h2>
                <p className="text-slate-300 mb-6 font-medium text-lg">
                  {winner === 'DRAW' ? "It's a tie!" : `${winner} wins by ${Math.abs(scores.black - scores.white)}!`}
                </p>
                <button 
                  onClick={resetGame}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all transform active:scale-95"
                >
                  Play Again
                </button>
              </div>
            </div>
          )}

          <div className="bg-emerald-800 p-2 md:p-3 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-4 border-slate-700">
            <div className="grid grid-cols-8 gap-1 md:gap-1.5 bg-emerald-900 p-1 md:p-1.5 rounded-lg border-2 border-emerald-950">
              {board.map((row, rIdx) => 
                row.map((cell, cIdx) => {
                  const isValid = !isGameOver && !isAiThinking && validMoves.some(m => m.row === rIdx && m.col === cIdx);
                  return (
                    <div 
                      key={`${rIdx}-${cIdx}`}
                      onClick={() => handleMove(rIdx, cIdx)}
                      className={`relative w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 flex items-center justify-center cursor-pointer rounded-sm bg-emerald-700 hover:bg-emerald-600 transition-all group`}
                    >
                      {/* Grid Line Accents */}
                      <div className="absolute inset-0 border-[0.5px] border-emerald-800/30"></div>
                      
                      {/* Piece */}
                      {cell && (
                        <div className={`w-[85%] h-[85%] rounded-full piece-flip animate-in fade-in duration-500 ${cell === 'BLACK' ? 'piece-black' : 'piece-white'}`}>
                        </div>
                      )}

                      {/* Valid Move Indicator */}
                      {isValid && (
                        <div className="w-3 h-3 rounded-full bg-emerald-950/40 group-hover:bg-emerald-950/60 transition-colors animate-pulse"></div>
                      )}

                      {/* Coordinates (A1, B2 etc) - Optional decor */}
                      {rIdx === 0 && (
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-emerald-900/50 uppercase">
                          {String.fromCharCode(65 + cIdx)}
                        </span>
                      )}
                      {cIdx === 0 && (
                        <span className="absolute -left-6 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-900/50">
                          {rIdx + 1}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* AI Thinking Status */}
          <div className={`mt-6 h-6 flex items-center justify-center gap-2 transition-opacity duration-300 ${isAiThinking ? 'opacity-100' : 'opacity-0'}`}>
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></span>
            </div>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Gemini is thinking...</span>
          </div>
        </div>

        {/* Desktop Side Info */}
        <div className="w-full lg:w-64 hidden xl:block order-3">
          <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 backdrop-blur-sm">
             <h2 className="text-lg font-semibold mb-4 text-slate-300">Quick Tips</h2>
             <ul className="text-sm text-slate-400 space-y-3">
               <li className="flex gap-2">
                 <i className="fa-solid fa-star text-indigo-400 mt-1"></i>
                 <span>Focus on controlling the 4 corners for maximum leverage.</span>
               </li>
               <li className="flex gap-2">
                 <i className="fa-solid fa-star text-indigo-400 mt-1"></i>
                 <span>Avoid placing pieces adjacent to corners early in the game.</span>
               </li>
               <li className="flex gap-2">
                 <i className="fa-solid fa-star text-indigo-400 mt-1"></i>
                 <span>Keep your piece count low in the opening to maintain flexibility.</span>
               </li>
             </ul>
          </div>
        </div>
      </div>

      <footer className="mt-12 text-slate-500 text-xs text-center">
        <p>&copy; 2024 Gemini Othello Masters. Powered by Google Gemini AI.</p>
      </footer>
    </div>
  );
};

export default App;
