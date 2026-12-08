import { Router } from 'express';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';
import { validateParcel, validateStatusUpdate } from '../middleware/validateParcel.js';
import {
  bookParcel,
  myParcels,
  allParcels,
  cancelParcel,
  updateStatus,
} from '../controllers/parcelController.js';

const router = Router();

// All parcel routes require a valid Bearer JWT.
router.use(authGuard);

router.post('/', validateParcel, bookParcel);
router.get('/my', myParcels);
router.get('/all', authorize('agent'), allParcels);
router.patch('/:id/cancel', cancelParcel);
router.patch('/:id/status', authorize('agent'), validateStatusUpdate, updateStatus);

export default router;
