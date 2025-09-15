import mongoose, { Model } from "mongoose";
import { IUserFields } from "../types";
import bcrypt from "bcrypt"
import { hash, randomUUID } from "crypto";


interface IUserMethods{
    checkPassword(value:string):Promise<boolean>,
    generatePassword():void
}

type IUserModel = Model<IUserFields, {}, IUserMethods>

const SALT_WORK_FACTORY = 10;

const Schema = mongoose.Schema


const userSchema = new Schema<IUserFields,IUserModel, IUserMethods>({
    username:{
        type:String,
        require:true,
        validate:{
            validator:async(value:string)=>{
                const user = mongoose.models.User.findOne({
                    username:value
                })
                return !user
            }
        }

    },
    password:{
        type:String,
        require:true
    },
    token:{
        type:String,
        require:true
    }
});


userSchema.pre("save", async function(next){
    if(!this.isModified("password")) return next();
    const salt =await bcrypt.genSalt(SALT_WORK_FACTORY);
    const hash = await bcrypt.hash(this.password, salt);
    this.password = hash;
    next();
})


userSchema.set('toJSON', {
  transform: (_doc, ret: Partial<IUserFields>, options) => {
    delete ret.password;
    return ret;
  },
});

userSchema.methods.checkPassword =async function(password:string){
    return bcrypt.compare(password, this.password)
}

userSchema.methods.generatePassword = async function(){
    this.token = randomUUID();
}



export const User = mongoose.model("User", userSchema);