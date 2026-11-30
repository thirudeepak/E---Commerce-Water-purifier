/**
 * Joi Schema Validation Middleware
 * Validates req.body, req.query, or req.params against a Joi schema.
 *
 * @param {import('joi').Schema} schema - Joi schema object
 * @param {'body'|'query'|'params'} source - Property to validate
 */
export function validate(schema, source = 'body') {
  return (req, res, next) => {
    const dataToValidate = req[source];
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const details = error.details.map((detail) => ({
        message: detail.message.replace(/['"]/g, ''),
        path: detail.path.join('.')
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: details
      });
    }

    // Replace request data with sanitized/validated data
    req[source] = value;
    next();
  };
}
