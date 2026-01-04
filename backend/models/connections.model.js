const mongoose = require("mongoose");

const connectionRequest = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    connectionId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    status_accecpted:{
        type:Boolean,
        default:null
    }
});

const ConnectionRequest = mongoose.model("ConnectionRequest",connectionRequest);

module.exports = ConnectionRequest;