import UserModel from "../models/user.model.js"

export const getCurrentUser= async (req,res) =>{
    try {
        const userId=req.userId
        if (!userId) {
            return res.status(200).json(null)
        }

        const user= await UserModel.findById(userId)
        if(!user){
            return res.status(200).json(null)
        }
        return res.status(200).json(user)
    } catch (error) {
        console.error("Failed to get current user:", error)
        return res.status(500).json({message: "Failed to get current user"})
    }
}