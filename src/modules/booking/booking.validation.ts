import { z } from 'zod';

export const createBookingValidationSchema = z.object({
    event_id: z.number().int().positive('Event ID must be a positive integer'),
    tickets_booked: z.number().int().positive('Tickets booked must be greater than 0')
});

export type TCreateBooking = z.infer<typeof createBookingValidationSchema>;
