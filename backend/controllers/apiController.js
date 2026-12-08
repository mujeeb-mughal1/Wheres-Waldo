import { characters } from "../data/characters.js";
import session from "express-session";
import crypto from "node:crypto";

export const sessions = new Map();

export function validateController(req, res) {
  const { characterId, x, y ,sessionId} = req.body ?? {};
  const RADIUS = 5;
  if(!sessionId){
    return res.status(404).json({ error: "SessionId is required!" })
  }

  const activeSession = sessions.get(sessionId)
  if(!activeSession) return res.status(400).json({ error: "Session is required!" })

  const isValidCoord = (value) =>
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100;

  if (!characterId || !isValidCoord(x) || !isValidCoord(y)) {
    return res.status(400).json({ error: "Please click!" });
  }

  const result = characters.find((character) => character.id === characterId);
  if (!result) {
    return res.status(404).json({ error: "Id not found." });
  }

  const distance = Math.hypot(x - result.x, y - result.y);
  if (distance > RADIUS) {
    return res.status(200).json({
      found: false,
      characterId: result.id,
      message: "Not found.",
    });
  }
  
  if(!activeSession.foundCharacterIds.includes(result.id)){
    activeSession.foundCharacterIds.push(result.id);
  }

  const isGameOver = activeSession.foundCharacterIds.length === characters.length;
  if (isGameOver) {
    if (!activeSession.finishedAt) {
      activeSession.finishedAt = Date.now();
    }

    const elapsedSeconds = Number(
      ((activeSession.finishedAt - activeSession.startedAt) / 1000).toFixed(2)
    );

    return res.status(200).json({
      found: true,
      gameOver: true,
      elapsedSeconds,
      characterId: result.id,
      characterName: result.name ?? null,
    });
  }
  return res.status(200).json({
    found: true,
    characterId: result.id,
    characterName: result.name ?? null,
  });
}

export function startTime(req,res){
  const sessionId = crypto.randomUUID();
  sessions.set(sessionId, {
    startedAt: Date.now(),
    foundCharacterIds: [],
  });
  return res.status(201).json({ sessionId });
}