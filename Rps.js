#!/usr/bin/env node
"use strict";

/**
 * rock-paper-scissors: камень, ножницы, бумага против компьютера, с подсчётом очков.
 *
 * Запуск:  node rps.js
 *          node rps.js --best-of 5
 */

const readline = require("readline");

const MOVES = ["камень", "ножницы", "бумага"];
const ALIASES = {
  к: "камень", камень: "камень", r: "камень", rock: "камень",
  н: "ножницы", ножницы: "ножницы", s: "ножницы", scissors: "ножницы",
  б: "бумага", бумага: "бумага", p: "бумага", paper: "бумага",
};
// что побеждает: ключ побеждает значение
const BEATS = { камень: "ножницы", ножницы: "бумага", бумага: "камень" };
const EMOJI = { камень: "🪨", ножницы: "✂️", бумага: "📄" };

function parseMove(text) {
  return ALIASES[text.trim().toLowerCase()] || null;
}

/** Возвращает 'win', 'lose' или 'draw' для игрока. */
function judge(player, computer) {
  if (player === computer) return "draw";
  return BEATS[player] === computer ? "win" : "lose";
}

function randomMove(rng = Math.random) {
  return MOVES[Math.floor(rng() * MOVES.length)];
}

/** Состояние матча: сколько побед нужно, очки и история. */
function newMatch(bestOf) {
  return { toWin: Math.floor(bestOf / 2) + 1, player: 0, computer: 0, rounds: 0, draws: 0 };
}

function playRound(match, playerMove, computerMove) {
  const result = judge(playerMove, computerMove);
  match.rounds += 1;
  if (result === "win") match.player += 1;
  else if (result === "lose") match.computer += 1;
  else match.draws += 1;
  return result;
}

function matchOver(match) {
  return match.player >= match.toWin || match.computer >= match.toWin;
}

const RESULT_TEXT = {
  win: "Ты выиграл раунд 🎉",
  lose: "Компьютер выиграл раунд",
  draw: "Ничья",
};

function parseArgs(argv) {
  const i = argv.indexOf("--best-of");
  if (i === -1) return { bestOf: 3 };
  const n = Number(argv[i + 1]);
  if (!Number.isInteger(n) || n < 1 || n % 2 === 0) {
    console.error("--best-of должно быть нечётным числом, например 3 или 5.");
    process.exit(1);
  }
  return { bestOf: n };
}

function main() {
  const { bestOf } = parseArgs(process.argv.slice(2));
  const match = newMatch(bestOf);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log(`Камень, ножницы, бумага. Игра до ${match.toWin} побед.`);
  console.log("Напиши: камень (к), ножницы (н), бумага (б). Выход: q\n");

  const ask = () => {
    const score = `Счёт ${match.player}:${match.computer}`;
    rl.question(`${score} > `, (answer) => {
      const text = answer.trim().toLowerCase();
      if (text === "q" || text === "выход") return finish(rl, match);
      const playerMove = parseMove(text);
      if (!playerMove) {
        console.log("Не понял. Напиши камень, ножницы или бумага.");
        return ask();
      }
      const computerMove = randomMove();
      const result = playRound(match, playerMove, computerMove);
      console.log(`  ты: ${EMOJI[playerMove]} ${playerMove}   компьютер: ${EMOJI[computerMove]} ${computerMove}`);
      console.log(`  ${RESULT_TEXT[result]}\n`);
      if (matchOver(match)) return finish(rl, match);
      ask();
    });
  };
  ask();
  rl.on("close", () => process.exit(0));
}

function finish(rl, match) {
  console.log("\n" + summary(match));
  rl.close();
}

function summary(match) {
  const verdict =
    match.player > match.computer ? "Ты победил в матче! 🏆" :
    match.computer > match.player ? "Компьютер победил в матче." :
    "Матч закончился ничьёй.";
  return [
    `Раундов: ${match.rounds}, ничьих: ${match.draws}`,
    `Итог: ты ${match.player}, компьютер ${match.computer}`,
    verdict,
  ].join("\n");
}

if (require.main === module) main();

module.exports = { parseMove, judge, randomMove, newMatch, playRound, matchOver, summary };
