const express = require("express");
const User = require("../models/user.model");
const Post = require("../models/post.model");
const { post } = require("../routes/user.routes");
const Comment = require("../models/comment.model");





const activeCheck = async(req,res) =>{
   return res.status(200).json({message : "RUNNING"});
}

const createPost = async(req,res) =>{
   const { token } = req.body;

   try{

      const user = await User.findOne({token});

      if(!user){
         return res.status(404).json({message: "user not found"});
      }

             const post = new Post({
                                userId: user._id,
                                body: req.body.body,
                                media: req.file ? req.file.filename : "",
                                fileType: req.file ? req.file.mimetype : ""
                            });


      await post.save();

      return res.status(200).json({message: "Post Created"});

   }catch(err){
      return res.status(500).json({message: err});
   }
}

const getAllPosts = async(req,res)=>{
   try{
         const posts = await Post.find().populate('userId' , 'name username email profilePicture' );
         return res.json({posts});
   }catch(err){
        return res.status(500).json({message: err});
   }
};

const deletePost = async(req,res)=>{
   const { token } = req.body;
   const {post_id} = req.params;

   try{
         const user = await User
                      .findOne({token: token})
                      .select("._id");

         if(!user){
         return res.status(404).json({message: "user not found"});
      }

        const post = await Post.findOne({_id: post_id});

         if(!post){
         return res.status(404).json({message: "Post not found"});
      }

      if(post.userId.toString() !== user._id.toString()){
         return res.status(401).json({message:"Unauthorized"});
      }

      await Post.findByIdAndDelete({_id: post._id});

      return res.json({message:"post deleted successfully"});


   }catch(err){
      return res.status(500).json({err});
   }
};

const get_comments_by_post = async(req,res)=>{

    const { post_id } = req.body;

    try{
            const post = await Post.findOne({_id: post_id});

            if(!post){
                return res.status(404).json({message: "Post not found"});
            }

            return res.json({comment: post.comment});
    }catch{
         return res.status(500).json({err});
    }
};


const delete_comment_of_user = async(req,res) =>{

    const { token , comment_id } = req.body;

    try{
           const user = await User.findOne({token}).select("_id");

          if(!user){
            return res.status(404).json({message:"User not found"});
          };

       const comment = await Comment.findOne({"_id": comment_id});

       if(!comment){
        return res.status(404).json({message: "comment not found"});
       };

       if(comment.userId.toString() !== user._id.toString()){
        return res.status(401).json({message:"Unauthorized"});
       }

       await Comment.deleteOne({"_id": comment_id});

       return res.json({mesage: "comment deleted"}); 


    }catch(err){
        return res.status(500).json({err});
    }
};


const increment_like = async(req,res) =>{
   const {post_id} = req.body;

   try{
          const post = await Post.findOne({_id: post_id});

          if(!post){
            return res.status(404).json({message: "Post not found"});
          }

          post.likes = post.likes +1 ;

          await post.save();
           
          return res.status(200).json({message:"Likes Incremented"});

   }catch(err){
      return res.status(500).json({err})
   }
};


module.exports = {
   
                   activeCheck,
                   createPost,
                   getAllPosts,
                   deletePost,
                   get_comments_by_post,
                   delete_comment_of_user ,
                   increment_like 
                  }