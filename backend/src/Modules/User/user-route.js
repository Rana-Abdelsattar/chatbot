import { Router } from "express";
import * as userController from './user-controllers.js'
import validationMiddleWare from '../../MiddleWares/validation.js'
import {signUpSchema} from './user.validate.schema.js'


const router=new Router()


router.post('/addUser',validationMiddleWare(signUpSchema),userController.signup)
router.post('/login',userController.LogIn)
export default router 