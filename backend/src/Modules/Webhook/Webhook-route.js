import {Router} from 'express'


import {VerifyWebhook,receiveWebhook} from './webhook-controllers.js'
const router = new Router()




router.get('/meta_wa_newcallback',VerifyWebhook)
router.post('/meta_wa_newcallback',receiveWebhook)


export default router