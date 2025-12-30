
import User from "../../../DB/models/user.model.js"
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

// =============User signup==========================


export const signup=async(req,res,_)=>{
  const{username,companyname,email,password}=req.body
try {
     //check if user already exist
  const isUserExist=await User.findOne({email})

  if(isUserExist) return res.status(409).json({message:'Email Already Exist'})

  //hash password
   
  const hashedPassword = bcrypt.hashSync(password,+process.env.SALT_ROUND)

  //create user
  const user = await User.create({username,companyname,email,password:hashedPassword})
      if(!user) return res.json({message:'User Not Created Successfully'})

  return res.status(200).json({success:true,message:'User Created Successfully',user})
  
} catch (error) {
   res.status(500).json({success:false,message:'Error Occurred While sign up',error}) 
}
 
}
// =====================logIn=====================

export const LogIn = async(req,res,_)=>{
   const{email,password}=req.body
try {
  
   //search by email first
     const isUserExist=await User.findOne({email})

      if(!isUserExist) return res.status(401).json({success:false,message:'Invalid Credential'})

     //compare by password 
       const isPassworedMatched = bcrypt.compareSync(password,isUserExist.password)
       if(!isPassworedMatched) return res.status(401).json({success:false,message:'Invalid Credential'})

    //create token    
  const token = jwt.sign({userId:isUserExist._id,email:isUserExist.email},process.env.TOKEN_SIGNATURE)

  return res.status(200).json({success:true,message:'LoggedIn successfully',token,user:isUserExist})

} catch (error) {
  console.log('Catch Error while login',error)
  res.json({success:false,message:'Catch Error while login',error})
}

}
// =============
