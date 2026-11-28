import AppError from '../../utils/AppError';
import type { ICreateEventPayload } from './event.interface';
import { eventRepository } from './event.repository';

// create event
const createEvent = async (payload: ICreateEventPayload, organizerId: number) => {
    const result = await eventRepository.createEvent(payload, organizerId);
    return result
};

// get all events
const getAllEvents = async (search?: string) => { 
    const result = await eventRepository.getAllEvents(search);

    return result
}

// get event by id
const getEventById = async (id: number) => { 
    const result = await eventRepository.getEventById(id);

    if (!result) { 
        throw new AppError(404, 'Event not found');
    }

    return result;
}


export const eventService = {
    createEvent,
    getAllEvents,
    getEventById
};