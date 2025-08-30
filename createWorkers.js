const os = require("os");
const mediasoup = require("mediasoup");
const config = require("./config/config.js");

const totalThreads = os.cpus().length;

const createWorkers = async () => {
  const workers = [];

  for (let i = 0; i < totalThreads; i++) {
    const worker = await mediasoup.createWorker({
      rtcMinPort: config.workerSetting.rtcMinPort,
      rtcMaxPort: config.workerSetting.rtcMaxPort,
      logLevel: config.workerSetting.logLevel,
      logTags: config.workerSetting.logTags,
    });

    worker.on("died", () => {
      console.error("❌ Mediasoup worker died, exiting in 2 seconds...");
      setTimeout(() => process.exit(1), 2000);
    });

    workers.push(worker);
  }

  return workers;
};

module.exports = createWorkers;
