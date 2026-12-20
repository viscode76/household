import express, { type Request, type Response } from "express";
import dotenv from "dotenv";
import householdRouter from "./routes/houseHoldRoutes.js";
dotenv.config();
import cors from "cors";
import morgan from "morgan";




const app = express();

//middleware
app.use(express.json());
app.use(cors({
    origin: process?.env?.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}))
app.use(morgan("dev"))

app.use("/api", householdRouter)

const port = process?.env?.PORT || 8001;

app.listen(port, () => {
    console.log(`server is listening on port ${port}`)
});

app.get("/", (req: Request, res: Response) => {
    return res.status(200).json({
        successs: true,
        message: "Welcome to the home page"
    })
})