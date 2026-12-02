import app from "./src/app.js";
import connectDB from "./src/config/db.js";
import dns from "dns";
import dotenv from "dotenv";
dotenv.config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);


const StartServer = async () => {
    await connectDB();
    const PORT = process.env.PORT;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

StartServer();