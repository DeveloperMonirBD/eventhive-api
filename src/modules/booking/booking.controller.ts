import type { Request, RequestHandler, Response } from 'express';
import { bookingService } from './booking.service';
import { sendResponse } from '../../utils/sendResponse';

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

export const bookingController = {
    createBooking,
    getUserBookings
};
