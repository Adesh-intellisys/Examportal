const app = require('./app');
const { PORT } = require('./config/env');

app.listen(PORT, () => {
  console.log(`ExamPortal API listening on http://localhost:${PORT}`);
});
