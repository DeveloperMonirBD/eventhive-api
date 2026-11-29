import { pool } from '../../config/db';
import type { IBooking, ICreateBookingPayload, IUserBooking } from './booking.interface';

// create booking repository
type TCreateBookingResult =
    | { status: 'created'; data: IBooking }
    | { status: 'event_not_found' }
    | { status: 'own_event' }
    | { status: 'past_event' }
    | { status: 'insufficient_seats' };

const createBooking = async (
    payload: ICreateBookingPayload,
    attendeeId: number
): Promise<TCreateBookingResult> => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // 1. Find Event and lock the row
        const eventResult = await client.query(
            `
            SELECT
                id,
                organizer_id,
                date,
                available_seats
            FROM events
            WHERE id = $1
            FOR UPDATE
            `,
            [payload.event_id]
        );

        if (eventResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return { status: 'event_not_found' };
        }

        const event = eventResult.rows[0];

        // 2. Prevent Organizer from booking own Event
        if (event.organizer_id === attendeeId) {
            await client.query('ROLLBACK');
            return { status: 'own_event' };
        }

        // 3. Prevent booking past Events
        if (new Date(event.date).getTime() <= Date.now()) {
            await client.query('ROLLBACK');
            return { status: 'past_event' };
        }

        // 4. Check available seats
        if (event.available_seats < payload.tickets_booked) {
            await client.query('ROLLBACK');
            return { status: 'insufficient_seats' };
        }

        // 5. Decrease available seats
        await client.query(
            `
            UPDATE events
            SET available_seats = available_seats - $1
            WHERE id = $2
            `,
            [payload.tickets_booked, payload.event_id]
        );

        // 6. Create Booking and calculate total price
        const bookingResult = await client.query(
            `
            INSERT INTO bookings (
                event_id,
                attendee_id,
                tickets_booked,
                total_price,
                status
            )
            SELECT
                id,
                $2,
                $3::INTEGER,
                price * $3::INTEGER,
                'confirmed'
            FROM events
            WHERE id = $1
            RETURNING *
            `,
            [payload.event_id, attendeeId, payload.tickets_booked]
        );

        await client.query('COMMIT');

        return {
            status: 'created',
            data: bookingResult.rows[0] as IBooking
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

// get user bookings repository
const getUserBookings = async (userId: number): Promise<IUserBooking[]> => {
    const result = await pool.query(
        `
        SELECT
            b.id,
            json_build_object(
                'id', e.id,
                'title', e.title,
                'date', e.date,
                'location', e.location
            ) AS event,
            b.tickets_booked,
            b.total_price,
            b.status,
            b.created_at
        FROM bookings AS b
        INNER JOIN events AS e
            ON b.event_id = e.id
        WHERE b.attendee_id = $1
        ORDER BY b.created_at DESC
        `,
        [userId]
    );

    return result.rows as IUserBooking[];
};


export const bookingRepository = {
    createBooking,
    getUserBookings
};