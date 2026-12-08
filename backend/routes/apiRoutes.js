import {validateController,startTime} from "../controllers/apiController.js";
import {Router} from "express";

const router = Router();

router.post("/game/start",startTime)
router.post("/validate-guess",validateController)




export default router;