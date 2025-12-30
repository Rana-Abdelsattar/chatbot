import joi from 'joi'
 


export const signUpSchema={
    body:joi.object({
        username:joi.string().required().max(20).min(5).lowercase(),
        companyname:joi.string().required().max(20).min(5).lowercase(),
        email:joi.string().email().required().lowercase(),
        password:joi.string().required().min(6)
    })
}
