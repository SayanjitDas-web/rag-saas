import bcrypt from "bcrypt"
import mongoose , {Schema} from "mongoose"

const userSchema = new Schema({
    username:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        required: true
    },
    refreshToken:{
        type: String
    },
},{timestamps: true})

userSchema.pre("save", async function(){
    if(this.isModified("password")){
        this.password = await bcrypt.hash(this.password, 10)
    }
})

export const User = mongoose.model("User",userSchema)