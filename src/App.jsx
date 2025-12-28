import { useState } from "react";
function Square({ value, highlighted, onSquareClick }) {
  return (
    <button
      className={`square${highlighted ? " highlighted" : ""}`}
      onClick={onSquareClick}>
      {value}
    </button>
  );
}
function Board({ xIsNext, squares, lastPlayed, onPlay }) {
  const winnerInfo = calculateWinner(squares);
  const winningLine = winnerInfo?.line || [];
  const winner = winnerInfo?.winner;
  function handleClick(i, position) {
    if (squares[i] || winner) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? "X" : "O";
    onPlay(nextSquares, position);
  }
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else if (lastPlayed) {
    status = "Game Draw!";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }
  return (
    <>
      <div className="status">{status}</div>
      {[0, 1, 2].map((row) => (
        <div key={row} className="board-row">
          {[0, 1, 2].map((col) => {
            const index = row * 3 + col;
            const position = [row + 1, col + 1];
            return (
              <Square
                key={index}
                value={squares[index]}
                onSquareClick={() => handleClick(index, position)}
                highlighted={winningLine.includes(index)}
              />
            );
          })}
        </div>
      ))}
    </>
  );
}
export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const currentSquares = history[currentMove];
  const [reversed, setReversed] = useState(false);
  const xIsNext = currentMove % 2 === 0;
  const [pos, setPos] = useState([null, null]);
  function handlePlay(nextSquares, position) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
    const nextPos = [...pos.slice(0, currentMove + 1), position];
    setPos(nextPos);
  }
  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }
  const moves = history.map((squares, move) => {
    let description;
    if (move === 0) {
      description = "Go to game start";
    } else if (move === currentMove) {
      description = `You are at move #${move} (${pos[move][0]}, ${pos[move][1]})`;
    } else if (move > 0) {
      description = `Go to move #${move} (${pos[move][0]}, ${pos[move][1]})`;
    }
    return (
      <li key={move}>
        {move === currentMove ? (
          <span>{description}</span>
        ) : (
          <button onClick={() => jumpTo(move)}>{description}</button>
        )}
      </li>
    );
  });
  function toggleSort() {
    setReversed(!reversed);
  }
  function handleReset() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
    setPos([null, null]);
  }
  return (
    <div className="game">
      <div className="game-board">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
          lastPlayed={currentMove === history[0].length}
        />
        <button className="reset" onClick={handleReset}>
          Reset
        </button>
      </div>
      <div className="game-info">
        <div className="sorting">
          Sorting:
          <button onClick={toggleSort} className="sort-button">
            {reversed ? "Descending 🠉" : "Ascending 🠋"}
          </button>
        </div>

        <ol reversed={reversed}>{reversed ? moves.reverse() : moves}</ol>
      </div>
    </div>
  );
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] };
    }
  }
  return null;
}
