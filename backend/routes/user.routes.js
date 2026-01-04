const {Router} = require("express");
const userController = require("../controllers/user.controller.js");
const multer = require("multer");

const userRouter = Router();

const storage = multer.diskStorage({
    destination: (req,file,cb)=>{
        cb(null , "uploads/")
    },
    filename: (req,file,cb)=>{
        cb(null , file.originalname);
    },
});

const upload = multer({storage: storage});



userRouter.post("/register" , userController.register);
userRouter.post("/login",userController.login);
userRouter.post("/update_profile_picture" ,upload.single('profile_picture') , userController.uploadProfilePicture);
userRouter.post("/user_update" , userController.updateUserProfile);
userRouter.post("/commentPost" , userController.commentPost);
userRouter.get("/get_user_and_profile" , userController.getUserAndProfile);
userRouter.post("/user/updateProfileData",userController. updateProfileData);
userRouter.get("/user/getAllUserProfile",userController. getAllUserProfile);
userRouter.get("/user/download_resume" , userController.downloadProfile);
userRouter.get("/user/send_connection_request" , userController.sendConnectionRequest);
userRouter.get("/user/get_connection_request" , userController.getMyConnectionsRequests);
userRouter.get("/user/user_connection_request" , userController.whatAreMyConnections);
userRouter.get("/user/accept_connection_request" , userController.acceptConnectionRequest);




module.exports = userRouter;