import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import {YSocketIO} from "y-socket.io/dist/server";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
    },
});

app.use(express.static("public"));

const ySocketIO = new YSocketIO(io);
ySocketIO.initialize();


app.get("/", (req, res) => {
    res.send("Hello World!");
});

httpServer.listen(3000, () => {
    console.log("Server is running on port :3000");
}); 