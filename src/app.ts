import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';
import router from './routes';
import { errorHandler } from './common/errors';

const app = express();

app.use(cors());
app.use(express.json());

// Swagger UI — served at /api-docs
// Use process.cwd() so the path works in both ts-node (tests/dev) and compiled dist/
const swaggerPath = path.join(process.cwd(), 'swagger.yaml');
const swaggerDoc = YAML.load(swaggerPath);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.use('/', router);

app.use(errorHandler);

export default app;
