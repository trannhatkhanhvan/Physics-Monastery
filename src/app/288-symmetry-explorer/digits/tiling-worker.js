
import {
  rectangleShapes,
  createSearch
} from './tiling-core.mjs';

let searches=[];
let active=0;
let running=false;
let timer=null;
let deadline=0;
let lastReport=0;
let skipped=0;

function rank(){
  return searches.map(s=>s.snapshot())
    .sort((a,b)=>
      a.cost/Math.max(1,a.contacts)-
      b.cost/Math.max(1,b.contacts)||
      a.cost-b.cost
    );
}

function report(message){

  if(!searches.length)return;

  const ranked=rank();

  self.postMessage({
    type:'result',
    running,
    message:
      message+' · '+searches.length+
      ' searches active'+
      (skipped
        ?' · '+skipped+' initial packings not found'
        :''),
    frame:ranked[0],
    ranked
  });
}

function stop(message){
  running=false;
  clearTimeout(timer);
  timer=null;
  report(message);
}

function tick(){

  if(!running)return;

  const start=performance.now();
  let count=0;

  while(
    performance.now()-start<12&&
    count<80&&
    performance.now()<deadline
  ){

    searches[active].step();
    active=(active+1)%searches.length;
    count++;
  }

  const now=performance.now();

  if(now>=deadline){
    stop('Computation pass complete.');
    return;
  }

  if(now-lastReport>300){
    report('Exploring topologies...');
    lastReport=now;
  }

  timer=setTimeout(tick,6);
}

function run(seconds=10){

  if(running||!searches.length)return;

  running=true;

  deadline=performance.now()+
    1000*Math.max(
      1,Math.min(30,Number(seconds)||10)
    );

  lastReport=0;

  report('Exploring topologies...');
  tick();
}

self.onmessage=({data})=>{

  try{

    if(data.type==='init'){

      running=false;
      clearTimeout(timer);

      let shapes=rectangleShapes(
        data.strips.length
      );

      if(data.shape!=='auto'){
        shapes=shapes.filter(
          s=>s.key===data.shape
        );
      }

      const modes=[
        'open','direct','twisted'
      ];

      const xs=data.tx==='auto'
        ?modes:[data.tx];

      const ys=data.ty==='auto'
        ?modes:[data.ty];

      searches=[];
      skipped=0;
      active=0;

      for(const shape of shapes){
        for(const tx of xs){
          for(const ty of ys){

            const search=createSearch(
              data.strips,
              shape,
              {tx,ty},
              data.offsets
            );

            if(search){
              searches.push(search);
            }else{
              skipped++;
            }
          }
        }
      }

      if(!searches.length){
        throw Error(
          'No initial packing found. Try another size or boundary configuration.'
        );
      }

      run(data.seconds);

    }else if(data.type==='run'){

      run(data.seconds);

    }else if(data.type==='stop'){

      stop('Paused. Best arrangements retained.');
    }

  }catch(error){

    running=false;
    clearTimeout(timer);

    self.postMessage({
      type:'error',
      message:String(error.message||error)
    });
  }
};
