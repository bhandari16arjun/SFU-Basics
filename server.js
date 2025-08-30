const fs=require("fs");
const https=require("https");


const express=require("express");
const app=express();


app.use(express.static("public"));


const key=fs.readFileSync("./config/create-cert-key.pem");
const cert=fs.readFileSync("./config/create-cert.pem");
const options={key,cert};
const httpsServer=https.createServer(options,app);

const config=require("./config/config.js");

const createWorkers=require("./createWorkers.js");


const mediasoup=require("mediasoup");
const socketio=require("socket.io");

let workers=null;
let router=null;

const initMediaSoup=async()=>{
    workers=await createWorkers();
    router=await workers[0].createRouter({
        mediaCodecs:config.routerMediaCodecs
    })
}

initMediaSoup();



const io=socketio(httpsServer,
    {
        cors:[`https://localhost:${config.port}`]
    }
);

io.on("connect",socket=>{
    let thisClientProducerTransport=null;
    socket.on('getRtpCap',ack=>{
        const rtpCapabilities=router.rtpCapabilities;
        ack(rtpCapabilities);
    });

    socket.on("create-producer-transport",async ack=>{
          thisClientProducerTransport=await router.createWebRtcTransport({
            enableUdp:true,
            enableUdp:true,
            preferUdp:true,
            listenInfos:[
                {
                    protocol:"udp",
                    ip:"127.0.0.1"
                },
                {
                    protocol:"tcp",
                    ip:"127.0.0.1"
                }
            ]
          });
          const clientTransportParams={
            id:thisClientProducerTransport.id,
            iceParameters:thisClientProducerTransport.iceParameters,
            iceCandidates:thisClientProducerTransport.iceCandidates,
            dtlsParameters:thisClientProducerTransport.dtlsParameters
          }
        
          ack(clientTransportParams);

    });
})


httpsServer.listen(config.port);