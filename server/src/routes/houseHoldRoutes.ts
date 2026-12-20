import express from "express";
import { houseHold } from "../controllers/householdController.js";

const householdRouter = express.Router();


householdRouter.post('/hh', houseHold);

export default householdRouter