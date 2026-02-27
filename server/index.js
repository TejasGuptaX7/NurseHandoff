const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use("/api/patients", require("./routes/patients"));
app.use("/api/handoffs", require("./routes/handoffs"));

app.listen(3001, () => console.log("server running on 3001"));