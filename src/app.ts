import express from 'express';
import routes from './routes';
import { requestLogger } from './middlewares/requestLogger';
import './workers/anomaly.worker';
import './workers/silent.worker';
import './workers/escalation.worker';

const app = express();

app.use(express.json());
app.use(requestLogger);
app.use(routes);

export default app;