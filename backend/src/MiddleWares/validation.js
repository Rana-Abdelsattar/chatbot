


const reqkeys=['body','params','headers','query']

const validationMiddleWare=(schema)=>{
    return (req,res,next)=>{

         const validationError=[]

        for (const key of reqkeys) {
            const validationResult= schema[key]?.validate(req[key],{abortEarly:false})
            if(validationResult?.error){
                validationError.push(...validationResult.error.details)
            }
        }
        if(validationError.length){
          return res.status(400).json({
            message:"validation Error",
            Errors:validationError.map(ele=>ele.message)
        })
        }  
        next()

    }
}

export default validationMiddleWare