import mongoose from "mongoose";
import { ref } from "process";

const Schema = mongoose.Schema

const taskSchema = new Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:"user",
        require:true
    },
    title:{
        type:String,
        require:true
    },
    description:{
        type:String,
    },
    status:{
        type:String,
        enum:["new", "in_progress", "complete"],
    }
});


export const Task = mongoose.model("Task", taskSchema);

