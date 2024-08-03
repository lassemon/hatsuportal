import app from './app'
import swaggerUI from 'swagger-ui-express'
import path from 'path'

const port = process.env.PORT || 8080

// Wait for tsyringeContainer initialization before starting server
;(async () => {
  if (process.env.NODE_ENV !== 'prod') {
    console.log(`Setting up swagger documentation to http://localhost:${port}/docs/`)
    const swaggerDocument = require('../build/swagger.json')
    app.use('/docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument))
  }

  // Catch-all: return the SPA shell for any route not handled by the API.
  // Must be after RegisterRoutes so API routes take priority.
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/build', 'index.html'))
  })

  app.listen(port, () => console.log(`App listening on port ${port}`))
})()
