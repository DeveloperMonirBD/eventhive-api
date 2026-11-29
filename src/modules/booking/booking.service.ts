import AppError from '../../utils/AppError';
import type { ICreateBookingPayload } from './booking.interface';
import { bookingRepository } from './booking.repository';

// create booking
const createBooking = async (payload: ICreateBookingPayload, attendeeId: number) => {
    const result = await bookingRepository.createBooking(payload, attendeeId);

    if (result.status === 'event_not_found') {
        throw new AppError(404, 'Event not found');
    }

    if (result.status === 'own_event') {
        throw new AppError(403, 'You cannot book your own event');
    }

    if (result.status === 'past_event') {
        throw new AppError(400, 'Cannot book a past event');
    }

    if (result.status === 'insufficient_seats') {
        throw new AppError(400, 'Not enough available seats');
    }

    return result.data;
};


// get user bookings
const getUserBookings = async (userId: number) => {
    const result = await bookingRepository.getUserBookings(userId);

    return result;
};

// Cancel booking
const cancelBooking = async (bookingId: number, userId: number) => {
    const result = await bookingRepository.cancelBooking(bookingId, userId);

    if (result.status === 'not_found') {
        throw new AppError(404, 'Booking not found');
    }

    if (result.status === 'forbidden') {
        throw new AppError(403, 'You do not have permission to cancel this booking');
    }

    if (result.status === 'already_cancelled') {
        throw new AppError(409, 'Booking is already cancelled');
    }

    if (result.status === 'past_event') {
        throw new AppError(400, 'Cannot cancel booking after the event has started');
    }

    return result.data;
};


export const bookingService = {
    createBooking,
    getUserBookings,
    cancelBooking
};
