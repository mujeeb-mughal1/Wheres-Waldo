import express from "express";
import cors from "cors";
import 'dotenv/config';
import router from "./routes/apiRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;


const corsOptions = {
    origin:['http://localhost:5173'],
    methods:['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders:['Content-Type','Authorization'],
    credentials:true,
};

app.use(cors(corsOptions));
app.use(express.json());

app.use("/api",router)

app.listen(PORT,()=>{
    console.log("listening port: ",PORT);
    
})