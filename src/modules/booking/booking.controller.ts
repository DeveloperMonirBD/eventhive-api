import type { Request, RequestHandler, Response } from 'express';
import { bookingService } from './booking.service';
import { sendResponse } from '../../utils/sendResponse';
import AppError from '../../utils/AppError';

// create booking
const createBooking = async (req: Request, res: Response) => {
    const result = await bookingService.createBooking(req.body, req.user!.id);

    sendResponse(res, {
        statusCode: 201,
        message: 'Tickets booked successfully',
        data: result
    });
};

// get user bookings
const getUserBookings = async (req: Request, res:Response) => {
    const result = await bookingService.getUserBookings(req.user!.id);

    sendResponse(res, {
        statusCode: 200,
        message: 'Bookings retrieved successfully',
        data: result
    });
};

// cancel booking
const cancelBooking: RequestHandler = async (req, res) => {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
        throw new AppError(400, 'Invalid booking ID');
    }

    const result = await bookingService.cancelBooking(bookingId, req.user!.id);

    sendResponse(res, {
        statusCode: 200,
        message: 'Booking cancelled successfully',
        data: result
    });
};

export const bookingController = {
    createBooking,
    getUserBookings,
    cancelBooking
};
