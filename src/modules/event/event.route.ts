import authMiddleware from '../../middleware/auth.middleware';
import authorizeRole from '../../middleware/authorizeRole';

import { Router } from 'express';
import validateRequest from '../../middleware/validateRequest';
import catchAsync from '../../utils/catchAsync';
import { eventController } from './event.controller';
import { createEventValidationSchema } from './event.validation';

const router = Router();

// create event
router.post(
    '/',
    authMiddleware,
    authorizeRole('organizer'),
    validateRequest(createEventValidationSchema),
    catchAsync(eventController.createEvent)
);

// get all events
router.get('/', catchAsync(eventController.getAllEvents));

export const eventRoute = router;
