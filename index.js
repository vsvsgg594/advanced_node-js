import express from "express";
import os from "os";
import cluster from "cluster";

const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
    res.send(`Handled by Worker PID: ${process.pid}`);
});

const numOfCpu = os.cpus().length;

if (cluster.isPrimary) {
    console.log(`Primary process PID: ${process.pid}`);

    for (let i = 0; i < numOfCpu; i++) {
        cluster.fork();
    }

    cluster.on("exit", (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died. Starting new worker...`);
        cluster.fork();
    });

} else {
    app.listen(PORT, () => {
        console.log(`Worker server running PID: ${process.pid}`);
    });
}
