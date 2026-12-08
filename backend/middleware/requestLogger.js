export default function requestLogger(req, res, next) {
  const startTime = Date.now()
  const requestPath = req.originalUrl.split('?')[0]

  res.on('finish', () => {
    const durationMs = Date.now() - startTime
    console.log(
      `[${req.method}] [${requestPath}] [${res.statusCode}] [${durationMs} ms]`
    )
  })

  next()
}
