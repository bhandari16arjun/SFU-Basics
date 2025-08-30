let socket=null
let device=null
let localStream=null
let producerTransport=null

const initConnect = () => {
    // Initialize connection
    socket = io("https://localhost:3006");
    connectButton.innerHTML="Connecting...";
    connectButton.disabled=true;
    //console.log("Initializing connection...");
    addSocketListeners();
}

const deviceSetup=async()=>{                                   
   // console.log(mediasoupClient);
   device=new mediasoupClient.Device();
   const routerRtpCapabilities=await socket.emitWithAck("getRtpCap");
   await device.load({routerRtpCapabilities});
  // console.log(device.loaded);
  deviceButton.disabled=true;
  createProdButton.disabled=false;
}

const createProducer=async()=>{



  //console.log("Create Transport");
  try{
    
    localStream=await navigator.mediaDevices.getUserMedia({
    audio:true,
    video:true
   });
    localVideo.srcObject=localStream; 
  }catch(err){
     console.log("GUM error",err);
  }
  const data=await socket.emitWithAck('create-producer-transport');
  console.log(data);
  

}


function addSocketListeners() {
    socket.on("connect", () => {
        connectButton.innerHTML="Connected";
        deviceButton.disabled=false;
    });

   
}