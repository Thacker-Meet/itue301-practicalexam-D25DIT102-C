import express from 'express'
import { getAllHubs, toggleHubStatus } from '../controllers/hubController.js'
import authGuard from '../middleware/authGuard.js'
import authorize from '../middleware/authorize.js'

const router = express.Router()

router.get('/', getAllHubs)
router.patch('/:id', authGuard, authorize('agent'), toggleHubStatus)

export default router
