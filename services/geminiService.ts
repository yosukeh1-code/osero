
import { GoogleGenAI, Type } from "@google/genai";
import { Player, Move } from "../types";
import { BOARD_SIZE, getValidMoves } from "../gameLogic";

const API_KEY = process.env.API_KEY || '';

export const getGeminiMove = async (board: Player[][], aiPlayer: Player): Promise<Move | null> => {
  if (!API_KEY) {
    console.error("No API Key found");
    return null;
  }

  const validMoves = getValidMoves(board, aiPlayer);
  if (validMoves.length === 0) return null;

  const boardString = board.map(row => 
    row.map(cell => cell === 'BLACK' ? 'B' : cell === 'WHITE' ? 'W' : '.').join(' ')
  ).join('\n');

  const prompt = `
    You are an expert Othello (Reversi) player.
    Current Board:
    ${boardString}

    Your color: ${aiPlayer === 'BLACK' ? 'Black (B)' : 'White (W)'}
    Valid moves: ${JSON.stringify(validMoves)}

    Analyze the board. Prioritize corners (0,0), (0,7), (7,0), (7,7) and edges.
    Select the single best move from the valid moves provided.
  `;

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            row: { type: Type.NUMBER },
            col: { type: Type.NUMBER },
            explanation: { type: Type.STRING }
          },
          required: ["row", "col"]
        }
      }
    });

    const result = JSON.parse(response.text);
    
    // Safety check: ensure the move is actually valid
    const isActuallyValid = validMoves.some(m => m.row === result.row && m.col === result.col);
    if (!isActuallyValid) {
      console.warn("Gemini suggested an invalid move, falling back to random valid move.");
      return validMoves[Math.floor(Math.random() * validMoves.length)];
    }

    return { row: result.row, col: result.col };
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback strategy: pick a random valid move
    return validMoves[Math.floor(Math.random() * validMoves.length)];
  }
};
