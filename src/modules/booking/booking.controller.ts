import type { RequestHandler } from 'express';
import { bookingService } from './booking.service';
import { sendResponse } from '../../utils/sendResponse';


const createBooking: RequestHandler = async (req, res) => {
    const result = await bookingService.createBooking(req.body, req.user!.id);

    sendResponse(res, {
        statusCode: 201,
        message: 'Tickets booked successfully',
        data: result
    });
};

export const bookingController = {
    createBooking
};
