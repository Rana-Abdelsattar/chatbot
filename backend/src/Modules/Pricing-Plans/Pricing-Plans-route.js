import {Router} from 'express'
import * as PlansController from './Pricing-Plans-controller.js'
import Authentication from '../../MiddleWares/Authentication.js'
const router = new Router()



router.get('/active-plans',PlansController.getAllActivePricingPlans)
router.get('/ISsubscripe',Authentication(),PlansController.checkUserSubscription)

export default router