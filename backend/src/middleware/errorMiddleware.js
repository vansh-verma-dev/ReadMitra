 const errorHandler = (err, req, res, next) => {
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message;

  if (err.statusCode) status = err.statusCode;

  if (err.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "Image must be smaller than 5 MB";
  }

  res.status(status).json({
    message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
  });
};

export default errorHandler;