import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware";
import authorizeRole from "../../middleware/authorizeRole";
import validateRequest from "../../middleware/validateRequest";
import { createBookingValidationSchema } from "./booking.validation";
import catchAsync from "../../utils/catchAsync";
import { bookingController } from "./booking.controller";


const router = Router();

router.post(
    '/',
    authMiddleware,
    authorizeRole('attendee', 'organizer'),
    validateRequest(createBookingValidationSchema),
    catchAsync(bookingController.createBooking)
);

export const bookingRoute = router