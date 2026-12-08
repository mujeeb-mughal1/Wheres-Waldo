import { useEffect, useState } from "react";
import { getNormalizedCoordinates } from "../utils/coordinates.js";
import {characters} from "../../data/characters.js";


export default function GameBoard() {
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [foundCharacterIds, setFoundCharacterIds] = useState([]);
  const [feedbackMessage,setFeedbackMessage] = useState("");
  const [coordinates,setCoordinates] = useState([]);
  const [sessionId,setSessionId] = useState(null);
  const [elapsedSeconds,setElapsedSeconds] = useState(null);

  const isGameWon = foundCharacterIds.length === characters.length;
  const shiftLeft = position.x > 75;

  async function requestId() {
    try {
      const start =await fetch("http://localhost:3000/api/game/start",{
        method: "POST",
      });
      const parseStart = await start.json();

      if (!start.ok) {
      setFeedbackMessage("Could not start a game session.");
      return null;
      }

      setSessionId(parseStart.sessionId);
      return parseStart.sessionId;
    } catch (error) {
      setFeedbackMessage(error?.message ?? "Network error starting game.");
      return null;
    }
  }
  
useEffect(() => {
  requestId();
}, []);



  function handleClick(e) {
     if (!sessionId){
      setFeedbackMessage("Starting game, please wait...");
      return
    }
    if (isGameWon) return;
    setFeedbackMessage("");
    setIsBoxOpen(true);
    setPosition(getNormalizedCoordinates(e));
  }

  function playAgain() {
    setCoordinates([]);
    setIsBoxOpen(false);
    setPosition({ x: 0, y: 0 });
    setFoundCharacterIds([]);
    setFeedbackMessage("");
      requestId();
      setElapsedSeconds(null)
  }

  async function handleSelectCharacter(characterId){
    if (!sessionId){
      setFeedbackMessage("Starting game, please wait...");
      return
    }
    setIsBoxOpen(false);
    const name = characters.find((c) => c.id === characterId)?.name ?? "Character";
    try{
      const response = await fetch("http://localhost:3000/api/validate-guess",{
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({sessionId, characterId, x:position.x,y:position.y }),
      });
      
      const result = await response.json();
      if(!response.ok) return setFeedbackMessage(result.error);
      if(result.found === true){
        setCoordinates((prev) => {
          if (prev.some((item) => item.id === characterId)) return prev;
          return [...prev, { id: characterId, x: position.x, y: position.y }];
        });
        if(result.gameOver || typeof result.elapsedSeconds === "number") {
          setElapsedSeconds(result.elapsedSeconds);
        }
        setFoundCharacterIds((prev)=>prev.includes(characterId)? prev: [...prev,characterId]);
        setFeedbackMessage(`Found ${name}!`);
      }
      else{
        setFeedbackMessage("Not quite—try another spot!");
      }
    } catch(error){
       setFeedbackMessage(error?.message)
    }

  }

 
  return (
    <div style={{ display: "grid", placeItems: "center", minHeight: "100vh" }}>
      {isGameWon && 
        <div>
         <p>All characters found!</p>
         {elapsedSeconds !== null && <p>Completed in {elapsedSeconds}s</p>}
         <button onClick={playAgain}>Play Again!</button>
        </div>
      }
      <div style={{ position: "relative", width: "500px", maxWidth: "90%" }}>
        {
          coordinates.map((coordinate)=>{
            if (!coordinate) return null;
            return(
            <div key={coordinate.id} style={{
              border: "2px solid green", 
              position: "absolute",
              left: `${coordinate.x}%` ,
              top: `${coordinate.y}%`,
              transform: "translate(-50%, -50%)",
              width: "28px", height: "28px", borderRadius: "50%",
              pointerEvents: "none"
              }}>

            </div>)
          })
        }
        {isBoxOpen && (
        <>
          <div
            style={{
              position: "absolute",
              left: `${position.x}%`,
              top: `${position.y}%`,
              transform: "translate(-50%, -50%)",
              width: "24px",
              height: "24px",
              border: "2px solid red",
              borderRadius: "50%", 
              pointerEvents: "none",}}
          />
          <div style={{
              position: "absolute",left:`${position.x}%`, top: `${position.y}%`,
              transform: shiftLeft
          ? "translate(calc(-100% - 16px), -50%)"
          : "translate(16px, -50%)",display: "flex", flexDirection: "column"}}>
          {characters.filter((character)=> !foundCharacterIds.includes(character.id)
            
            ).map((character)=><button onClick={()=>handleSelectCharacter(character.id)} key={character.id}>{character.name}</button>)}

          </div>
       
        
        </>
      )}
    
        <img
          src="https://vuss.io/wp-content/uploads/2025/10/ai-generated-wheres-waldo-castle-sora-high.jpg"
          alt="Seek-and-find scene with hidden characters"
          onClick={handleClick}
          style={{ display: "block", width: "100%" }}
        />
      </div>
        {feedbackMessage && <p>{feedbackMessage}</p>}
    </div>
  );
}