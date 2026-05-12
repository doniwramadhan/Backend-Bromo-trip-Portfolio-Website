function isDatabaseUnavailable(err) {
  return err?.message?.includes("Can't reach database server") || err?.code === "P1001";
}

function sendPrismaError(res, err) {
  const status = isDatabaseUnavailable(err) ? 503 : 500;
  const payload = {
    error: err.message,
  };
  if (status === 503) {
    payload.hint = "Database tidak tersedia. Pastikan service database aktif dan NEON tidak sleeping.";
  }
  return res.status(status).json(payload);
}

module.exports = { sendPrismaError, isDatabaseUnavailable };
