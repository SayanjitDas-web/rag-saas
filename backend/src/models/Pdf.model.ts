import mongoose, {Schema} from "mongoose";

const pdfSchema = new Schema({
    userId:{
        type: Schema.Types.ObjectId,
        ref:"User",
        required: true
    },
    url:{
        type: String,
        required: true
    },
    fileId:{
        type: String,
        required: true
    },
    name:{
        type: String,
        required: true
    },
    size:{
        type: Number,
        required: true
    },
},{timestamps: true})

export const Pdf = mongoose.model("Pdf", pdfSchema)