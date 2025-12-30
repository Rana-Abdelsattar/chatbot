import {Router} from 'express'
import * as PaymentController from './Payment-controller.js'
import Authentication from '../../MiddleWares/Authentication.js';
const router =new Router()

router.post('/checkout',Authentication(),PaymentController.checkout)
router.get('/complete',PaymentController.completePayment)
export default router