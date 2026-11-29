import { Router } from "express";
import authMiddleware from "../../middleware/auth.middleware";
import authorizeRole from "../../middleware/authorizeRole";
import validateRequest from "../../middleware/validateRequest";
import catchAsync from "../../utils/catchAsync";
import { bookingController } from "./booking.controller";
import { createBookingValidationSchema } from "./booking.validation";


const router = Router();

// create booking
router.post(
    '/',
    authMiddleware,
    authorizeRole('attendee', 'organizer'),
    validateRequest(createBookingValidationSchema),
    catchAsync(bookingController.createBooking)
);

// get user bookings
router.get(
    '/',
    authMiddleware,
    catchAsync(bookingController.getUserBookings)
);

export const bookingRoute = router