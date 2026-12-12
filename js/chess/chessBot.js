// Depth-two minimax opponent. chess.js supplies legal moves and game rules.
import { Chess } from "../../assets/vendor/chess.js";

const SEARCH_DEPTH = 2;
const RANDOM_EASY_RATE = 0.25;
const EASY_TOP_MOVE_COUNT = 4;
const MATE_SCORE = 100000;
const PIECE_VALUES = Object.freeze({ p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 });

export function chooseBotMove(fen, difficulty = "normal") {
  const position = new Chess(fen);
  const botColor = position.turn();
  const moves = orderMoves(position.moves({ verbose: true })
    .filter((move) => !move.promotion || move.promotion === "q"));
  if (moves.length === 0) return null;

  const scoredMoves = moves.map((move) => {
    const nextPosition = copyPosition(position);
    nextPosition.move(toMoveInput(move));
    return {
      move: toMoveInput(move),
      score: minimax(nextPosition, SEARCH_DEPTH - 1, -Infinity, Infinity, 1),
    };
  });

  const sortByBotAdvantage = botColor === "w"
    ? (first, second) => second.score - first.score
    : (first, second) => first.score - second.score;
  scoredMoves.sort(sortByBotAdvantage);

  if (difficulty === "easy") {
    if (Math.random() < RANDOM_EASY_RATE) return randomChoice(moves);
    return randomChoice(scoredMoves.slice(0, EASY_TOP_MOVE_COUNT)).move;
  }

  const bestScore = scoredMoves[0].score;
  const bestMoves = scoredMoves.filter(({ score }) => score === bestScore);
  return randomChoice(bestMoves).move;
}

function minimax(position, depth, alpha, beta, ply) {
  if (depth === 0 || position.isGameOver()) return evaluate(position, ply);

  const moves = orderMoves(position.moves({ verbose: true }));
  const maximizing = position.turn() === "w";
  let bestScore = maximizing ? -Infinity : Infinity;

  for (const move of moves) {
    const nextPosition = copyPosition(position);
    nextPosition.move(toMoveInput(move));
    const score = minimax(nextPosition, depth - 1, alpha, beta, ply + 1);
    if (maximizing) {
      bestScore = Math.max(bestScore, score);
      alpha = Math.max(alpha, bestScore);
    } else {
      bestScore = Math.min(bestScore, score);
      beta = Math.min(beta, bestScore);
    }
    if (beta <= alpha) break;
  }
  return bestScore;
}

function evaluate(position, ply) {
  if (position.isCheckmate()) return position.turn() === "w"
    ? -MATE_SCORE + ply
    : MATE_SCORE - ply;
  if (position.isDraw()) return 0;

  let score = 0;
  position.board().forEach((row, rowIndex) => {
    row.forEach((piece, columnIndex) => {
      if (!piece) return;
      const sign = piece.color === "w" ? 1 : -1;
      const centerDistance = Math.abs(3.5 - rowIndex) + Math.abs(3.5 - columnIndex);
      const centerBonus = Math.max(0, Math.round((7 - centerDistance) * 2));
      score += sign * (PIECE_VALUES[piece.type] + centerBonus);
    });
  });
  return score;
}

function orderMoves(moves) {
  return [...moves].sort((first, second) => {
    const captureOrder = Number(Boolean(second.captured)) - Number(Boolean(first.captured));
    if (captureOrder !== 0) return captureOrder;
    return Number(Boolean(second.promotion)) - Number(Boolean(first.promotion));
  });
}

function copyPosition(position) {
  return new Chess(position.fen());
}

function toMoveInput(move) {
  return {
    from: move.from,
    to: move.to,
    ...(move.promotion ? { promotion: move.promotion } : {}),
  };
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}
