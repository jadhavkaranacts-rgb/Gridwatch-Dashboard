import express from 'express';
import routes from './routes';
import { requestLogger } from './middlewares/requestLogger';
import './workers/anomaly.worker';
import './workers/silent.worker';
import './workers/escalation.worker';
import cors from "cors";


const app = express();
app.use(cors({
  origin: "http://localhost:5173",
}));

app.use(express.json());
app.use(requestLogger);
app.use(routes);

export default app;