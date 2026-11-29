import type { Request, Response } from 'express';
import AppError from '../../utils/AppError';
import { sendResponse } from '../../utils/sendResponse';
import { eventService } from './event.service';

// create event
const createEvent = async (req: Request, res: Response) => {
    const result = await eventService.createEvent(req.body, req.user!.id);

    sendResponse(res, {
        statusCode: 201,
        message: 'Event created successfully',
        data: result
    });
};

// get all events
const getAllEvents = async (req: Request, res: Response) => {
    const search = req.query.search as string | undefined;

    const result = await eventService.getAllEvents(search);

    sendResponse(res, {
        statusCode: 200,
        message: 'Events retrieved successfully',
        data: result
    });
};

// get event by id
const getEventById = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, 'Invalid event ID');
    }

    const result = await eventService.getEventById(id);

    sendResponse(res, {
        statusCode: 200,
        message: 'Event retrieved successfully',
        data: result
    });
};

// update event
const updateEvent = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, 'Invalid event ID');
    }

    const result = await eventService.updateEvent(req.body, id, req.user!.id);

    sendResponse(res, {
        statusCode: 200,
        message: 'Event updated successfully',
        data: result
    });
};

// delete event

const deleteEvent = async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        throw new AppError(400, 'Invalid event ID');
    }

    await eventService.deleteEvent(id, req.user!.id);

    sendResponse(res, {
        statusCode: 200,
        message: 'Event deleted successfully',
        data: null
    });
};

export const eventController = {
    createEvent,
    getAllEvents,
    getEventById,
    updateEvent,
    deleteEvent
};
