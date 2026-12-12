import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  getStats,
  listApplications,
  updateApplication,
} from '../controllers/applicationController.js';

const router = Router();

// /stats must come before /:id or Express would read "stats" as an id.
router.get('/stats', getStats);

router.route('/').get(listApplications).post(createApplication);
router.route('/:id').get(getApplication).patch(updateApplication).delete(deleteApplication);

export default router;
