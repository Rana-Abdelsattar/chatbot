import {Router} from 'express'
import * as TemplateController from './template-controller.js'
import Authentication from '../../MiddleWares/Authentication.js'
const router=new Router()


router.post('/createTemplate',Authentication(),TemplateController.createTemplate)
router.get('/AllApprovedTemplate',Authentication(),TemplateController.getApprovedTemplates)
router.delete('/deleteTemplate/:name',Authentication(),TemplateController.deleteTemplate)
router.get('/getAllTemplates',Authentication(),TemplateController.fetchAllTemplates)

export default router