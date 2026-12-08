// Reads the settings from the .env file. The server stops with a clear message if one is missing.
function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name} in the .env file.`);
    process.exit(1);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: required("DATABASE_URL"),
  jwtSecret: required("JWT_SECRET"),
  // The website addresses that may call this server. Separate several with commas.
  frontendOrigins: (process.env.FRONTEND_ORIGIN ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim()),
};
