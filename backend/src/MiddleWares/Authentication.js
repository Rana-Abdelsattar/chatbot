import jwt from 'jsonwebtoken'
import User from "../../DB/models/user.model.js";

 const Authentication = ()=>{
    return async (req,res,next)=>{
   
    const {token}=req.headers;
    if(!token) return res.status(400).json({message:"Please Login First"})

    const decodedToken=jwt.verify(token,process.env.TOKEN_SIGNATURE) 
       console.log({decodedToken})
    //check user
    const user=await User.findById(decodedToken.userId)
    if(!user) return next(new Error('please signUp first',{cause:404}))

//  console.log(user)
//send user to next controller to use its id or email if needed
//I will send user in req parameter 
    req.authUser=user
    next()    

    }
}

export default Authentication