import express from "express";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

import cors from "cors";
import connectingWhatsAppRouter from "./src/Modules/connecting_whatsapp/connecting-whatsapp-route.js";
import userRouter from "./src/Modules/User/user-route.js";
import AdminRouter from './src/Modules/Admin/Admin-route.js'
import connectDB from "./DB/dbConnection.js";
import WebHookRouter from "./src/Modules/Webhook/Webhook-route.js";
import campaignRouter from './src/Modules/Campiagn/Campiagn-route.js'
import TemplateRouter from './src/Modules/Template/template-route.js'
import plansRouter from './src/Modules/Pricing-Plans/Pricing-Plans-route.js'
import paymentRouter from './src/Modules/Payment/Payment-route.js'
dotenv.config({ path: "./config/dev.config.env" });

const app = express();

app.use(bodyParser.json());

app.options(/.*/, cors());
// app.use(cors({
//   origin: ['https://chatbotdemo.digipresence.net','https://localhost:5173'],
//   methods: ['GET', 'POST'],
//   allowedHeaders: ['Content-Type']
// }));
app.use(
  cors({
    origin: ["https://chatbotdemo.digipresence.net","https://localhost:5173"],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);


app.use("/admin", AdminRouter)
app.use('/campiagn',campaignRouter)
app.use('/template',TemplateRouter)
app.use("/DigiDemo", WebHookRouter);
app.use("/User", userRouter);
app.use('/Plans', plansRouter)
app.use('/api/payment',paymentRouter)
app.use("/", connectingWhatsAppRouter);

// === Serve frontend files ===
const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);
app.use(express.static(path.join(dirname, "../frontend/dist")));
//.*
app.get(/.*/, (_, res) => {
  res.sendFile(path.join(dirname, "../frontend/dist/index.html"));
});

// === HTTPS certificate and key ===

// const httpsOptions = {
//   key: fs.readFileSync(path.join(dirname, "key.pem")),
//   cert: fs.readFileSync(path.join(dirname, "cert.pem")),
//   requestCert: false,
//   rejectUnauthorized: false,
// };

console.log("connection database url", process.env.DB_CONNECTION_URL);
connectDB(process.env.DB_CONNECTION_URL);

// https.createServer(httpsOptions, app).listen(process.env.PORT, () => {
//   console.log(`HTTPS server running on https://localhost:${process.env.PORT}`);
// });

app.listen(process.env.PORT, "0.0.0.0", () => {
  console.log(`Node.js running on http://0.0.0.0:${process.env.PORT}`);
});
