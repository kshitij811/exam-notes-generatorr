import express from "express"
import { optionalAuth } from "../middleware/isAuth.js"
import { getCurrentUser } from "../controllers/user.controller.js"

const userRouter=express.Router()

userRouter.get("/currentuser",optionalAuth,getCurrentUser)

export default userRouter