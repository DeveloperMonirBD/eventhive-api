import type { Request, Response } from 'express';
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

export const eventController = {
    createEvent,
    getAllEvents
};
