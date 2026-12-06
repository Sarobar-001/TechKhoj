import app from "./app"
import dotenv from "dotenv"
import { connectDB } from "./config/database";

dotenv.config()

const PORT = process.env.PORT;

connectDB();


app.listen(PORT, ()=> {
    console.log(`Server is running on port ${PORT}`)
})