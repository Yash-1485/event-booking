import type { NextFunction, Request, Response } from 'express';
import { EventService } from '../services/event.service.js';
import type { ListEventsQuery } from '../types/event.types.js';
import { sendSuccessResponse } from '../utils/response.js';

export class EventController {
    constructor(private readonly eventService: EventService) {}

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const event = await this.eventService.createEvent(req.body);
            sendSuccessResponse(res, 201, { event }, 'Event created successfully');
        } catch (err) {
            next(err);
        }
    };

    list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.eventService.listEvents(req.query as ListEventsQuery);
            sendSuccessResponse(res, 200, result);
        } catch (err) {
            next(err);
        }
    };

    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const event = await this.eventService.getEventById(req.params.id as string);
            sendSuccessResponse(res, 200, { event });
        } catch (err) {
            next(err);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const event = await this.eventService.updateEvent(req.params.id as string, req.body);
            sendSuccessResponse(res, 200, { event }, 'Event updated successfully');
        } catch (err) {
            next(err);
        }
    };

    remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.eventService.deleteEvent(req.params.id as string);
            sendSuccessResponse(res, 200, null, 'Event deleted successfully');
        } catch (err) {
            next(err);
        }
    };
}
