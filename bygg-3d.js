/* 3D-vyn för Bygg ditt fönster. Laddas lazy av bygg.js efter three.js. */
if(window.THREE){
const canvas=document.getElementById('threeCanvas');
const colors=[0xf7f7f2,0x174f3d,0x6f8b9a,0x8f3327,0x202b26];
let state=window.__morinState||{product:'Fönster',construction:'1+1',innerSprojs:'Nej',width:1200,height:1400,lufter:2,sprojs:'2:1',sprojsTop:'Inga',color:1,twoColor:'Ja',rombSize:100,brostning:900,doorType:'Enkeldörr',hinge:'Vänster',linolja:'Ja',rombGlass:'Rött',ncsOut:{s:54,c:33,h:325},ncsIn:{s:5,c:2,h:0},glass:'Energiglas',glassOut:'Restoverglas',glassIn:'Energiglas',windowType:'Vanligt',tvarpost:1200};
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});}
catch(e){if(window.__morinThreeFailed)window.__morinThreeFailed();throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(38,1,.1,100);
let theta=2.72,phi=1.12,radius=4.8,spin=false,dragging=false,lastX=0,lastY=0,openDeg=0;const camTarget=new THREE.Vector3(0,0,0);let closeUp=false;
scene.add(new THREE.HemisphereLight(0xfff3e0,0x93a894,.72));
const sun=new THREE.DirectionalLight(0xffedd6,1.02);sun.position.set(3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-0.0004;sun.shadow.normalBias=.015;scene.add(sun);
const fill=new THREE.DirectionalLight(0xdfe8ee,.28);fill.position.set(-4,2,-3);scene.add(fill);
const ground=new THREE.Mesh(new THREE.CircleGeometry(2.6,64),new THREE.ShadowMaterial({opacity:.18}));
ground.rotation.x=-Math.PI/2;ground.position.y=-1.55;ground.receiveShadow=true;scene.add(ground);
let model=null;
function box(w,h,d,mat,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m;}
const PROFILES={"TKFU-tvärpost":{"source":"tkfu11","bounds":[0.0,13.277,115.0,70.277],"loops":[[[1.0,25.777],[74.5,25.777],[74.5,31.777],[77.5,31.777],[77.5,25.777],[80.0,25.777],[80.0,14.777],[80.073,14.313],[80.286,13.895],[80.618,13.563],[81.036,13.35],[81.5,13.277],[106.017,13.277],[106.31,13.321],[106.578,13.449],[106.796,13.649],[106.946,13.905],[107.014,14.194],[107.255,15.266],[107.779,16.233],[108.547,17.02],[109.5,17.569],[110.518,18.169],[111.317,19.041],[111.825,20.108],[112.0,21.277],[114.0,21.277],[114.309,21.326],[114.588,21.468],[114.809,21.689],[114.951,21.968],[115.0,22.277],[115.0,61.277],[114.951,61.586],[114.809,61.865],[114.588,62.086],[114.309,62.228],[114.0,62.277],[112.0,62.277],[111.825,63.446],[111.317,64.513],[110.518,65.385],[109.5,65.985],[108.547,66.534],[107.779,67.321],[107.255,68.287],[107.014,69.36],[106.946,69.649],[106.796,69.904],[106.578,70.105],[106.31,70.233],[106.017,70.277],[81.5,70.277],[81.036,70.204],[80.618,69.99],[80.286,69.659],[80.073,69.24],[80.0,68.777],[80.0,57.777],[77.5,57.777],[77.5,51.777],[74.5,51.777],[74.5,57.777],[55.5,57.777],[55.036,57.704],[54.618,57.49],[54.286,57.159],[54.073,56.74],[54.0,56.277],[54.0,54.777],[0.913,50.132],[0.625,50.063],[0.371,49.913],[0.171,49.695],[0.044,49.429],[0.0,49.136],[0.0,26.777],[0.049,26.468],[0.191,26.189],[0.412,25.968],[0.691,25.826],[1.0,25.777]]],"loopAreas":[4135.6]},"TKFU-karmsida":{"bounds":[0.0,-0.0,42.0,115.0],"loops":[[[42.0,81.0],[42.0,106.017],[41.956,106.31],[41.828,106.578],[41.627,106.796],[41.372,106.946],[41.083,107.014],[40.01,107.255],[39.044,107.779],[38.257,108.547],[37.708,109.5],[37.108,110.518],[36.236,111.317],[35.169,111.825],[34.0,112.0],[34.0,114.0],[33.951,114.309],[33.809,114.588],[33.588,114.809],[33.309,114.951],[33.0,115.0],[1.0,115.0],[0.691,114.951],[0.412,114.809],[0.191,114.588],[0.049,114.309],[0.0,114.0],[0.0,1.0],[0.049,0.691],[0.191,0.412],[0.412,0.191],[0.691,0.049],[1.0,-0.0],[22.085,-0.0],[22.377,0.044],[22.644,0.171],[22.862,0.371],[23.012,0.625],[23.081,0.913],[25.808,32.087],[25.79,32.382],[25.687,32.659],[25.507,32.894],[25.266,33.065],[24.986,33.159],[22.385,33.618],[22.245,33.665],[22.124,33.75],[22.034,33.868],[21.983,34.006],[21.974,34.154],[22.68,42.228],[22.725,42.396],[22.825,42.538],[22.967,42.638],[23.135,42.683],[25.927,42.927],[26.262,43.017],[26.547,43.216],[26.746,43.5],[26.836,43.836],[29.519,74.5],[24.0,74.5],[24.0,77.5],[29.781,77.5],[30.0,80.0],[41.0,80.0],[41.309,80.049],[41.588,80.191],[41.809,80.412],[41.951,80.691],[42.0,81.0]]]},"TKFU-överkarm":{"bounds":[0.0,-0.0,115.0,42.0],"loops":[[[115.0,41.0],[115.0,9.0],[114.951,8.691],[114.809,8.412],[114.588,8.191],[114.309,8.049],[114.0,8.0],[112.0,8.0],[111.825,6.831],[111.317,5.764],[110.518,4.892],[109.5,4.292],[108.547,3.743],[107.779,2.956],[107.255,1.99],[107.014,0.917],[106.946,0.628],[106.796,0.373],[106.578,0.172],[106.31,0.044],[106.017,-0.0],[81.5,0.0],[81.036,0.073],[80.618,0.286],[80.286,0.618],[80.073,1.036],[80.0,1.5],[80.0,12],[77.5,12],[77.5,18],[74.5,18],[74.5,12],[1.0,12.0],[0.691,12.049],[0.412,12.191],[0.191,12.412],[0.049,12.691],[0.0,13.0],[0.0,41.0],[0.049,41.309],[0.191,41.588],[0.412,41.809],[0.691,41.951],[1.0,42.0],[114.0,42.0],[114.309,41.951],[114.588,41.809],[114.809,41.588],[114.951,41.309],[115.0,41.0]]]},"TKFU-underkarm-tröskel":{"bounds":[0.0,0.0,115.0,42.0],"loops":[[[54.0,29.0],[54.0,27.0],[0.913,22.355],[0.625,22.286],[0.371,22.136],[0.171,21.918],[0.044,21.652],[0.0,21.359],[0.0,15.0],[6.0,15.0],[6.0,13.0],[0.0,13.0],[0.0,1.0],[0.049,0.691],[0.191,0.412],[0.412,0.191],[0.691,0.049],[1.0,0.0],[114.0,0.0],[114.309,0.049],[114.588,0.191],[114.809,0.412],[114.951,0.691],[115.0,1.0],[115.0,33.0],[114.951,33.309],[114.809,33.588],[114.588,33.809],[114.309,33.951],[114.0,34.0],[112.0,34.0],[111.825,35.169],[111.317,36.236],[110.518,37.108],[109.5,37.708],[108.547,38.257],[107.779,39.044],[107.255,40.01],[107.014,41.083],[106.946,41.372],[106.796,41.627],[106.578,41.828],[106.31,41.956],[106.017,42.0],[81.0,42.0],[80.691,41.951],[80.412,41.809],[80.191,41.588],[80.049,41.309],[80.0,41.0],[80.0,30.0],[77.5,30.0],[77.5,24.0],[74.5,24.0],[74.5,30.0],[55.0,30.0],[54.691,29.951],[54.412,29.809],[54.191,29.588],[54.049,29.309],[54.0,29.0]]]},"TKFU-YB-sida":{"bounds":[0.004,0,49.091,32.0],"loops":[[[48.091,13.0],[39.091,13.0],[38.792,0.975],[38.737,0.672],[38.592,0.4],[38.372,0.185],[38.097,0.047],[37.792,0],[1.0,0.0],[0.674,0.054],[0.384,0.212],[0.161,0.455],[0.03,0.758],[0.004,1.087],[2.358,28.0],[6.358,32.0],[40.091,32.0],[40.4,31.951],[40.679,31.809],[40.9,31.588],[41.042,31.309],[41.091,31.0],[41.091,29.0],[42.26,28.825],[43.327,28.317],[44.199,27.518],[44.799,26.5],[45.348,25.547],[46.135,24.779],[47.102,24.255],[48.175,24.014],[48.463,23.946],[48.719,23.796],[48.919,23.578],[49.047,23.31],[49.091,23.017],[49.091,14.0],[49.042,13.691],[48.9,13.412],[48.679,13.191],[48.4,13.049],[48.091,13.0]]]},"TKFU-IB-sida":{"bounds":[0.0,-0.001,45.0,42.39],"loops":[[[8.587,0.0],[8.278,0.049],[7.999,0.191],[7.778,0.412],[7.636,0.691],[7.587,1.0],[7.587,7.5],[0.0,7.5],[2.938,41.477],[3.008,41.767],[3.16,42.023],[3.381,42.223],[3.652,42.35],[3.947,42.39],[36.0,42.0],[36.309,41.951],[36.588,41.809],[36.809,41.588],[36.951,41.309],[37.0,41.0],[37.0,39.0],[38.169,38.825],[39.236,38.317],[40.108,37.518],[40.708,36.5],[41.257,35.547],[42.044,34.779],[43.01,34.255],[44.083,34.014],[44.372,33.946],[44.627,33.796],[44.828,33.578],[44.956,33.31],[45.0,33.017],[45.0,32.0],[44.951,31.691],[44.809,31.412],[44.588,31.191],[44.309,31.049],[44.0,31.0],[30.0,31.0],[30.0,1.008],[29.953,0.697],[29.812,0.415],[29.591,0.192],[29.311,0.048],[29.0,-0.001],[8.587,-0.001]]]},"TKFU-YB-tappst":{"bounds":[0.0,0.0,32.0,45.0],"loops":[[[1.5,35.0],[1.036,34.927],[0.618,34.714],[0.286,34.382],[0.073,33.964],[0.0,33.5],[0,2],[0.098,1.382],[0.382,0.824],[0.824,0.382],[1.382,0.098],[2.0,0.0],[12.5,0],[12.653,0.868],[13.087,2.199],[13.872,3.358],[14.949,4.253],[16.231,4.815],[17.618,5.0],[18.5,0.0],[30,0.0],[30.618,0.098],[31.176,0.382],[31.618,0.824],[31.902,1.382],[32.0,2.0],[32,36.0],[31.951,36.309],[31.809,36.588],[31.588,36.809],[31.309,36.951],[31.0,37.0],[29,37.0],[28.825,38.169],[28.317,39.236],[27.518,40.108],[26.5,40.708],[25.547,41.257],[24.779,42.044],[24.255,43.01],[24.014,44.083],[23.946,44.372],[23.796,44.627],[23.578,44.828],[23.31,44.956],[23.017,45.0],[13.5,45],[13,44.5],[13,35],[1.5,35]]]},"TKFU-IB-tappst":{"bounds":[-0.0,-0.0,42.0,45.0],"loops":[[[31.5,-0.0],[33.017,-0.0],[33.31,0.044],[33.578,0.172],[33.796,0.373],[33.946,0.628],[34.014,0.917],[34.255,1.99],[34.779,2.956],[35.547,3.743],[36.5,4.292],[37.518,4.892],[38.317,5.764],[38.825,6.831],[39.0,8.0],[41.0,8.0],[41.309,8.049],[41.588,8.191],[41.809,8.412],[41.951,8.691],[42.0,9.0],[42,44.0],[41.951,44.309],[41.809,44.588],[41.588,44.809],[41.309,44.951],[41.0,45.0],[1.0,45.0],[0.691,44.951],[0.412,44.809],[0.191,44.588],[0.049,44.309],[-0.0,44.0],[0.0,16.0],[0.049,15.691],[0.191,15.412],[0.412,15.191],[0.691,15.049],[1.0,15.0],[31.0,15.0],[31.0,0.5],[31.5,-0.0]]]},"TKFU-mittpost":{"bounds":[-0.0,0,57.0,115.0],"loops":[[[37.085,0],[19.915,0.0],[19.623,0.044],[19.356,0.171],[19.138,0.371],[18.988,0.625],[18.919,0.913],[16.192,32.087],[16.21,32.382],[16.313,32.659],[16.493,32.894],[16.734,33.065],[17.014,33.159],[19.615,33.618],[19.755,33.665],[19.876,33.75],[19.966,33.868],[20.017,34.006],[20.026,34.154],[19.32,42.228],[19.275,42.396],[19.175,42.538],[19.033,42.638],[18.865,42.683],[16.073,42.927],[15.738,43.017],[15.453,43.216],[15.254,43.5],[15.164,43.836],[12.481,74.5],[18.0,74.5],[18.0,77.5],[12.219,77.5],[12.0,80.0],[1.5,80.0],[1.036,80.073],[0.618,80.286],[0.286,80.618],[0.073,81.036],[0.0,81.5],[-0.0,106.017],[0.044,106.31],[0.172,106.578],[0.373,106.796],[0.628,106.946],[0.917,107.014],[1.99,107.255],[2.956,107.779],[3.743,108.547],[4.292,109.5],[4.892,110.518],[5.764,111.317],[6.831,111.825],[8.0,112.0],[8.0,114.0],[8.049,114.309],[8.191,114.588],[8.412,114.809],[8.691,114.951],[9.0,115.0],[48.0,115.0],[48.309,114.951],[48.588,114.809],[48.809,114.588],[48.951,114.309],[49.0,114.0],[49.0,112.0],[50.169,111.825],[51.236,111.317],[52.108,110.518],[52.708,109.5],[53.257,108.547],[54.044,107.779],[55.01,107.255],[56.083,107.014],[56.372,106.946],[56.627,106.796],[56.828,106.578],[56.956,106.31],[57.0,106.017],[57.0,81.5],[56.927,81.036],[56.714,80.618],[56.382,80.286],[55.964,80.073],[55.5,80.0],[45.0,80.0],[44.781,77.5],[39.0,77.5],[39.0,74.5],[44.519,74.5],[41.836,43.836],[41.746,43.5],[41.547,43.216],[41.262,43.017],[40.927,42.927],[38.135,42.683],[37.967,42.638],[37.825,42.538],[37.725,42.396],[37.68,42.228],[36.974,34.154],[36.983,34.006],[37.034,33.868],[37.124,33.75],[37.245,33.665],[37.385,33.618],[39.986,33.159],[40.266,33.065],[40.507,32.894],[40.687,32.659],[40.79,32.382],[40.808,32.087],[38.081,0.913],[38.012,0.625],[37.862,0.371],[37.644,0.171],[37.377,0.044],[37.085,0.0]]]},"Spröjs-32x26":{"bounds":[0,-0.0,32,26.0],"loops":[[[1.5,16.0],[1.036,15.927],[0.618,15.714],[0.286,15.382],[0.073,14.964],[0,14.5],[0,11.5],[0.073,11.036],[0.286,10.618],[0.618,10.286],[1.036,10.073],[1.5,10.0],[13,10.0],[13,0.5],[13.5,-0.0],[23.017,0],[23.31,0.044],[23.578,0.172],[23.796,0.373],[23.946,0.628],[24.014,0.917],[24.255,1.99],[24.779,2.956],[25.547,3.743],[26.5,4.292],[27.518,4.892],[28.317,5.764],[28.825,6.831],[29.0,8.0],[31,8.0],[31.309,8.049],[31.588,8.191],[31.809,8.412],[31.951,8.691],[32.0,9.0],[32,17.0],[31.951,17.309],[31.809,17.588],[31.588,17.809],[31.309,17.951],[31.0,18.0],[29.0,18.0],[28.825,19.169],[28.317,20.236],[27.518,21.108],[26.5,21.708],[25.547,22.257],[24.779,23.044],[24.255,24.01],[24.014,25.083],[23.946,25.372],[23.796,25.627],[23.578,25.828],[23.31,25.956],[23.017,26.0],[13.5,26.0],[13,25.5],[13,16.0],[1.5,16]]]},"Spröjs-24x26":{"bounds":[-0.0,0.0,24.0,26.0],"loops":[[[1.5,16.0],[1.036,15.927],[0.618,15.714],[0.286,15.382],[0.073,14.964],[-0.0,14.5],[-0.0,11.5],[0.073,11.036],[0.286,10.618],[0.618,10.286],[1.036,10.073],[1.5,10.0],[13.0,10.0],[13.0,0.5],[13.5,0.0],[15.017,0.0],[15.31,0.044],[15.578,0.172],[15.796,0.373],[15.946,0.628],[16.014,0.917],[16.255,1.99],[16.779,2.956],[17.547,3.743],[18.5,4.292],[19.518,4.892],[20.317,5.764],[20.825,6.831],[21.0,8.0],[23.0,8.0],[23.309,8.049],[23.588,8.191],[23.809,8.412],[23.951,8.691],[24.0,9.0],[24.0,17.0],[23.951,17.309],[23.809,17.588],[23.588,17.809],[23.309,17.951],[23.0,18.0],[21.0,18.0],[20.825,19.169],[20.317,20.236],[19.518,21.108],[18.5,21.708],[17.547,22.257],[16.779,23.044],[16.255,24.01],[16.014,25.083],[15.946,25.372],[15.796,25.627],[15.578,25.828],[15.31,25.956],[15.017,26.0],[13.5,26.0],[13.0,25.5],[13.0,16.0],[1.5,16.0]]]},"TKDU-YB-sida":{"bounds":[0,-0.004,69.0,32.0],"loops":[[[59.0,0.971],[58.945,0.668],[58.8,0.396],[58.58,0.181],[58.305,0.044],[58.0,-0.004],[1.0,0.0],[0.674,0.054],[0.384,0.212],[0.161,0.455],[0.03,0.758],[0.004,1.087],[2.358,28.0],[6.358,32.0],[60.0,32.0],[60.309,31.951],[60.588,31.809],[60.809,31.588],[60.951,31.309],[61.0,31.0],[61.0,29.0],[62.169,28.825],[63.236,28.317],[64.108,27.518],[64.708,26.5],[65.257,25.547],[66.044,24.779],[67.01,24.255],[68.083,24.014],[68.372,23.946],[68.627,23.796],[68.828,23.578],[68.956,23.31],[69.0,23.017],[69.0,14.0],[68.951,13.691],[68.809,13.412],[68.588,13.191],[68.309,13.049],[68.0,13.0],[59.0,13.0],[58.999,0.971]]]},"TKDU-IB-sida":{"bounds":[0.0,-0.001,65,42.39],"loops":[[[64,31.0],[50.0,31.0],[50.0,1.008],[49.953,0.697],[49.812,0.415],[49.591,0.192],[49.311,0.048],[49.0,-0.001],[8.587,0.0],[8.278,0.049],[7.999,0.191],[7.778,0.412],[7.636,0.691],[7.587,1.0],[7.587,7.5],[0.0,7.5],[2.938,41.477],[3.008,41.767],[3.16,42.023],[3.381,42.223],[3.652,42.35],[3.947,42.39],[56,42.0],[56.309,41.951],[56.588,41.809],[56.809,41.588],[56.951,41.309],[57.0,41.0],[57,39.0],[58.169,38.825],[59.236,38.317],[60.108,37.518],[60.708,36.5],[61.257,35.547],[62.044,34.779],[63.01,34.255],[64.083,34.014],[64.372,33.946],[64.627,33.796],[64.828,33.578],[64.956,33.31],[65.0,33.017],[65,32.0],[64.951,31.691],[64.809,31.412],[64.588,31.191],[64.309,31.049],[64.0,31.0]]]},"TKDU-YB-mellantapp":{"bounds":[-0.0,-0.0,32,55.0],"loops":[[[1.5,45.0],[1.036,44.927],[0.618,44.714],[0.286,44.382],[0.073,43.964],[0,43.5],[0,11.5],[0.073,11.036],[0.286,10.618],[0.618,10.286],[1.036,10.073],[1.5,10.0],[13,10.0],[13,0.5],[13.5,-0.0],[23.017,0],[23.31,0.044],[23.578,0.172],[23.796,0.373],[23.946,0.628],[24.014,0.917],[24.255,1.99],[24.779,2.956],[25.547,3.743],[26.5,4.292],[27.518,4.892],[28.317,5.764],[28.825,6.831],[29.0,8.0],[31,8.0],[31.309,8.049],[31.588,8.191],[31.809,8.412],[31.951,8.691],[32.0,9.0],[32,46],[31.951,46.309],[31.809,46.588],[31.588,46.809],[31.309,46.951],[31.0,47.0],[29.0,47],[28.825,48.169],[28.317,49.236],[27.518,50.108],[26.5,50.708],[25.547,51.257],[24.779,52.044],[24.255,53.01],[24.014,54.083],[23.946,54.372],[23.796,54.627],[23.578,54.828],[23.31,54.956],[23.017,55.0],[13.5,55.0],[13.0,54.5],[13.0,45],[1.5,45.0]]]},"TKDU-IB-mellantapp":{"bounds":[0.0,-0.0,42,55],"loops":[[[1.0,15.0],[31.0,15.0],[31,0.5],[31.5,0],[33.017,-0.0],[33.31,0.044],[33.578,0.172],[33.796,0.373],[33.946,0.628],[34.014,0.917],[34.255,1.99],[34.779,2.956],[35.547,3.743],[36.5,4.292],[37.518,4.892],[38.317,5.764],[38.825,6.831],[39.0,8.0],[41.0,8.0],[41.309,8.049],[41.588,8.191],[41.809,8.412],[41.951,8.691],[42,9.0],[42.0,46.0],[41.951,46.309],[41.809,46.588],[41.588,46.809],[41.309,46.951],[41.0,47.0],[39.0,47.0],[38.825,48.169],[38.317,49.236],[37.518,50.108],[36.5,50.708],[35.547,51.257],[34.779,52.044],[34.255,53.01],[34.014,54.083],[33.946,54.372],[33.796,54.627],[33.578,54.828],[33.31,54.956],[33.017,55.0],[31.5,55],[31.0,54.5],[31.0,40.0],[1.0,40.0],[0.691,39.951],[0.412,39.809],[0.191,39.588],[0.049,39.309],[0.0,39.0],[0.0,16.0],[0.049,15.691],[0.191,15.412],[0.412,15.191],[0.691,15.049],[1.0,15.0]]]},"glaslist-14x20":{"bounds":[-0.0,-0.0,20.0,14.0],"loops":[[[-0.0,3.0],[-0.0,13.0],[1.0,14.0],[20.0,14.0],[20.0,0.5],[19.5,-0.0],[3.0,-0.0],[2.073,0.147],[1.237,0.573],[0.573,1.237],[0.147,2.073],[-0.0,3.0]]]}};
function profileMesh(name,length,mat,opts){
  opts=opts||{};
  const prof=PROFILES[name];if(!prof||!prof.loops.length)return box(.04,length,.04,mat,0,0,0);
  const shape=new THREE.Shape();
  prof.loops.forEach((loop,li)=>{
    const pts=loop.map(p=>{
      let x=p[0]/1000,y=p[1]/1000;
      if(opts.flipDepth)y=-y;
      if(opts.transpose){const t=x;x=y;y=t;}
      if(opts.mirrorX)x=-x;
      if(opts.mirrorY)y=-y;
      return [x,y];
    });
    if(li===0){shape.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>shape.lineTo(p[0],p[1]));shape.closePath();}
    else{const hole=new THREE.Path();hole.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>hole.lineTo(p[0],p[1]));hole.closePath();shape.holes.push(hole);}
  });
  const geo=new THREE.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,curveSegments:6});
  geo.rotateX(Math.PI/2);geo.translate(0,length/2,0);
  const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;
  return mesh;
}
function addProfile(parent,name,length,mat,x,y,z,opts){
  opts=opts||{};const m=profileMesh(name,length,mat,opts);
  if(opts.horizontal)m.rotation.z=-Math.PI/2;
  if(opts.rotZ)m.rotation.z=opts.rotZ;
  if(opts.flipZ)m.rotation.y=Math.PI;
  m.position.set(x,y,z);parent.add(m);return m;
}
function vm280(parent,x,y,z,dir){
  // VM280 efter produkt-/monteringsfoto: ögleskruv i mittpost/karm, flat hasparm
  // tvärs över mötet, droppformad ögla som hänger nedåt på innerbågen, hakplatta bakom.
  const nickel=new THREE.MeshStandardMaterial({color:0xe8edf1,roughness:.28,metalness:.25});
  const dark=new THREE.MeshStandardMaterial({color:0xb4bcc3,roughness:.35,metalness:.25});
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.x=dir;
  // Hakplatta på innerbågens mötesstycke (halvmåneformad, två skruvar)
  const plateShape=new THREE.Shape();
  plateShape.moveTo(-.010,-.026);plateShape.quadraticCurveTo(-.013,0,-.010,.026);
  plateShape.quadraticCurveTo(-.004,.032,.002,.030);plateShape.quadraticCurveTo(.011,.020,.011,0);
  plateShape.quadraticCurveTo(.011,-.020,.002,-.030);plateShape.quadraticCurveTo(-.004,-.032,-.010,-.026);
  const plate=new THREE.Mesh(new THREE.ExtrudeGeometry(plateShape,{depth:.003,bevelEnabled:true,bevelThickness:.0008,bevelSize:.0008,bevelSegments:2,curveSegments:16}),nickel);
  plate.position.z=-.003;plate.castShadow=true;g.add(plate);
  [-0.021,0.021].forEach(dy=>{const screw=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.0022,16),dark);screw.rotation.x=Math.PI/2;screw.position.set(-.001,dy,-.0042);g.add(screw);
    const slot=box(.0042,.0009,.0008,dark,-.001,dy,-.0054);g.add(slot);});
  // T-hake som hasparmen greppar
  const keeperPost=new THREE.Mesh(new THREE.CylinderGeometry(.0032,.0032,.010,14),nickel);
  keeperPost.rotation.x=Math.PI/2;keeperPost.position.set(.002,.014,-.008);g.add(keeperPost);
  g.add(box(.014,.005,.0035,nickel,.002,.014,-.0135));
  // Flat hasparm tvärs över mötet mot ögleskruven (ca 76 mm totalt)
  const barShape=new THREE.Shape();
  barShape.moveTo(-.020,.008);barShape.lineTo(.050,.008);barShape.quadraticCurveTo(.060,.008,.060,.0145);
  barShape.quadraticCurveTo(.060,.021,.050,.021);barShape.lineTo(-.016,.021);
  barShape.quadraticCurveTo(-.022,.021,-.022,.0145);barShape.quadraticCurveTo(-.022,.008,-.020,.008);
  const bar=new THREE.Mesh(new THREE.ExtrudeGeometry(barShape,{depth:.0028,bevelEnabled:true,bevelThickness:.0007,bevelSize:.0007,bevelSegments:2,curveSegments:12}),nickel);
  bar.position.z=-.0165;bar.castShadow=true;g.add(bar);
  // Droppformad ögla som hänger nedåt från leden
  const loopPts=[[.002,.016],[-.006,.002],[-.013,-.018],[-.016,-.042],[-.011,-.064],[0,-.076],[.011,-.064],[.016,-.042],[.013,-.018],[.007,.002],[.004,.016]]
    .map(p=>new THREE.Vector3(p[0],p[1],-.015));
  const loop=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loopPts,true),72,.0023,12,true),nickel);
  loop.castShadow=true;g.add(loop);
  // Lednit + litet vinggrepp bortom leden
  const rivet=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.006,18),dark);
  rivet.rotation.x=Math.PI/2;rivet.position.set(.002,.0145,-.015);g.add(rivet);
  const wing=box(.004,.020,.003,nickel,-.019,.0145,-.015);wing.rotation.z=.5;g.add(wing);
  parent.add(g);return g;
}
function vm280Eye(parent,x,y,z){
  // Ögleskruven sitter fast i mittpost/karm och följer inte bågen när den öppnas
  const nickel=new THREE.MeshStandardMaterial({color:0xe8edf1,roughness:.28,metalness:.25});
  const g=new THREE.Group();g.position.set(x,y,z);
  const shank=new THREE.Mesh(new THREE.CylinderGeometry(.0032,.0032,.016,14),nickel);
  shank.rotation.x=Math.PI/2;shank.position.set(0,.0145,-.006);g.add(shank);
  const eye=new THREE.Mesh(new THREE.TorusGeometry(.0085,.0024,12,28),nickel);
  eye.position.set(0,.0145,-.015);eye.castShadow=true;g.add(eye);
  parent.add(g);return g;
}
function hinge(parent,x,y,z){
  const steel=new THREE.MeshStandardMaterial({color:0xb9c0c6,roughness:.32,metalness:.88});
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.075,20),steel);
  barrel.position.set(x,y,z);barrel.castShadow=true;parent.add(barrel);
  [-0.045,0.045].forEach(dy=>{const cap=new THREE.Mesh(new THREE.SphereGeometry(.010,18,12),steel);cap.position.set(x,y+dy,z);parent.add(cap);});
  parent.add(box(.035,.055,.003,steel,x+.018,y,z-.004));
}
function build(){
  if(model){scene.remove(model);model.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
  model=new THREE.Group();
  const W=Number(state.width)/1000,H=Number(state.height)/1000,lufter=Number(state.lufter);
  const pat=state.sprojs==='none'?[1,1]:state.sprojs.split('x').map(Number),cols=pat[0],rows=pat[1];
  const frameMat=new THREE.MeshStandardMaterial({color:new THREE.Color(state.outHex||'#174f3d'),roughness:.48,metalness:.02});
  const edgeMat=new THREE.MeshStandardMaterial({color:new THREE.Color(state.twoColor==='Ja'?(state.inHex||'#f7f7f2'):(state.outHex||'#174f3d')),roughness:.72,metalness:.02});
  const glassMat=new THREE.MeshPhysicalMaterial({color:state.glassOut==='Restoverglas'?0xd8e6d2:0xbfe3ef,roughness:state.glassOut==='Restoverglas'?.28:.06,metalness:0,transparent:true,opacity:state.glassOut==='Restoverglas'?.36:.30,side:THREE.DoubleSide});
  const innerGlassMat=new THREE.MeshPhysicalMaterial({color:0xcfe4e2,roughness:.08,metalness:0,transparent:true,opacity:.18,side:THREE.DoubleSide});
  const puttyMat=new THREE.MeshStandardMaterial({color:new THREE.Color(state.kittHex||'#e8e2d2'),roughness:.85});
  const isDoor=state.product==='Fönsterdörr';
  // Karm: exact DWG profiles (42 x 115 mm)
  addProfile(model,'TKFU-karmsida',H,frameMat,-W/2,0,-.0575,{});
  addProfile(model,'TKFU-karmsida',H,frameMat,W/2,0,-.0575,{mirrorX:true});
  // Horisontella profiler: transpose+horizontal ger worldY=placering-profil.y
  // och worldZ=placering+profil.x (djup). mirrorX vänder breddaxeln
  // (worldY=placering+profil.y) utan att röra djupet; mirrorY skulle i
  // stället vända djupet och skicka stycket ur liv med bågsidorna.
  // Över-/underkarm med mirrorX: falsläppen på insidan (profil.x 80..115)
  // ligger mot bågen, fals även i karmbotten (tröskelns upphöjda insida).
  addProfile(model,'TKFU-överkarm',W,frameMat,0,H/2-.042,-.0575,{transpose:true,horizontal:true,mirrorX:true});
  addProfile(model,'TKFU-underkarm-tröskel',W,frameMat,0,-H/2,-.0575,{transpose:true,horizontal:true,mirrorX:true});
  // Karmens insida i invändig kulör + släta täcklister över profilspåren
  model.add(box(.040,H,.012,edgeMat,-W/2+.021,0,.052));
  model.add(box(.040,H,.012,edgeMat,W/2-.021,0,.052));
  model.add(box(W,.040,.012,edgeMat,0,H/2-.021,.052));
  model.add(box(W,.040,.012,edgeMat,0,-H/2+.021,.052));
  // Karmsidans falsyta innanför ansatsen (z>+0,0225) i invändig kulör,
  // 2 mm stolt mot öppningen som mittpostfodret nedan.
  model.add(box(.003,H-.084,.035,edgeMat,-W/2+.0425,0,.040));
  model.add(box(.003,H-.084,.035,edgeMat,W/2-.0425,0,.040));
  // Över-/underkarmens falsläpp: insidesytorna i invändig kulör
  // (läppen själv är karmprofilen; fodret ligger bakom innerbågen).
  model.add(box(W-.084,.003,.0375,edgeMat,0,H/2-.0435,.03875));
  model.add(box(W-.084,.003,.0375,edgeMat,0,-H/2+.0435,.03875));
  // Ingen separat falslist: falsen är över-/underkarmprofilens egen
  // insidesläpp (se ovan) och karmsidans/mittpostens falsansats vid
  // z=+0,0225. En list tvärs över öppningen skär genom innerbågen.
  const ft=.042,mull=(isDoor&&lufter===2)?.012:isDoor?.063:.057;
  const isKors=!isDoor&&state.windowType==='Korspost';
  const luftCols=isKors?Math.max(1,Math.round(lufter/2)):lufter;
  const innerW=W-ft*2-(luftCols-1)*mull,luftW=innerW/luftCols;
  const tvarY=isKors?-H/2+Math.max(.45,Math.min(H-.507,(Number(state.tvarpost)||1200)/1000))+.0285:0;
  const rowDefs=isKors?[{bot:-H/2+ft,top:tvarY-.0285},{bot:tvarY+.0285,top:H/2-ft}]:[{bot:-H/2+ft,top:H/2-ft}];
  const cells=[];
  rowDefs.forEach((rd,ri)=>{for(let cix=0;cix<luftCols;cix++)cells.push({col:cix,row:ri,left:-W/2+ft+cix*(luftW+mull),bot:rd.bot,top:rd.top});});
  if(isKors){
    // Liggande tvärpost i karmen (TKFU-tvärpost 115x57 ur ritningen):
    // falsansats vid z=+0,0225 åt båda håll, bågarna stänger mot den.
    addProfile(model,'TKFU-tvärpost',W-ft*2,frameMat,0,tvarY+.0415,-.0575,{transpose:true,horizontal:true});
    model.add(box(W-ft*2,.055,.012,edgeMat,0,tvarY,.052));
    model.add(box(W-ft*2,.003,.035,edgeMat,0,tvarY+.030,.040));
    model.add(box(W-ft*2,.003,.035,edgeMat,0,tvarY-.030,.040));
  }
  cells.forEach(cell=>{
    const l=cell.col,left=cell.left,innerH=cell.top-cell.bot,cellCy=(cell.top+cell.bot)/2;
    const extT=isKors?.012:0,extB=isKors?.012:0,ybH=innerH+extT+extB,ybCy=(extT-extB)/2;
    // Ytterbågen går 12 mm in över falsen på karm-/mittpostsidor
    // (75,5/124 mm siduppbyggnad på ritningen), 6 mm vid pardörrens
    // möte. Innerbågen stannar i falsöppningen. Gångjärnsaxeln läggs
    // i ytterbågens gångjärnskant så bågen svänger fritt utåt.
    const extL=(l===0||!isDoor)?.012:.006, extR=(l===lufter-1||!isDoor)?.012:.006;
    const ybW=luftW+extL+extR, ybCx=(extR-extL)/2;
    const pivot=new THREE.Group();
    const hingeLeft=luftCols===1?(state.hinge!=='Höger'):l<luftCols/2;
    // Gångjärnsaxeln sitter på ytterbågens utsida (z=-52 mm, strax utanför
    // YB-fronten -48), inte mitt i karmen — annars skär bågens gångjärnskant
    // genom karmsidan när den öppnas. Bågen förskjuts lika mycket tillbaka,
    // så stängt läge är exakt som förut.
    pivot.position.set(hingeLeft?left-extL:left+luftW+extR,cellCy,-.052);
    const sash=new THREE.Group();sash.position.x=hingeLeft?luftW/2+extL:-(luftW/2+extR);sash.position.z=.052;pivot.add(sash);
    const ybSide=isDoor?'TKDU-YB-sida':'TKFU-YB-sida';
    const ibSide=isDoor?'TKDU-IB-sida':'TKFU-IB-sida';
    // Ytterbåge (outer sash) with real profile geometry
    addProfile(sash,ybSide,ybH,frameMat,-luftW/2-extL,ybCy,-.048,{});
    addProfile(sash,ybSide,ybH,frameMat,luftW/2+extR,ybCy,-.048,{mirrorX:true});
    addProfile(sash,'TKFU-YB-tappst',ybW,frameMat,ybCx,innerH/2+extT,-.048,{transpose:true,horizontal:true});
    // Bottenstycket speglas i breddaxeln (mirrorX), inte djupet: samma
    // z som sidor/topp, botten i liv med bågsidorna, droppnäsan nedåt.
    addProfile(sash,'TKFU-YB-tappst',ybW,frameMat,ybCx,-innerH/2-extB,-.048,{transpose:true,horizontal:true,mirrorX:true});
    // Innerbåge (coupled inner sash)
    const innerZ=-.013; // 3 mm mellan ytter- och innerbåge (YB bak -16, IB fram -13)
    addProfile(sash,ibSide,innerH,edgeMat,-luftW/2,0,innerZ,{});
    addProfile(sash,ibSide,innerH,edgeMat,luftW/2,0,innerZ,{mirrorX:true});
    // IB-tappstycket har omvänd y-konvention mot YB: profil.y=0 är
    // glas-/listkanten med profilering, y=45 den släta ytterkanten.
    // Topp: mirrorX ger slät ovansida uppåt; botten: utan spegling
    // hamnar släta kanten nedåt och profileringen mot glaset.
    addProfile(sash,'TKFU-IB-tappst',luftW,edgeMat,0,innerH/2-.045,innerZ,{transpose:true,horizontal:true,mirrorX:true});
    addProfile(sash,'TKFU-IB-tappst',luftW,edgeMat,0,-innerH/2+.045,innerZ,{transpose:true,horizontal:true});
    // Glass + putty/glazing bead detail
    const glassW=luftW-.075,glassH=innerH-.075;
    const glassBot=isDoor?(-H/2+(state.brostning||900)/1000):-innerH/2;
    const effH=isDoor?(innerH/2-glassBot):innerH, effY=isDoor?((innerH/2+glassBot)/2):0;
    const glass=new THREE.Mesh(new THREE.BoxGeometry(glassW,glassH,.004),glassMat);glass.position.z=-.032;sash.add(glass);
    const innerGlass=new THREE.Mesh(new THREE.BoxGeometry(glassW,glassH,.004),innerGlassMat);innerGlass.position.z=innerZ+.004;sash.add(innerGlass);
    if(isDoor){[glass,innerGlass].forEach(m=>{m.scale.y=effH/glassH;m.position.y=effY;});}
    if(state.construction==='2+1'){
      const cassette=new THREE.Mesh(new THREE.BoxGeometry(glassW,glassH,.004),innerGlassMat);cassette.position.z=innerZ+.016;if(isDoor){cassette.scale.y=effH/glassH;cassette.position.y=effY;}sash.add(cassette);
      const spacer=new THREE.MeshStandardMaterial({color:0x3b4540,roughness:.45,metalness:.35});
      sash.add(box(glassW,.014,.014,spacer,0,effY+effH/2,-.003));
      sash.add(box(glassW,.014,.014,spacer,0,effY-effH/2,-.003));
      sash.add(box(.014,effH,.014,spacer,-glassW/2,effY,-.003));
      sash.add(box(.014,effH,.014,spacer,glassW/2,effY,-.003));
    }
    // Kittkant runt ytterglaset: smal sträng (~9 mm synlig) mot glaset.
    // Bredare än så läses den som ett extra sidostycke/spröjs i vyn.
    sash.add(box(glassW,.009,.010,puttyMat,0,effY+effH/2-.004,-.038));
    sash.add(box(glassW,.009,.010,puttyMat,0,effY-effH/2+.004,-.038));
    sash.add(box(.009,effH,.010,puttyMat,-glassW/2+.004,effY,-.038));
    sash.add(box(.009,effH,.010,puttyMat,glassW/2-.004,effY,-.038));
    // Spröjsbild per luft, förankrad i bågen. Diagonala spröjs byggs som
    // rena geringade stycken (tjock linje extruderad) så mötena blir täta.
    window.__rombSize=state.rombSize||100;
    const spName=isKors?(cell.row===1?(state.sprojsTop||'Inga'):state.sprojs):state.sprojs;
    const segs=(window.__sprojsSegs?window.__sprojsSegs(spName):[]);
    function diagBar(x1,y1,x2,y2,mat,z,depth){
      const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),w=.026;
      const nx=-dy/len*w/2,ny=dx/len*w/2;
      const sh=new THREE.Shape();
      sh.moveTo(x1+nx,y1+ny);sh.lineTo(x2+nx,y2+ny);sh.lineTo(x2-nx,y2-ny);sh.lineTo(x1-nx,y1-ny);sh.closePath();
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:depth,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1}),mat);
      m.position.z=z;m.castShadow=true;m.receiveShadow=true;sash.add(m);
    }
    if(spName==='romb'&&state.rombGlass&&state.rombGlass!=='Klart'){
      const k=(state.rombSize||100)/100,ry=Math.min(.46,.26*k)*effH,rx=Math.min(.47,.34*k)*luftW;
      const sigCol={'Grönt':0x16a34a,'Gult':0xeab308,'Rött':0xdc2626,'Blått':0x2563eb}[state.rombGlass];
      const dsh=new THREE.Shape();dsh.moveTo(0,effY+ry);dsh.lineTo(rx,effY);dsh.lineTo(0,effY-ry);dsh.lineTo(-rx,effY);dsh.closePath();
      const sig=new THREE.Mesh(new THREE.ExtrudeGeometry(dsh,{depth:.004,bevelEnabled:false}),
        new THREE.MeshStandardMaterial({color:sigCol,roughness:.92,metalness:0,transparent:true,opacity:.94,side:THREE.DoubleSide}));
      sig.position.z=-.028;sash.add(sig);
    }
    segs.forEach(g=>{
      const x1=(g[0]-.5)*luftW,x2=(g[2]-.5)*luftW;
      const y1=effY+(g[1]-.5)*effH,y2=effY+(g[3]-.5)*effH;
      const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy);
      if(len<.01)return;
      const horiz=Math.abs(dy)<.001,vert=Math.abs(dx)<.001;
      if(horiz||vert){
        const mx=(x1+x2)/2,my=(y1+y2)/2;
        addProfile(sash,'Spröjs-32x26',len,frameMat,horiz?mx:mx-.013,horiz?my+.013:my,-.048,{transpose:true,horizontal:horiz});
        if(state.innerSprojs==='Ja')addProfile(sash,'Spröjs-24x26',len,edgeMat,horiz?mx:mx-.013,horiz?my+.013:my,innerZ,{transpose:true,horizontal:horiz});
      }else{
        diagBar(x1,y1,x2,y2,frameMat,-.048,.032);
        if(state.innerSprojs==='Ja')diagBar(x1,y1,x2,y2,edgeMat,innerZ,.024);
      }
    });
    segs.forEach(g=>{
      const x1=(g[0]-.5)*luftW,x2=(g[2]-.5)*luftW;
      const y1=effY+(g[1]-.5)*effH,y2=effY+(g[3]-.5)*effH;
      if(Math.hypot(x2-x1,y2-y1)<.01)return;
      if(Math.abs(x1-x2)<.001||Math.abs(y1-y2)<.001)
        sash.add(box(Math.max(.028,Math.abs(x2-x1)),Math.max(.028,Math.abs(y2-y1)),.008,puttyMat,(x1+x2)/2,(y1+y2)/2,-.036));
      else diagBar(x1,y1,x2,y2,puttyMat,-.04,.008);
    });
    // Utsidans kulör enbart på ytterbågens utsida: insidan av
    // ytterbåge och spröjs bär den invändiga kulören.
    const bz=-.0155;
    sash.add(box(ybW,.07,.002,edgeMat,ybCx,innerH/2+extT-.035,bz));
    sash.add(box(ybW,.07,.002,edgeMat,ybCx,-innerH/2-extB+.035,bz));
    sash.add(box(.07,ybH,.002,edgeMat,-luftW/2-extL+.035,ybCy,bz));
    sash.add(box(.07,ybH,.002,edgeMat,luftW/2+extR-.035,ybCy,bz));
    segs.forEach(g=>{
      const x1=(g[0]-.5)*luftW,x2=(g[2]-.5)*luftW;
      const y1=effY+(g[1]-.5)*effH,y2=effY+(g[3]-.5)*effH;
      if(Math.hypot(x2-x1,y2-y1)<.01)return;
      if(Math.abs(x1-x2)<.001||Math.abs(y1-y2)<.001){
        sash.add(box(Math.max(.030,Math.abs(x2-x1)),Math.max(.030,Math.abs(y2-y1)),.002,edgeMat,(x1+x2)/2,(y1+y2)/2,bz));
      }else diagBar(x1,y1,x2,y2,edgeMat,bz-.001,.002);
    });
    if(isDoor){
      const panelH=Math.max(.08,glassBot+innerH/2-.055),panelY=-innerH/2+panelH/2;
      addProfile(sash,'TKDU-YB-mellantapp',ybW,frameMat,ybCx,-innerH/2+panelH+.055,-.048,{transpose:true,horizontal:true});
      addProfile(sash,'TKDU-IB-mellantapp',luftW,edgeMat,0,-innerH/2+panelH+.055,innerZ,{transpose:true,horizontal:true});
      // Solid träfyllning: utsidan i utsidans kulör, insidan i
      // insidans. Frisen runt spegeln är konstant 45 mm.
      sash.add(box(luftW-.09,panelH-.02,.030,frameMat,0,panelY,-.028));
      sash.add(box(luftW-.09,panelH-.02,.030,edgeMat,0,panelY,.012));
      sash.add(box(luftW-.09-.09,panelH-.02-.09,.008,frameMat,0,panelY,-.045));
      sash.add(box(luftW-.09-.09,panelH-.02-.09,.008,edgeMat,0,panelY,.029));
              }
    pivot.userData.hingeLeft=hingeLeft;
    model.add(pivot);
  });
  if(!isDoor){for(let cix=0;cix<luftCols-1;cix++){
    const mleft=-W/2+ft+cix*(luftW+mull);
    rowDefs.forEach(rd=>{const rh=rd.top-rd.bot,rcy=(rd.top+rd.bot)/2;
      addProfile(model,'TKFU-mittpost',rh,frameMat,mleft+luftW+(mull-.057)/2,rcy,-.0575,{});
      model.add(box(.055,rh,.012,edgeMat,mleft+luftW+mull/2,rcy,.052));
      // Utsidans kulör når bara fram till falsen (som v40/v41).
      model.add(box(.003,rh,.035,edgeMat,mleft+luftW-.0005,rcy,.040));
      model.add(box(.003,rh,.035,edgeMat,mleft+luftW+mull+.0005,rcy,.040));});
  }}
  const scale=(isDoor?2.35:2.75)/Math.max(W,H);model.scale.setScalar(scale);camTarget.y=isDoor?-.28:0;
  scene.add(model);applyOpen();
}

function applyOpen(){
  if(!model)return;
  const rad=THREE.MathUtils.degToRad(openDeg);
  model.children.forEach(child=>{if(child.userData&&'hingeLeft' in child.userData)child.rotation.y=child.userData.hingeLeft?rad:-rad;});
  document.getElementById('openOut').textContent=Math.round(openDeg)+'°';
}
function resize(){
  const r=canvas.getBoundingClientRect(),w=Math.max(300,r.width),h=480;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
let threeVisible=true;
if('IntersectionObserver' in window)new IntersectionObserver(en=>{threeVisible=en[0].isIntersecting;},{rootMargin:'200px'}).observe(canvas);
function animate(){
  requestAnimationFrame(animate);
  if(!threeVisible)return;
  window.__morinThreeBeat=Date.now();
  if(spin&&!dragging)theta+=.0035;
  camera.position.set(camTarget.x+radius*Math.sin(phi)*Math.sin(theta),camTarget.y+radius*Math.cos(phi),camTarget.z+radius*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(camTarget);renderer.render(scene,camera);
}
canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!dragging)return;theta-=(e.clientX-lastX)*.008;phi=THREE.MathUtils.clamp(phi-(e.clientY-lastY)*.006,.45,1.45);lastX=e.clientX;lastY=e.clientY;});
canvas.addEventListener('pointerup',()=>dragging=false);
canvas.addEventListener('wheel',e=>{e.preventDefault();radius=THREE.MathUtils.clamp(radius+e.deltaY*.004,.7,7.5);},{passive:false});
document.getElementById('open3d').addEventListener('input',e=>{openDeg=Number(e.target.value);applyOpen();});
document.getElementById('spinBtn').addEventListener('click',e=>{spin=!spin;e.target.textContent=spin?'Pausa rotation':'Starta rotation';});
window.addEventListener('morin-config',e=>{state=e.detail;build();});
window.addEventListener('resize',resize);

canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();});
canvas.addEventListener('webglcontextrestored',()=>{resize();build();});
window.addEventListener('morin-three-wake',()=>{resize();build();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){resize();build();}});
resize();build();animate();if(window.__morinThreeReady)window.__morinThreeReady();
}
