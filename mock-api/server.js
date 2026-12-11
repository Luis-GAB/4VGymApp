const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.use('/activity-types', require('./routes/activity-types'));
app.use('/monitors', require('./routes/monitors'));
app.use('/activities', require('./routes/activities'));

app.get('/', (req, res) => {
  res.send('Mock API corriendo dentro del proyecto Angular 🚀');
});

app.listen(PORT, () => {
  console.log(`Mock API levantada en http://localhost:${PORT}`);
});
