import app from './app.js'

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`Ledgr API listening on http://localhost:${PORT}`)
  console.log(`API docs → http://localhost:${PORT}/v1/docs`)
})
