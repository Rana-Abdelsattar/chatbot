import {Router} from 'express'

import * as adminControllers from './Admin-controller.js'


const router= new Router()



router.get("/getAllWABAS",adminControllers.getAllWABAs)

export default router