const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
        name:{
            type:String,
            require:true
        },
        username:{
            type:String,
            require:true
        },
        email:{
            type:String,
            require:true
        },
        active:{
            type:Boolean,
            default: true
        },
        password:{
            type:String,
            require:true
        },
        profilePicture:{
            type:String,
            default:"default.jpg"
        },
        createdAt:{
            type:Date,
            default: Date.now
        },
         token:{
            type:String,
            default:""
         }
});

const User = mongoose.model("User",userSchema);
module.exports = User;