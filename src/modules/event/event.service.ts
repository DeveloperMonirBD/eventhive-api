import AppError from '../../utils/AppError';
import type { ICreateEventPayload, IUpdateEventPayload } from './event.interface';
import { eventRepository } from './event.repository';

// create event
const createEvent = async (payload: ICreateEventPayload, organizerId: number) => {
    const result = await eventRepository.createEvent(payload, organizerId);
    return result;
};

// get all events
const getAllEvents = async (search?: string) => {
    const result = await eventRepository.getAllEvents(search);

    return result;
};

// get event by id
const getEventById = async (id: number) => {
    const result = await eventRepository.getEventById(id);

    if (!result) {
        throw new AppError(404, 'Event not found');
    }

    return result;
};

// update Event

const updateEvent = async (payload: IUpdateEventPayload, id: number, organizerId: number) => {
    const result = await eventRepository.updateEvent(payload, id, organizerId);

    if (result.status === 'not_found') {
        throw new AppError(404, 'Event not found');
    }

    if (result.status === 'forbidden') {
        throw new AppError(403, 'You do not have permission to update this event');
    }

    if (result.status === 'insufficient_seats') {
        throw new AppError(400, 'Total seats cannot be less than confirmed tickets sold');
    }

    return result.data;
};


export const eventService = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent
};
