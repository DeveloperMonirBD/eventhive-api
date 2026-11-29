import authMiddleware from '../../middleware/auth.middleware';
import authorizeRole from '../../middleware/authorizeRole';

import { Router } from 'express';
import validateRequest from '../../middleware/validateRequest';
import catchAsync from '../../utils/catchAsync';
import { eventController } from './event.controller';
import { createEventValidationSchema, updateEventValidationSchema } from './event.validation';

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

// get event by id
router.get('/:id', catchAsync(eventController.getEventById));

// update event
router.patch(
    '/:id',
    authMiddleware,
    authorizeRole('organizer'),
    validateRequest(updateEventValidationSchema),
    catchAsync(eventController.updateEvent)
);

// delete event
router.delete(
    '/:id',
    authMiddleware,
    authorizeRole('organizer'),
    catchAsync(eventController.deleteEvent)
);

export const eventRoute = router;
