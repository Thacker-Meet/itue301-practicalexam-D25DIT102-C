export default function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err)
  }

  // Invalid JSON syntax in request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
    })
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((item) => item.message)
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed',
      errors,
    })
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const duplicateField = err.keyPattern ? Object.keys(err.keyPattern)[0] : ''
    const message =
      duplicateField === 'email'
        ? 'Email is already registered'
        : 'Duplicate resource already exists'

    return res.status(409).json({
      success: false,
      message,
    })
  }

  // Mongoose invalid ObjectId CastError
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
    })
  }

  console.error('Unexpected server error:', err)

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  })
}
