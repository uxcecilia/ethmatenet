import app from './src/config/express.js';
import api from './src/routes/api.js';
import { connectDB } from './src/services/db.js';

await connectDB();

const PORT = process.env.PORT || 3000;

app.use('/api', api);
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
