import cookieParser from 'cookie-parser';
import cors from 'cors';
import type { Application, Request, Response } from 'express';
import express from 'express';
import globalErrorHandler from './middleware/globalErrorHandler';
import { authRoute } from './modules/auth/auth.route';
import { eventRoute } from './modules/event/event.route';
import { bookingRoute } from './modules/booking/booking.route';

const app: Application = express();

const corsOptions = {
    origin: 'http://localhost:3000',
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
    res.send('Hello World!');
});

app.use('/api/v1/auth', authRoute);
app.use('/api/v1/events', eventRoute);
app.use('/api/v1/bookings', bookingRoute);

// 404 handler
app.use((req: Request, res: Response) => {
    res.status(404).json({
        success: false,
        message: 'Api route not found !!'
    });
});

// Global Error Handler
app.use(globalErrorHandler);


export default app;