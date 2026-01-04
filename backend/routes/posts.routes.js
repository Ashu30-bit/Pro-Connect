const {Router} = require("express");
const postController = require("../controllers/posts.controller");
const multer = require("multer")


const PostRouter = Router();

const storage = multer.diskStorage({
    destination: (req,file,cb) => {
        cb(null,"uploads/");
    },
    filename: (req,file,cb) =>{
        cb(null, file.originalname);
    }
});

const upload = multer({storage : storage});


PostRouter.get("/activeCheck" , postController.activeCheck);
PostRouter.post("/post" , upload.single('media'), postController.createPost);
PostRouter.get("/posts" , postController.getAllPosts);
PostRouter.delete("/deletePost/:post_id", postController.deletePost);
PostRouter.get("/get_comments", postController.get_comments_by_post);
PostRouter.delete("/delete_comment" , postController.delete_comment_of_user);
PostRouter.post("/increment_post_like" , postController.increment_like);


module.exports = PostRouter;

