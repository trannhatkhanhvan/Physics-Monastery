
import {
  createFreeSearch
} from './free-tiling-core.mjs';

let search=null;
let running=false;
let timer=null;
let deadline=0;
let lastReport=0;
let largeSelection=false;

function report(message){

  if(!search)return;

  self.postMessage({
    type:'result',
    running,
    message,
    ...search.snapshot()
  });
}

function stop(message){

  running=false;

  clearTimeout(timer);
  timer=null;

  report(message);
}


function tick(){

  if(!running||!search)return;

  try{

    const before=search.snapshot();
    const start=performance.now();

    let steps=0;
    let changed=false;
    let after=before;

    // Search for exactly one visible construction change.
    while(
      performance.now()-start<12&&
      steps<150&&
      performance.now()<deadline
    ){

      search.step();
      steps++;

      after=search.snapshot();

      if(
        after.nodes!==before.nodes||
        after.live.count!==before.live.count||
        after.restarts!==before.restarts
      ){
        changed=true;
        if(!largeSelection||after.live.overview)break;
      }

      if(after.solved)break;
    }

    if(after.exhausted){
      stop('Restricted-width search complete. Best assemblies retained.');
      return;
    }

    if(after.solved){

      stop('Complete rectangle found.');
      return;
    }

    if(performance.now()>=deadline){

      stop('Search pass complete. Best assembly retained.');
      return;
    }

    if(changed && largeSelection && after.live.overview){

      report('Grouping perfectly matched strips...');

      lastReport=performance.now();

      timer=setTimeout(tick,180);

      return;
    }

    if(changed && largeSelection){

      // Batch visible changes for larger selections.
      if(performance.now()-lastReport>=120){

        report('Searching exact edge matches...');

        lastReport=performance.now();
      }

      timer=setTimeout(tick,6);

      return;
    }

    if(changed){

      const added=
        after.nodes>before.nodes;

      report(
        added
          ?'Exact match placed.'
          :'Backtracking to explore alternatives.'
      );

      // Give each accepted placement or removal
      // time to be visible.
      timer=setTimeout(tick,220);

    }else{

      if(performance.now()-lastReport>=250){

        report('Looking for exact matches...');
        lastReport=performance.now();
      }

      timer=setTimeout(tick,6);
    }

  }catch(error){

    running=false;
    clearTimeout(timer);

    self.postMessage({
      type:'error',
      message:String(error.message||error)
    });
  }
}

function run(seconds=10){

  if(
    running||
    !search||
    search.snapshot().solved
  )return;

  running=true;

  deadline=performance.now()+
    60000;

  lastReport=0;

  report('Searching exact edge matches...');

  tick();
}

self.onmessage=({data})=>{

  try{

    if(data.type==='init'){

      running=false;
      clearTimeout(timer);

      largeSelection=data.strips.length>36;
      search=createFreeSearch(data.strips);

      // The core already provides an initial exact block.
      run(data.seconds);

    }else if(data.type==='run'){

      run(data.seconds);

    }else if(data.type==='stop'){

      stop('Paused. Best assemblies retained.');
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
