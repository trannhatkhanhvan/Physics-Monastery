const L = 14;
const rev = s => [...s].reverse().join('');
const DIR = [[1,0],[-1,0],[0,1],[0,-1]];

export function createFreeSearch(strings) {

  if (
    !strings.length ||
    strings.length>288 ||
    strings.some(s=>!/^\d{14}$/.test(s))
  ) {
    throw Error('Select 1–288 complete digit strips.');
  }

  const data = strings.map(String);
  const N = data.length;
  const groups = new Map();

  // Permanently lock identical and reversed strips.

  data.forEach((s,id) => {
    const r = rev(s);
    const key = s < r ? s : r;

    if (!groups.has(key)) groups.set(key,[]);

    groups.get(key).push({
      id,
      flip:s!==key
    });
  });

  const units = [...groups].map(
    ([s,members],id)=>({
      id,s,members,n:members.length
    })
  );

  const locked = units.filter(u=>u.n>1).length;
  const internal = u=>L*(u.n-1);
  const widths=[1,2,3,4,14];
  const shapes=[{w:N,h:14,key:'14 × '+N}];
  const bestByWidth={};
  let lockedAssembly=null;

  let live=null;
  let best=null;
  let bestRectangle=null;
  let best2D=null;

  let nodes=0;
  let attempts=0;
  let restarts=0;
  let solved=false;
  let exhausted=false;
  let pairSeeds=0;

  const emptyFrame={
    placements:[],
    count:0,
    contacts:0,
    w:1,h:1,l:0,t:0,
    empty:0,
    rectangle:false,
    total:N,
    targets:shapes.map(s=>s.key)
  };

  live=emptyFrame;

  function block(u,x,y,vertical,reversed){

    return {
      u,x,y,vertical,reversed,
      w:vertical?u.n:L,
      h:vertical?L:u.n,
      digits:reversed?rev(u.s):u.s
    };
  }

  function* orientations(u,x,y){

    for(const vertical of [false,true])

      for(const reversed of
        u.s===rev(u.s)
          ? [false]
          : [false,true]
      )

        yield block(u,x,y,vertical,reversed);
  }

  function makeBoard(shape){

    return {
      shape,
      cells:new Int8Array(
        shape.w*shape.h
      ).fill(-1),
      placed:[],
      used:new Set(),
      contacts:0,
      count:0
    };
  }

  // Reject any mismatched contact or overlap.

  function inspect(b,p){

    attempts++;

    const {w,h}=b.shape;

    if(p.x+p.w>w || p.y+p.h>h)return -1;

    let matches=0;

    for(let j=0;j<p.h;j++)

      for(let i=0;i<p.w;i++){

        const x=p.x+i;
        const y=p.y+j;
        const d=+p.digits[p.vertical?j:i];

        if(b.cells[y*w+x]>=0)return -1;

        for(const [dx,dy] of DIR){

          const a=x+dx;
          const c=y+dy;

          if(a<0||c<0||a>=w||c>=h)continue;

          const v=b.cells[c*w+a];

          if(v<0)continue;
          if(v!==d)return -1;

          matches++;
        }
      }

    return b.placed.length && !matches
      ? -1
      : matches;
  }

  // Place complete rigid blocks.

  function put(b,p,m){

    for(let j=0;j<p.h;j++)

      for(let i=0;i<p.w;i++)

        b.cells[
          (p.y+j)*b.shape.w+p.x+i
        ]=+p.digits[p.vertical?j:i];

    b.placed.push({...p,m});
    b.used.add(p.u.id);
    b.count+=p.u.n;
    b.contacts+=m+internal(p.u);
  }

  // Remove whole blocks during backtracking.

  function pop(b){

    const p=b.placed.pop();

    for(let j=0;j<p.h;j++)

      for(let i=0;i<p.w;i++)

        b.cells[
          (p.y+j)*b.shape.w+p.x+i
        ]=-1;

    b.used.delete(p.u.id);
    b.count-=p.u.n;
    b.contacts-=p.m+internal(p.u);
  }

  function viable(b){

    const {w,h}=b.shape;
    const c=b.cells;

    // Every occupied row and column
    // must remain contiguous.

    for(const vertical of [false,true]){

      const a=vertical?w:h;
      const z=vertical?h:w;

      for(let i=0;i<a;i++){

        let seen=false;
        let ended=false;

        for(let j=0;j<z;j++){

          const filled=
            c[vertical?j*w+i:i*w+j]>=0;

          if(filled){

            if(ended)return false;

            seen=true;

          }else if(seen){

            ended=true;
          }
        }
      }
    }

    // Every empty square must remain
    // accessible to an intact strip.

    const possible=new Uint8Array(c.length);

    for(const vertical of [false,true]){

      const a=vertical?w:h;
      const z=vertical?h:w;

      for(let i=0;i<a;i++){

        let j=0;

        while(j<z){

          const idx=k=>vertical?k*w+i:i*w+k;

          if(c[idx(j)]>=0){

            j++;
            continue;
          }

          const start=j;

          while(j<z&&c[idx(j)]<0)j++;

          if(j-start>=L)

            for(let k=start;k<j;k++)

              possible[idx(k)]=1;
        }
      }
    }

    for(let i=0;i<c.length;i++)

      if(c[i]<0&&!possible[i])return false;

    // Remaining regions must have areas
    // divisible by fourteen.

    const visited=new Uint8Array(c.length);

    for(let i=0;i<c.length;i++){

      if(c[i]>=0||visited[i])continue;

      const q=[i];

      visited[i]=1;

      for(let k=0;k<q.length;k++){

        const z=q[k];
        const x=z%w;
        const y=Math.floor(z/w);

        for(const [dx,dy] of DIR){

          const a=x+dx;
          const d=y+dy;
          const j=d*w+a;

          if(
            a>=0&&d>=0&&a<w&&d<h&&
            c[j]<0&&!visited[j]
          ){

            visited[j]=1;
            q.push(j);
          }
        }
      }

      if(q.length%L)return false;
    }

    return true;
  }

  // Retain compatibility with existing viewer.

  function frame(b){

    const w=Math.max(
      1,...b.placed.map(p=>p.x+p.w)
    );

    const h=Math.max(
      1,...b.placed.map(p=>p.y+p.h)
    );

    const placements=b.placed.flatMap(
      p=>p.u.members.map((m,k)=>({
        id:m.id,
        x:p.x+(p.vertical?k:0),
        y:p.y+(p.vertical?0:k),
        vertical:p.vertical,
        reversed:m.flip!==p.reversed
      }))
    );

    const empty=w*h-b.count*L;

    return {
      placements,
      count:b.count,
      contacts:b.contacts,
      w,h,l:0,t:0,empty,
      rectangle:empty===0,
      total:N,
      targets:[b.shape.key]
    };
  }

  const better=(a,b)=>!b || a.count>b.count ||
    (
      a.count===b.count &&
      (
        a.empty<b.empty ||
        (
          a.empty===b.empty &&
          a.contacts>b.contacts
        )
      )
    );

  function record(b){

    live=frame(b);
    nodes++;

    if(better(live,best))best=live;

    const allowed=live.rectangle &&
      widths.some(n=>live.h===n||live.w===n);

    if(allowed){

      if(better(live,bestRectangle))
        bestRectangle=live;

      if(
        live.w>1&&live.h>1&&
        better(live,best2D)
      )best2D=live;

      const width=b.shape.h;

      if(
        widths.includes(width)&&
        live.h===width&&
        better(live,bestByWidth[width])
      )bestByWidth[width]=live;
    }

    if(
      b.shape.h===14&&
      live.count===N&&
      live.rectangle
    )solved=true;
  }

  function* options(b){

    const i=b.cells.indexOf(-1);

    if(i<0)return;

    const x=i%b.shape.w;
    const y=Math.floor(i/b.shape.w);

    for(const u of units){

      if(b.used.has(u.id))continue;

      for(const p of orientations(u,x,y)){

        const m=inspect(b,p);

        if(m<0)continue;

        put(b,p,m);

        const ok=viable(b);

        const w=Math.max(
          ...b.placed.map(q=>q.x+q.w)
        );

        const h=Math.max(
          ...b.placed.map(q=>q.y+q.h)
        );

        const holes=w*h-b.count*L;

        pop(b);

        if(ok){

          yield {
            p,m,holes,
            score:m+internal(u)
          };
        }
      }
    }
  }

  // Favor extending the same rectangular shape
  // instead of creating perpendicular protrusions.

  const order=(a,b)=>
    a.holes-b.holes ||
    b.score-a.score ||
    b.p.u.n-a.p.u.n ||
    a.p.u.id-b.p.u.id ||
    Number(a.p.vertical)-Number(b.p.vertical) ||
    Number(a.p.reversed)-Number(b.p.reversed);

  function* grow(b){

    if(solved)return;

    const next=[...options(b)].sort(order);

    for(const {p,m} of next){

      put(b,p,m);
      record(b);

      yield;

      if(solved)return;

      yield* grow(b);

      if(solved)return;

      pop(b);

      live=frame(b);

      yield;
    }
  }

  function* run(){

    const seeds=[];

    // Establish compatible starting assemblies.

    for(const shape of shapes){

      const b=makeBoard(shape);

      for(const u of units){

        for(const p of orientations(u,0,0)){

          const m=inspect(b,p);

          if(m<0)continue;

          put(b,p,m);

          if(viable(b)){

            if(u.n>1||N===1){

              seeds.push({
                shape,p,q:null,
                score:internal(u)
              });
            }

            if(u.n===1&&N>1)

              for(const q of options(b)){

                seeds.push({
                  shape,p,q,
                  score:q.score
                });
              }
          }

          pop(b);

          yield;
        }
      }
    }

    // Locked groups first.
    // Strongest compatible contacts next.

    seeds.sort((a,b)=>
      Number(b.p.u.n>1)-
      Number(a.p.u.n>1) ||
      b.score-a.score ||
      (a.shape.w-a.shape.h)-
      (b.shape.w-b.shape.h) ||
      a.p.u.id-b.p.u.id
    );

    pairSeeds=seeds.length;

    for(const seed of seeds){

      const b=makeBoard(seed.shape);

      put(b,seed.p,0);

      if(seed.q)
        put(b,seed.q.p,seed.q.m);

      restarts++;

      record(b);

      yield;

      if(solved)return;

      yield* grow(b);

      if(solved)return;
    }

    live=best||emptyFrame;

    exhausted=true;
  }

  // Display the strongest verified group immediately.

  const strongest=units.slice().sort(
    (a,b)=>b.n-a.n
  )[0];

  if(strongest){

    const b=makeBoard({
      w:L,h:strongest.n,key:''
    });

    put(
      b,
      block(strongest,0,0,false,false),
      0
    );

    live=best=bestRectangle=frame(b);

    live.targets=shapes.map(s=>s.key);

    if(strongest.n>1)best2D=live;
  }

  // Larger selections explore matched seeds incrementally.
  // Never wait for a global pair catalogue to finish.

  function* runLarge(){

    const anchors=units.slice().sort(
      (a,b)=>b.n-a.n||a.id-b.id
    );

    for(const u of anchors){

      for(const shape of shapes){

        const b=makeBoard(shape);

        for(const p of orientations(u,0,0)){

          const m=inspect(b,p);

          if(m<0)continue;

          put(b,p,m);

          if(!viable(b)){
            pop(b);
            yield;
            continue;
          }

          if(u.n>1||N===1){

            pairSeeds++;
            restarts++;
            record(b);
            yield;

            if(solved)return;

            yield* grow(b);

            if(solved)return;

          }else{

            const next=[...options(b)].sort(order);

            for(const q of next){

              pairSeeds++;
              restarts++;

              put(b,q.p,q.m);
              record(b);
              yield;

              if(solved)return;

              yield* grow(b);

              if(solved)return;

              pop(b);
              yield;
            }
          }

          pop(b);
          yield;
        }
      }
    }

    live=best||emptyFrame;
    exhausted=true;
  }

  // A thin rectangle is a chain of equal-height
  // locked blocks connected by identical end colors.

  function bestTrail(height,available=units){

    const edges=available
      .filter(u=>u.n===height)
      .map(u=>({
        u,
        a:+u.s[0],
        b:+u.s[L-1]
      }));

    let longest=[];

    function trails(remaining){

      const adj=Array.from(
        {length:10},()=>[]
      );

      remaining.forEach((e,i)=>{

        adj[e.a].push(i);
        adj[e.b].push(i);
      });

      const used=new Set();

      while(used.size<remaining.length){

        const start=adj.findIndex(list=>
          list.filter(i=>!used.has(i)).length%2
        );

        const first=start>=0
          ?start
          :adj.findIndex(list=>
            list.some(i=>!used.has(i))
          );

        if(first<0)break;

        const stack=[{
          v:first,
          edge:null
        }];

        const reversed=[];

        while(stack.length){

          const v=stack.at(-1).v;

          const i=adj[v].find(
            j=>!used.has(j)
          );

          if(i===undefined){

            const last=stack.pop();

            if(last.edge)
              reversed.push(last.edge);

          }else{

            used.add(i);

            const e=remaining[i];

            stack.push({
              v:e.a===v?e.b:e.a,
              edge:{
                u:e.u,
                reversed:e.a!==v
              }
            });
          }
        }

        const trail=reversed.reverse();

        if(trail.length>longest.length)
          longest=trail;
      }
    }

    if(!edges.length)return longest;

    // Find the minimum number of edge removals
    // required for compatible endpoint parity.

    const M=1024;
    const INF=32767;

    let dp=new Int16Array(M).fill(INF);

    dp[0]=0;

    let odd=0;

    const history=[];

    for(const e of edges){

      const mask=(1<<e.a)^(1<<e.b);

      odd^=mask;

      const next=dp.slice();

      const take=new Uint8Array(M);

      for(let k=0;k<M;k++){

        if(dp[k]===INF)continue;

        const target=k^mask;

        if(dp[k]+1<next[target]){

          next[target]=dp[k]+1;

          take[target]=1;
        }
      }

      history.push({mask,take});

      dp=next;
    }

    // Consider closed trails and every possible
    // pair of open endpoint colors.

    const goals=[0];

    for(let a=0;a<10;a++)

      for(let b=a+1;b<10;b++)

        goals.push((1<<a)^(1<<b));

    for(const goal of goals){

      let mask=odd^goal;

      if(dp[mask]===INF)continue;

      if(edges.length-dp[mask]<=longest.length)
        continue;

      const remove=new Set();

      for(let i=edges.length-1;i>=0;i--){

        const step=history[i];

        if(step.take[mask]){

          remove.add(i);

          mask^=step.mask;
        }
      }

      trails(
        edges.filter((_,i)=>!remove.has(i))
      );

      if(longest.length===edges.length)
        break;
    }

    return longest;
  }

  // Construct and preserve every locked group
  // before considering individual strips.

  function* buildLockedChains(){

    const heights=[...new Set(
      units.filter(u=>u.n>1).map(u=>u.n)
    )].sort((a,b)=>a-b);

    const placements=[];
    const chains=[];

    let y=0;
    let w=0;
    let count=0;
    let contacts=0;

    for(const height of heights){

      let remaining=units.filter(
        u=>u.n===height
      );

      while(remaining.length){

        const trail=[2,3,4,14].includes(height)
          ?bestTrail(height,remaining)
          :[{
            u:remaining[0],
            reversed:false
          }];

        if(!trail.length)
          throw Error('Empty locked chain.');

        const b=makeBoard({
          w:trail.length*L,
          h:height,
          key:height+' × '+trail.length*L
        });

        for(let i=0;i<trail.length;i++){

          const {u,reversed}=trail[i];

          const p=block(
            u,i*L,0,false,reversed
          );

          const m=inspect(b,p);

          if(m<0)
            throw Error('Invalid locked chain.');

          put(b,p,m);
        }

        const f=frame(b);

        // Retain individual completed rectangles.

        if(widths.includes(height)){

          if(better(f,bestByWidth[height]))
            bestByWidth[height]=f;

          if(better(f,best))
            best=f;

          if(better(f,bestRectangle))
            bestRectangle=f;

          if(better(f,best2D))
            best2D=f;
        }

        chains.push({
          y,
          w:f.w,
          h:f.h,
          count:f.count,
          contacts:f.contacts
        });

        placements.push(
          ...f.placements.map(p=>({
            ...p,
            y:p.y+y
          }))
        );

        y+=f.h+1;
        w=Math.max(w,f.w);
        count+=f.count;
        contacts+=f.contacts;

        const used=new Set(
          trail.map(q=>q.u.id)
        );

        remaining=remaining.filter(
          u=>!used.has(u.id)
        );

        lockedAssembly={
          placements:placements.slice(),
          chains:chains.slice(),
          count,contacts,w,
          h:y-1,
          l:0,t:0,
          total:N,
          rectangle:chains.length===1,
          overview:true,
          targets:[]
        };

        // Separate chains are not scored
        // as one contiguous rectangle.

        live=lockedAssembly;

        nodes++;
        restarts++;
        pairSeeds++;

        yield;
      }
    }
  }

  function* searchWidths(){

    yield* buildLockedChains();

    // Construct narrow rectangles without bending
    // or separating the locked blocks.

    for(const height of [1]){

      const trail=bestTrail(height);

      if(!trail.length)continue;

      const b=makeBoard({
        w:trail.length*L,
        h:height,
        key:height+' × '+(trail.length*L)
      });

      restarts++;
      pairSeeds++;

      for(let i=0;i<trail.length;i++){

        const {u,reversed}=trail[i];

        const p=block(
          u,i*L,0,false,reversed
        );

        const m=inspect(b,p);

        if(m<0){

          throw Error(
            'Invalid thin rectangle chain.'
          );
        }

        put(b,p,m);

        record(b);

        yield;
      }
    }

    // For height 14, vertical strips span the
    // entire height. A horizontal band requires
    // fourteen identical strips.

    const tallest=units.slice().sort(
      (a,b)=>b.n-a.n||a.id-b.id
    )[0];

    const b=makeBoard({
      w:tallest.n,
      h:14,
      key:'14 × '+tallest.n
    });

    const p=block(
      tallest,0,0,true,false
    );

    put(b,p,0);

    record(b);

    pairSeeds++;
    restarts++;

    yield;

    // Only attempt mixed horizontal and vertical
    // completion if a 14-strip locked group exists.

    if(!solved&&units.some(u=>u.n===14)){

      yield* runLarge();

    }else{

      live=best||emptyFrame;

      exhausted=true;
    }
  }

  const gen=searchWidths();

  return {

    step(){

      if(!solved&&!exhausted){

        const r=gen.next();

        if(r.done&&!solved)
          exhausted=true;
      }

      return live;
    },

    snapshot(){

      return {
        live,
        best,
        bestRectangle,
        best2D,
        solved,
        exhausted,
        nodes,
        restarts,
        attempts,
        locked,pairSeeds,bestByWidth,lockedAssembly};
    }
  };
}
