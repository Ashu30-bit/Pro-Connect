const express = require("express");
const User = require("../models/user.model.js");
const Profile = require("../models/profile.model.js");
const ConnectionRequest = require("../models/connections.model.js");
const Post = require("../models/post.model.js");
const Comment = require("../models/comment.model.js")
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const PDFDocument = require("pdfkit");
const fs = require('fs');



const convertUserDataTOPDF = async (userData) => {
  const doc = new PDFDocument();

  const outputPath = crypto.randomBytes(32).toString("hex") + ".pdf";
  const stream = fs.createWriteStream("uploads/" + outputPath);

  doc.pipe(stream);

  if (userData.userId?.profilePicture) {
    doc.image(`uploads/${userData.userId.profilePicture}`, {
      align: "center",
      width: 100,
    });
  }

  doc.moveDown();

  doc.fontSize(14);
  doc.text(`Name: ${userData.userId?.name || ""}`);

  doc.fontSize(14);
  doc.text(`Username: ${userData.userId?.username || ""}`);

  doc.fontSize(14);
  doc.text(`Email: ${userData.userId?.email || ""}`);

  doc.fontSize(14);
  doc.text(`Bio: ${userData.bio || ""}`);

  doc.fontSize(14);
  doc.text(`Current Position: ${userData.currentPost || ""}`);

  doc.moveDown();
  doc.fontSize(16);
  doc.text("Past Work");

  (userData.pastWork ?? []).forEach((work) => {
    doc.fontSize(14);
    doc.text(`Company: ${work.company || ""}`);
    doc.text(`Position: ${work.position || ""}`);
    doc.text(`Year: ${work.years || ""}`);
    doc.moveDown();
  });

  doc.end();
  return outputPath;
};


const register = async(req,res)=>{
    
    const{name ,email,password,username} = req.body;
    try{

        if(!name || !email || !password || !username){
            return res.status(400).json({message:"all fields are required"});
        }

        const user = await User.findOne({email});

        if(user){return res.status(400).json({message:"User already exists"})};

        const hashedPassword = await bcrypt.hash(password,10);

        const newUser = new User({
            email,
           password : hashedPassword,
            username,
            name
        });

       const resultUser = await newUser.save();

       const profile = new Profile({userId: resultUser._id});

       const resultProfile = await profile.save();

        return res.status(201).json({
                 message: "User created successfully" 
              });

    }catch(err){
        return res.status(500).json({message:"error during registration" , 
            error: err.message})
    }
};

const login = async(req,res)=>{
    const{email , password} = req.body;

    try{
        if(!email || !password){
            return res.status(400).json({message:"enter credentials"});
        }

        const user = await User.findOne({email});

        if(!user){
            return res.status(404).json({message:"user not exists"});
        }


        const isMatch = await bcrypt.compare(password , user.password);

        if(!isMatch){
            return res.status(400).json({message:"Invalid Credentials"});
        }

        const token = crypto.randomBytes(32).toString("hex");
 
       user.token = token;
       await user.save();

        return res.json(
            {message:"login Successful",
             token,
             userId: user._id});


    }catch(err){
         return res.status(500).json({message:"error during registration" , 
            error: err.message})
    }
};

const uploadProfilePicture = async(req,res)=>{
    const { token } = req.body;

    try{
        const user = await User.findOne({token});

        if(!user){
            return res.status(400).json({message: "user not found"});
        }

        user.profilePicture = req.file.filename;

        await user.save();

        return res.json({message: "profile picture updated"});

    }catch(err){
         return res.status(500).json({message:"error during profile picture updation" , 
            error: err.message});
    }
}

const updateUserProfile = async(req,res) =>{
    const{ token, ...newUserData } = req.body;
    try{
        const user = await User.findOne({token});
        
        if(!user){
            return res.status(400).json({message:"user not found"});
        }
        const{username , email} = newUserData;

        const existingUser = await User.findOne({
                                                  $or:[
                                                  {username},
                                                  {email}
                                                ]
                                            });

        if(existingUser){
            if(existingUser && String(existingUser._id) !==String(user._id)){
                return res.status(400).json({message: "User already exists"})
            }
        }

        Object.assign(user, newUserData);

        await user.save();

        return res.json({message: "User Updated"});
    }catch(err){
          return res.status(500).json({message:"error during profile updation" , 
            error: err.message});
    }
}

const getUserAndProfile = async(req,res)=>{
    const { token } = req.query;
    try{
        const user = await User.findOne({token: token});

        if(!user){
            return res.status(404).json({message:"user not found"});
        };

        const userProfile = await Profile.findOne({userId: user._id})
        .populate("userId" , "name email username profilePicture");

       return res.json({profile: userProfile});


    }catch(err){
          return res.status(500).json({message:"error during fetching user profile" , 
          error: err.message});
    }
}

const updateProfileData = async(req,res)=>{
    const{ token , ...newProfileData} = req.body;

    try{
        const user = await User.findOne({token: token});

        if(!user){
            return res.status(404).json({message:"user not found"});
        }

        const profile_to_update = await Profile.findOne({userId: user._id});

        Object.assign(profile_to_update , newProfileData);

        await profile_to_update.save();

        return res.json({message:"Profile data updated"});



    }catch(err){
          return res.status(500).json({message:"error during updating user profile data" , 
          error: err.message});
    }

}

const getAllUserProfile = async(req,res)=>{
    try{

        const result = await Profile.find().populate('userId' , 'name username  email profilePicture');

        return res.json({result});

    }catch{
         return res.status(500).json({message:"error during fetching all users profile" , 
         error: err.message});
    };
};

const downloadProfile = async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  const userProfile = await Profile.findOne({ userId })
    .populate("userId", "name username email profilePicture bio");

  if (!userProfile) {
    return res.status(404).json({
      message: "Profile not found for this user",
    });
  }

  const outputPath = await convertUserDataTOPDF(userProfile);

  return res.json({ message: outputPath });
};


const sendConnectionRequest = async(req,res) =>{
    const { token , connectionId } = req.body;

    try{

        const user = await User.findOne({token});

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connectionUser = await User.findOne({ _id: connectionId });

        if(!connectionUser){
            return res.status(404).json({message:"Connection User Not Found"});
        }

        const existingRequest = await ConnectionRequest.findOne({
            userId: user._id,
            connectionId: connectionUser._id
        });

        if(existingRequest){
            return res.status(400).json({message:"Request already sent"});
        }

        const request = new ConnectionRequest({
            userId: user._id,
            connectionId: connectionUser._id
        });

       await request.save();

    }catch(err){
        return res.status(500).json({message: err.message});
    }
};

const getMyConnectionsRequests = async(req,res)=>{
    const{ token } = req.body;

    try{
         const user = await User.findOne({token});

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connections = await ConnectionRequest.find({userId: user._id})
        .populate('connectionId', 'name username email profilePicture');

        return res.json({connections});


    }catch{
          return res.status(500).json({message: err.message});
    }
}

const whatAreMyConnections = async(req,res)=>{
    const { token } = req.body;
    try{
         const user = await User.findOne({token});

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connections = await ConnectionRequest.find({connectionId: user._id})
         .populate('connectionId', 'name username email profilePicture');


          return res.json({connections});
         
    }catch(err){
         return res.status(500).json({message: err.message});
    }
};

const acceptConnectionRequest = async(req,res)=>{
    const{ requestId , token , action_type } = req.body;

    try{
          const user = await User.findOne({token});

        if(!user){
            return res.status(404).json({message:"User not found"});
        }

        const connection = await ConnectionRequest.findOne({_id: requestId});

           if(!connection){
            return res.status(404).json({message:"connection not found"});
        };

        if(action_type === "accept"){
            connection.status_accecpted = true ; 
        }else{
            connection.status_accecpted = false ; 
        }

        await connection.save();

        return res.json({message:"Request Updated"})

    }catch(err){
        return res.status(500).json({message: err.message});
    }
};

const commentPost = async(req,res)=>{
    const{ token , post_id , commentBody} = req.body;

    try{
          const user = await User.findOne({token}).select("_id");

          if(!user){
            return res.status(404).json({message:"User not found"});
          };

          const post = await Post.findOne({_id: post_id });

          if(!post){
            return res.status(404).json({message:"Post not found"});
          };

            const comment = new Comment({
                    userId: user._id,
                    postId: post_id,
                    body: commentBody

            });

            await comment.save();

    }catch(err){
        return res.status(500).json({err});
    }
};





module.exports = {
     register , 
     login,
     uploadProfilePicture,
     updateUserProfile,
     getUserAndProfile,
     updateProfileData,
     getAllUserProfile,
     downloadProfile,
     sendConnectionRequest,
     whatAreMyConnections,
     getMyConnectionsRequests ,
     acceptConnectionRequest,
     commentPost,
   };