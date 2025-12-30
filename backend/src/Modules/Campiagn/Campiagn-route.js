import {Router} from 'express'
import * as CampiagnControllers from './Campiagn-controller.js'
import multer from "multer";
import Authentication from '../../MiddleWares/Authentication.js';
const router =new Router()

const storage = multer.memoryStorage();
const upload = multer({ storage });


router.post("/AddCampaign",Authentication(), upload.single("file"), CampiagnControllers.createCampiagnAndSendBullkMessage);
router.get('/getAllCampaigns',Authentication(),CampiagnControllers.getAllCampaigns)
export default router