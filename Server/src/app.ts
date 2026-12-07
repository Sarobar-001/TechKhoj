import express, {Application, Request, Response} from "express"
import authRoutes from "./routes/auth_routes";
const app: Application = express()

app.use(express.json())

// Authentication Routes
app.use("/api/auth", authRoutes);

app.get('/', (req:Request, res:Response)=>{
    res.status(200).json({
        message:"Congratulations, you hit the server.",
        success:true
    }
    )
} )

export default app;
