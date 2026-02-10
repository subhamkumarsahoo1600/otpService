import express from "express";
import testingController from "../controllers/testingController.js";
const router=express.Router()

router.get("/demo",testingController.demo)
router.post("/user",testingController.createUser)



export default router
