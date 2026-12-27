
const LEN=14;
const mod=(x,n)=>(x%n+n)%n;
const rand=n=>Math.random()*n|0;

function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=rand(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

export function rectangleShapes(count){
  const area=count*LEN,shapes=[];

  for(let h=1;h*h<=area;h++){
    if(area%h===0){
      shapes.push({
        w:area/h,h,key:(area/h)+'x'+h
      });
    }
  }

  return shapes.sort(
    (a,b)=>a.w-a.h-(b.w-b.h)
  );
}

export function topologyName(x,y){
  if(x==='open'&&y==='open')return 'Rectangle';

  if(x==='open'||y==='open'){
    return x==='twisted'||y==='twisted'
      ? 'Möbius'
      : 'Cylinder';
  }

  if(x===y){
    return x==='direct'
      ? 'Torus'
      : 'Projective plane';
  }

  return 'Klein bottle';
}

export function makeDomain(
  w,h,tx='open',ty='open',sx=0,sy=0
){
  if(
    (sx&&(tx==='open'||ty!=='direct'||sy))||
    (sy&&(ty==='open'||tx!=='direct'||sx))
  ){
    throw Error('Incompatible seam offset');
  }

  const area=w*h;

  const dest=new Int32Array(2*area).fill(-1);

  for(let c=0;c<area;c++){
    const x=c%w;
    const y=Math.floor(c/w);

    if(x+1<w){
      dest[2*c]=c+1;
    }else if(tx!=='open'){
      dest[2*c]=mod(
        (tx==='twisted'?h-1-y:y)+sx,h
      )*w;
    }

    if(y+1<h){
      dest[2*c+1]=c+w;
    }else if(ty!=='open'){
      dest[2*c+1]=mod(
        (ty==='twisted'?w-1-x:x)+sy,w
      );
    }
  }

  const slots=[];
  const lists=Array.from(
    {length:area},()=>[]
  );
  const lookup=new Map();

  for(let c=0;c<area;c++){
    for(let axis=0;axis<2;axis++){

      let at=c;
      const cells=[],links=[];

      for(let j=0;j<LEN;j++){
        if(at<0||cells.includes(at))break;

        cells.push(at);

        if(j<LEN-1){
          links.push(2*at+axis);
          at=dest[2*at+axis];
        }
      }

      if(cells.length!==LEN)continue;

      const s={
        x:c%w,
        y:Math.floor(c/w),
        vertical:!!axis,
        cells,links,
        id:2*c+axis
      };

      slots.push(s);
      lookup.set(s.id,s);

      for(const k of cells){
        lists[k].push(s);
      }
    }
  }

  return {
    w,h,tx,ty,sx,sy,
    dest,slots,lists,lookup
  };
}

function geometry(domain,slots){

  const board=new Int32Array(
    domain.w*domain.h
  ).fill(-1);

  const used=new Set();

  slots.forEach((s,i)=>{

    s.cells.forEach((c,j)=>{
      if(board[c]>=0)throw Error('Overlap');
      board[c]=i*LEN+j;
    });

    for(const e of s.links){
      used.add(e);
    }
  });

  if(board.some(c=>c<0))throw Error('Gap');

  const edges=[];

  domain.dest.forEach((b,e)=>{
    const a=e>>1;

    if(b>=0&&a!==b&&!used.has(e)){
      edges.push([board[a],board[b]]);
    }
  });

  return {domain,slots,edges};
}

function pack(
  domain,old=[],whole=true,budget=650
){
  const {w,h,lists}=domain;
  const board=new Uint8Array(w*h);

  const free=[],placed=[];

  const x0=rand(w),x1=rand(w);
  const y0=rand(h),y1=rand(h);

  const l=Math.min(x0,x1);
  const r=Math.max(x0,x1);
  const t=Math.min(y0,y1);
  const b=Math.max(y0,y1);

  old.forEach((s,i)=>{

    if(whole||s.cells.some(c=>
      c%w>=l&&c%w<=r&&
      Math.floor(c/w)>=t&&
      Math.floor(c/w)<=b
    )){
      free.push(i);
    }else{
      for(const c of s.cells)board[c]=1;
    }
  });

  function fill(){

    if(--budget<0)return false;

    let options=null;

    // Choose the most constrained empty square.
    for(let c=0;c<board.length;c++){

      if(board[c])continue;

      const available=lists[c].filter(
        s=>s.cells.every(k=>!board[k])
      );

      if(!available.length)return false;

      if(!options||available.length<options.length){
        options=available;
      }

      if(options.length===1)break;
    }

    if(!options)return true;

    for(const s of shuffle(options)){

      s.cells.forEach(c=>board[c]=1);
      placed.push(s);

      if(fill())return true;

      placed.pop();
      s.cells.forEach(c=>board[c]=0);

      if(budget<0)return false;
    }

    return false;
  }

  if(!fill())return null;
  if(!old.length)return placed;

  const next=old.slice();

  const previous=new Map(
    free.map(i=>[old[i].id,i])
  );

  const changed=[];
  const used=new Set();

  for(const s of placed){
    const i=previous.get(s.id);

    if(i===undefined){
      changed.push(s);
    }else{
      next[i]=s;
      used.add(i);
    }
  }

  shuffle(changed);

  free.filter(i=>!used.has(i))
    .forEach((i,j)=>next[i]=changed[j]);

  return next;
}

function seed(domain){

  const {w,h,lookup}=domain;

  if(w%LEN===0||h%LEN===0){

    const vertical=w%LEN!==0;
    const slots=[];

    for(let y=0;y<h;y+=vertical?LEN:1){
      for(let x=0;x<w;x+=vertical?1:LEN){
        slots.push(
          lookup.get(
            2*(y*w+x)+Number(vertical)
          )
        );
      }
    }

    return slots;
  }

  return pack(domain,[],true,120);
}

function shiftPacking(g){

  const {domain,slots}=g;

  const axis=rand(2);
  const chosen=slots[rand(slots.length)];

  if(Number(chosen.vertical)!==axis)return null;

  const orbit=new Set();

  let c=chosen.cells[0];

  while(c>=0&&!orbit.has(c)){
    orbit.add(c);
    c=domain.dest[2*c+axis];
  }

  if(c!==chosen.cells[0])return null;

  const members=slots.filter(
    s=>s.cells.some(k=>orbit.has(k))
  );

  if(members.some(s=>
    Number(s.vertical)!==axis||
    s.cells.some(k=>!orbit.has(k))
  ))return null;

  return slots.map(s=>
    members.includes(s)
      ? domain.lookup.get(
          2*domain.dest[2*s.cells[0]+axis]+axis
        )
      : s
  );
}

export function createSearch(
  strings,shape,topology,offsets=false
){

  const {w,h}=shape;
  const {tx,ty}=topology;

  if(
    !strings.length||
    strings.length>36||
    strings.some(s=>!/^\d{14}$/.test(s))
  ){
    throw Error('Select 1–36 digit strips.');
  }

  const oriented=strings.flatMap(
    s=>[[...s],[...s].reverse()]
  );

  function evaluate(g,order,marks){

    let cost=0;

    for(const [a,b] of g.edges){

      const ia=order[Math.floor(a/LEN)];
      const ib=order[Math.floor(b/LEN)];

      const da=a%LEN;
      const db=b%LEN;

      if(oriented[ia][da]!==oriented[ib][db]){

        cost++;

        if(marks){
          marks[ia>>1]|=1<<(ia%2?13-da:da);
          marks[ib>>1]|=1<<(ib%2?13-db:db);
        }
      }
    }

    return cost;
  }

  let domain=makeDomain(w,h,tx,ty);
  let initial=seed(domain);

  function newOffset(){

    const choices=[];

    if(tx!=='open'&&ty==='direct'&&h>1){
      choices.push([1+rand(h-1),0]);
    }

    if(ty!=='open'&&tx==='direct'&&w>1){
      choices.push([0,1+rand(w-1)]);
    }

    if(!choices.length)return null;

    return makeDomain(
      w,h,tx,ty,
      ...choices[rand(choices.length)]
    );
  }

  if(!initial&&offsets){

    for(let i=0;i<3&&!initial;i++){

      const d=newOffset();

      if(d){
        domain=d;
        initial=seed(d);
      }
    }
  }

  if(!initial)return null;

  let current={
    g:geometry(domain,initial),
    order:strings.map((_,i)=>2*i)
  };

  current.cost=evaluate(
    current.g,current.order
  );

  let best=current,moves=0;

  const triedOffsets=new Set([
    domain.sx+':'+domain.sy
  ]);

  const rate=s=>
    s.cost/Math.max(1,s.g.edges.length);

  function step(){

    moves++;

    let g=current.g;
    let order=current.order.slice();

    const offsetDomain=
      offsets&&moves%450===25
        ?newOffset()
        :null;

    if(offsetDomain||moves%1400===0){

      let d=offsetDomain;

      if(d){
        triedOffsets.add(d.sx+':'+d.sy);
      }

      let slots=d?seed(d):null;

      if(!slots){
        d=best.g.domain;
        slots=pack(d,best.g.slots,true,250);
      }

      if(!slots){
        current=best;
        return;
      }

      g=geometry(d,slots);
      order=best.order.slice();

      current={
        g,order,
        cost:evaluate(g,order)
      };

      if(rate(current)<rate(best)){
        best=current;
      }

      return;
    }

    const i=rand(order.length);
    const j=rand(order.length);
    const move=rand(20);

    if(move===0||move===1){

      const slots=move===0
        ?shiftPacking(g)
        :pack(g.domain,g.slots,false,85);

      if(!slots||slots.some(s=>!s))return;

      g=geometry(g.domain,slots);

    }else if(move<7){

      // Rotate the selected strip by 180 degrees.
      order[i]^=1;

    }else{

      [order[i],order[j]]=[
        order[j],order[i]
      ];

      if(move===19)order[i]^=1;
    }

    const candidate={
      g,order,
      cost:evaluate(g,order)
    };

    const temp=
      .15+3.5*(1-(moves%1400)/1400)**2;

    if(
      rate(candidate)<=rate(current)||
      Math.random()<Math.exp(
        (rate(current)-rate(candidate))*
        Math.max(1,g.edges.length)/temp
      )
    ){
      current=candidate;
    }

    if(
      rate(candidate)<rate(best)||
      (
        rate(candidate)===rate(best)&&
        candidate.cost<best.cost
      )
    ){
      best=candidate;
    }
  }

  function snapshot(){

    const {g,order,cost}=best;
    const d=g.domain;

    const marks=new Array(
      strings.length
    ).fill(0);

    evaluate(g,order,marks);

    return {
      w,h,
      key:shape.key+'-'+tx+'-'+ty,
      shapeKey:shape.key,
      tx,ty,
      sx:d.sx,sy:d.sy,
      topology:topologyName(tx,ty),
      cost,
      contacts:g.edges.length,
      moves,marks,
      offsetTrials:triedOffsets.size,

      placements:g.slots.map((s,i)=>({
        strip:order[i]>>1,
        reversed:!!(order[i]%2),
        vertical:s.vertical,
        cells:order[i]%2
          ?s.cells.slice().reverse()
          :s.cells
      }))
    };
  }

  return {
    step,
    snapshot,
    restart(){current=best;}
  };
}
