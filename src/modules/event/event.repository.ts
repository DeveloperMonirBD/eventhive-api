import { pool } from '../../config/db';
import type { ICreateEventPayload, IEvent, IUpdateEventPayload } from './event.interface';

// create event
const createEvent = async (payload: ICreateEventPayload, organizerId: number): Promise<IEvent> => {
    const { title, description, category, date, location, total_seats, price } = payload;

    const result = await pool.query(
        `
        INSERT INTO events (
            title,
            description,
            category,
            date,
            location,
            total_seats,
            available_seats,
            price,
            organizer_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
        RETURNING *
        `,
        [title, description, category, date, location, total_seats, price, organizerId]
    );

    return result.rows[0] as IEvent;
};

// get all events
const getAllEvents = async (search?: string): Promise<IEvent[]> => {
    const result = await pool.query(
        `
        SELECT *
        FROM events
        WHERE
            $1::TEXT IS NULL
            OR title ILIKE $1
            OR description ILIKE $1
        ORDER BY created_at DESC
        `,
        [search ? `%${search}%` : null]
    );

    return result.rows as IEvent[];
};

// get single event
const getEventById = async (id: number): Promise<IEvent | null> => {
    const result = await pool.query(
        `
        SELECT
            events.id,
            events.title,
            events.description,
            events.category,
            events.date,
            events.location,
            events.total_seats,
            events.available_seats,
            events.price,
            events.organizer_id,
            json_build_object(
                'id', users.id,
                'name', users.name,
                'email', users.email
            ) AS organizer,
            events.created_at,
            events.updated_at
        FROM events
        INNER JOIN users
            ON events.organizer_id = users.id
        WHERE events.id = $1
        `,
        [id]
    );

    return result.rows[0] ?? null;
};

// update event
const updateEvent = async (payload: IUpdateEventPayload, id: number, organizerId: number) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Check Event and lock the row
        const eventResult = await client.query(
            `
            SELECT id, organizer_id
            FROM events
            WHERE id = $1
            FOR UPDATE
            `,
            [id]
        );

        if (eventResult.rows.length === 0) {
            await client.query('ROLLBACK');
            return { status: 'not_found' as const };
        }

        if (eventResult.rows[0].organizer_id !== organizerId) {
            await client.query('ROLLBACK');
            return { status: 'forbidden' as const };
        }

        const { title, description, category, date, location, total_seats, price } = payload;

        const fields: string[] = [];
        const values: (string | number)[] = [];

        if (title !== undefined) {
            values.push(title);
            fields.push(`title = $${values.length}`);
        }

        if (description !== undefined) {
            values.push(description);
            fields.push(`description = $${values.length}`);
        }

        if (category !== undefined) {
            values.push(category);
            fields.push(`category = $${values.length}`);
        }

        if (date !== undefined) {
            values.push(date);
            fields.push(`date = $${values.length}`);
        }

        if (location !== undefined) {
            values.push(location);
            fields.push(`location = $${values.length}`);
        }

        if (price !== undefined) {
            values.push(price);
            fields.push(`price = $${values.length}`);
        }

        // Update seats only when total_seats is provided
        if (total_seats !== undefined) {
            const soldResult = await client.query(
                `
                SELECT COALESCE(SUM(tickets_booked), 0) AS sold
                FROM bookings
                WHERE event_id = $1
                  AND status = 'confirmed'
                `,
                [id]
            );

            const sold = Number(soldResult.rows[0].sold);

            if (total_seats < sold) {
                await client.query('ROLLBACK');
                return { status: 'insufficient_seats' as const };
            }

            values.push(total_seats);

            fields.push(`total_seats = $${values.length}`);
            fields.push(`available_seats = $${values.length} - ${sold}`);
        }

        fields.push('updated_at = NOW()');

        values.push(id);
        const idIndex = values.length;

        const result = await client.query(
            `
            UPDATE events
            SET ${fields.join(', ')}
            WHERE id = $${idIndex}
            RETURNING *
            `,
            values
        );

        await client.query('COMMIT');

        return {
            status: 'updated' as const,
            data: result.rows[0] as IEvent
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

// delete event

type TDeleteEventResult =
    | { status: 'deleted' }
    | { status: 'not_found' }
    | { status: 'forbidden' }
    | { status: 'has_confirmed_bookings' };

const deleteEvent = async (id: number, organizerId: number): Promise<TDeleteEventResult> => {
    const eventResult = await pool.query(
        `
        SELECT id, organizer_id
        FROM events
        WHERE id = $1
        `,
        [id]
    );

    if (eventResult.rows.length === 0) {
        return { status: 'not_found' };
    }

    if (eventResult.rows[0].organizer_id !== organizerId) {
        return { status: 'forbidden' };
    }

    const bookingResult = await pool.query(
        `
        SELECT id
        FROM bookings
        WHERE event_id = $1
          AND status = 'confirmed'
        LIMIT 1
        `,
        [id]
    );

    if (bookingResult.rows.length > 0) {
        return { status: 'has_confirmed_bookings' };
    }

    await pool.query(
        `
        DELETE FROM events
        WHERE id = $1
          AND organizer_id = $2
        `,
        [id, organizerId]
    );

    return { status: 'deleted' };
};

export const eventRepository = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
};
