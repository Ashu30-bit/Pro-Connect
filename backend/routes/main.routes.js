const express  = require("express");
//const{Router} = require("express") can write this  too and use the Router directly.
const mainRouter = express.Router();

const postRoutes = require("./posts.routes");
const userRoutes = require("./user.routes");

mainRouter.use(postRoutes);
mainRouter.use(userRoutes);

mainRouter.get("/" , (req,res)=>{
    res.send("welcome to Linkedin Clone");
});

module.exports = mainRouter;



