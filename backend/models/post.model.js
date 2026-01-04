const mongoose = require ("mongoose");

//const {Schema} = require("mongoose"); can also use this insted of writing mongoose.Schema write new Schema.

const PostSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"User"

    },

    body: {
        type:String,
        requied:true
    },

    likes: {
        type:Number,
        default:0
    },

    ceatedAt: {
        type: Date,
        default: Date.now
    },

    updatedAt: {
             type: Date,
             default: Date.now
    },

    media: {
         type: String,
         default: ''
    },

    active: {
         type: Boolean,
         default: true
    },

    fileType: {
          type: String,
          default: ''
    }


});

const Post = mongoose.model("post" , PostSchema);
module.exports = Post;