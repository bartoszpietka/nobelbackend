require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { connectDB } = require('./db')

const apiRoutes = require('./routes/api')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api', apiRoutes);

// podstawowy endpoint
app.get('/', (req, res) => {
  res.send('jesteś w /, spróbuj /api/laureates')
})

const PORT = process.env.PORT

async function startServer() {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`✅ server.js: Serwer działa na porcie ${PORT}`)
    })
  } catch (error) {
    console.error('❌ server.js: Błąd uruchamiania serwera:', error)
  }
}

startServer()