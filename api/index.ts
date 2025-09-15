import express from "express"
import cors from "cors"
import mongoose from "mongoose";
import { config } from "./config";


const app = express()
const PORT = 8000


app.use(express.json());
app.use(cors());


const run = async()=>{

   await mongoose.connect(config.db)

   app.listen(PORT, ()=>{
    console.log(`TodoList is runnning on http://localhost:${PORT}`)
   })

   process.on("exit", async()=>{
    mongoose.disconnect();
   })
}

run().catch(error=>console.error(error));

