const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const mainRouter = require("./routes/main.routes");



dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("uploads")); 

app.use("/" , mainRouter);

const start = async() =>{
    const connectDB = await mongoose.connect(process.env.MONGO_URL)
    console.log(`Database connected : ${mongoose.Connection.name}`);
    app.listen(process.env.PORT , ()=>{
        console.log(`Server is running on port ${process.env.PORT}`);
    })
}

start();

