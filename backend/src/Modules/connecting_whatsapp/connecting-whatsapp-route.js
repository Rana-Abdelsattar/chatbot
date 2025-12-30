import {Router} from 'express'
import * as connectingWhatsApp from './connecting_whatsapp-controllers.js'

const router =new Router()


router.post('/api/exchange-code',connectingWhatsApp.getting_Access_Token)
router.post('/api/createBusinessAcount',connectingWhatsApp.createWhatsAppAccout)
router.post("/api/subscribeWABA",connectingWhatsApp.subscribeWABA);

export default router