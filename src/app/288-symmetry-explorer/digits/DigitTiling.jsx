
'use client';

import {
  useEffect,useLayoutEffect,useRef,useState
} from 'react';

import {useMemo} from 'react';
import {scanChainLinks} from './chain-links.mjs';

import ExplorerHeader from '../ExplorerHeader';

import {
  graphsHeaderButton
} from '../explorer-button-styles';

const COLORS=[
  '#ff0000','#ffa500','#ffff00',
  '#36b84a','#006400','#0000ff',
  '#00e5ff','#8046b6','#ff3399',
  '#ffffff'
];

const controls={
  display:'flex',
  flexWrap:'wrap',
  alignItems:'center',
  gap:7
};

const panel={
  background:'#111924',
  border:'1px solid #394d68',
  borderRadius:8,
  padding:9
};

function Button({
  children,
  onClick,
  active=false,
  disabled=false
}){

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        ...graphsHeaderButton(active),
        minHeight:30,
        padding:'5px 8px',
        fontSize:13,
        whiteSpace:'nowrap',
        flexShrink:0,
        opacity:disabled?0.45:1
      }}
    >
      {children}
    </button>
  );
}


function ChainLinks({assembly,rows}){

  const study=useMemo(
    ()=>scanChainLinks(
      assembly,
      rows.map(row=>row.digits)
    ),
    [assembly,rows]
  );

  const [kind,setKind]=useState(
    study.exact.length?'exact':'partial'
  );

  const [index,setIndex]=useState(0);

  const entries=study[kind];

  const candidate=entries[index%Math.max(1,entries.length)];

  function changeKind(next){
    setKind(next);
    setIndex(0);
  }

  let a='';
  let b='';
  let positions=[];

  if(candidate){

    a=study.chains[candidate.i].digits;

    b=study.chains[candidate.j].digits;

    if(candidate.reversed)
      b=b.split('').reverse().join('');

    const lo=Math.max(
      Math.min(0,candidate.shift),
      candidate.start-3
    );

    const hi=Math.min(
      Math.max(a.length,candidate.shift+b.length),
      candidate.end+3
    );

    positions=Array.from(
      {length:hi-lo},
      (_,i)=>lo+i
    );
  }

  return (
    <div style={{
      flex:'1 1 0',
      minHeight:0,
      display:'flex',
      flexDirection:'column',
      gap:12,
      color:'#e1edf8'
    }}>

      <div style={controls}>

        <strong>
          {study.chains.length} locked chains
        </strong>

        <Button
          active={kind==='exact'}
          onClick={()=>changeKind('exact')}
        >
          Exact overlaps · {study.exact.length}
        </Button>

        <Button
          active={kind==='partial'}
          onClick={()=>changeKind('partial')}
        >
          Partial runs · {study.partial.length}
        </Button>

        <div style={{flex:1}}/>

        <Button
          disabled={entries.length<2}
          onClick={()=>setIndex(
            v=>(v+entries.length-1)%entries.length
          )}
        >
          ◀
        </Button>

        <span>
          {entries.length?index%entries.length+1:0}
          {' / '}
          {entries.length}
        </span>

        <Button
          disabled={entries.length<2}
          onClick={()=>setIndex(
            v=>(v+1)%entries.length
          )}
        >
          ▶
        </Button>

      </div>

      {candidate?(
        <>

          <div style={{
            ...controls,
            justifyContent:'space-between'
          }}>

            <strong>
              Chain {candidate.i+1}
              {' ↔ '}
              Chain {candidate.j+1}
              {' · '}
              {candidate.reversed?'Reversed':'Forward'}
            </strong>

            <span style={{color:'#9ddbb5'}}>
              Longest run: {candidate.longest}
              {' · '}
              {candidate.sequence}
            </span>

            <span>
              {candidate.matched}/{candidate.overlap}
              {' matching contacts'}
            </span>

          </div>

          <div style={{
            color:kind==='exact'
              ?'#9ddbb5'
              :'#edc27d'
          }}>

            {kind==='exact'
              ?'Exact side-to-side overlap'
              :'Partial match only — remaining contacts conflict'}

            {' · Offset: '}
            {candidate.shift}

          </div>

          <svg
            viewBox={
              '-0.5 -1.4 '+(positions.length+1)+' 5.2'
            }
            preserveAspectRatio="xMidYMid meet"
            width="100%"
            role="img"
            aria-label="Aligned boundary digit sequences"
            style={{
              flex:1,
              height:0,
              minHeight:0
            }}
          >

            <text
              x={0}
              y={-0.35}
              fill="#ffffff"
              fontSize={0.33}
            >
              Chain {candidate.i+1} — boundary row
            </text>

            {positions.map((x,k)=>{

              const first=a[x];
              const second=b[x-candidate.shift];

              const touch=
                first!==undefined&&second!==undefined;

              const match=touch&&first===second;

              const strongest=
                x>=candidate.bestStart&&
                x<candidate.bestStart+candidate.longest;

              return (
                <g key={x}>

                  {first!==undefined&&(
                    <rect
                      x={k}
                      y={0}
                      width={0.94}
                      height={0.94}
                      fill={COLORS[Number(first)]}
                    >
                      <title>
                        {first} · Position {x+1}
                      </title>
                    </rect>
                  )}

                  {touch&&(
                    <rect
                      x={k+0.08}
                      y={1.08}
                      width={0.78}
                      height={0.13}
                      fill={match?'#9ddbb5':'#b64040'}
                      stroke={strongest?'#ffffff':'none'}
                      strokeWidth={0.05}
                    />
                  )}

                  {second!==undefined&&(
                    <rect
                      x={k}
                      y={1.35}
                      width={0.94}
                      height={0.94}
                      fill={COLORS[Number(second)]}
                    >
                      <title>{second}</title>
                    </rect>
                  )}

                </g>
              );
            })}

            <text
              x={0}
              y={2.85}
              fill="#ffffff"
              fontSize={0.33}
            >
              Chain {candidate.j+1} — boundary row
            </text>

          </svg>

          <div style={{
            ...controls,
            color:'#b6c8dc'
          }}>

            <span style={{color:'#9ddbb5'}}>
              Green: exact contact
            </span>

            <span style={{color:'#e47777'}}>
              Red: mismatch
            </span>

            <span>
              White outline: longest matching run
            </span>

          </div>

        </>
      ):(
        <div style={{
          flex:1,
          display:'grid',
          placeItems:'center',
          color:'#b6c8dc'
        }}>
          {kind==='exact'
            ?'No fully compatible overlaps found.'
            :'No runs of three or more matching digits found.'}
        </div>
      )}

    </div>
  );
}


export default function DigitTiling({
  rows,label,onExit
}){

  const [reset,setReset]=useState(0);

  const [mode,setMode]=useState('live');

  const [result,setResult]=useState(null);

  const [running,setRunning]=useState(false);

  const [status,setStatus]=useState(
    'Preparing exact search...'
  );

  const workerRef=useRef(null);
  const pageRef=useRef(null);

  const [pageHeight,setPageHeight]=useState(null);

  useLayoutEffect(()=>{

    function resize(){

      const page=pageRef.current;

      if(!page)return;

      const top=Math.max(
        0,page.getBoundingClientRect().top
      );

      const viewport=
        window.visualViewport?.height??
        window.innerHeight;

      const outer=page.closest('[data-symmetry-page="outer"]');

      const bottomPadding=outer
        ? parseFloat(getComputedStyle(outer).paddingBottom)||0
        : 24;

      setPageHeight(Math.max(
        0,
        Math.floor(
          Math.min(
            viewport,
            document.documentElement.clientHeight
          )-top-bottomPadding-16
        )
      ));
    }

    resize();

    window.addEventListener('resize',resize);

    window.visualViewport?.addEventListener(
      'resize',resize
    );

    return ()=>{

      window.removeEventListener('resize',resize);

      window.visualViewport?.removeEventListener(
        'resize',resize
      );
    };

  },[]);

  useEffect(()=>{

    setResult(null);
    setRunning(true);
    setStatus('Preparing exact search...');

    const worker=new Worker(
      new URL(
        './free-tiling-worker.js',
        import.meta.url
      ),
      {type:'module'}
    );

    workerRef.current=worker;

    worker.onmessage=({data})=>{

      if(data.type==='result'){

        setResult(data);
        setRunning(data.running);
        setStatus(data.message);
      }

      if(data.type==='error'){

        setRunning(false);
        setStatus(data.message);
      }
    };

    worker.onerror=event=>{

      setRunning(false);

      setStatus(
        event.message||
        'Search worker failed.'
      );
    };

    worker.postMessage({
      type:'init',
      strips:rows.map(row=>row.digits),
      seconds:10
    });

    return ()=>{

      worker.onmessage=null;
      worker.terminate();

      workerRef.current=null;
    };

  },[rows,reset]);

  const frame=result&&(
    mode==='locked'
      ?result.lockedAssembly
      :mode.startsWith('width-')
      ?result.bestByWidth?.[mode.slice(6)]
      :mode==='best'
      ?result.best
      :mode==='rectangle'
        ?result.bestRectangle
        :mode==='2d'
          ?result.best2D
          :running
            ?result.live
            :result.best
  );

  return (
    <div
      data-symmetry-page="inner"
      ref={pageRef}
      style={{
        display:'flex',
        flexDirection:'column',
        height:pageHeight??'calc(100dvh - 24px)',
        minHeight:360,
        boxSizing:'border-box',
        maxWidth:1550,
        margin:'0 auto',
        minWidth:0
      }}
    >
      <div style={{flexShrink:0}}>
        <ExplorerHeader view="digits"/>
      </div>

      <div style={{
        ...panel,
        flexShrink:0,
        marginBottom:8
      }}>
        <div style={controls}>

          <strong>
            {label} · {rows.length} strips
          </strong>

          <Button
            disabled={running||result?.solved||result?.exhausted}
            onClick={()=>{

              setMode('live');
              setRunning(true);

              workerRef.current?.postMessage({
                type:'run',
                seconds:10
              });
            }}
          >
            Run / Continue
          </Button>

          <Button
            disabled={!running}
            onClick={()=>
              workerRef.current?.postMessage({
                type:'stop'
              })
            }
          >
            Stop
          </Button>

          <Button onClick={()=>{
            setMode('live');
            setReset(v=>v+1);
          }}>
            Reset
          </Button>

          <Button
            active={mode==='live'}
            onClick={()=>setMode('live')}
          >
            Live search
          </Button>

          <Button
            active={mode==='best'}
            disabled={!result?.best}
            onClick={()=>setMode('best')}
          >
            Best assembly
            {result?.best
              ?' · '+result.best.count
              :''}
          </Button>

          <Button
            active={mode==='rectangle'}
            disabled={!result?.bestRectangle}
            onClick={()=>setMode('rectangle')}
          >
            Best rectangle
            {result?.bestRectangle
              ?' · '+result.bestRectangle.count
              :''}
          </Button>

          <Button
            active={mode==='2d'}
            disabled={!result?.best2D}
            onClick={()=>setMode('2d')}
          >
            Best 2D rectangle
            {result?.best2D
              ?' · '+result.best2D.count
              :''}
          </Button>

          <Button
            active={mode==='locked'}
            disabled={!result?.lockedAssembly}
            onClick={()=>setMode('locked')}
          >
            Locked chains
            {result?.lockedAssembly
              ?' · '+result.lockedAssembly.count
              :''}
          </Button>

          <Button
            active={mode==='links'}
            disabled={
              running||
              (result?.lockedAssembly?.chains?.length??0)<2
            }
            onClick={()=>setMode('links')}
          >
            Chain links
          </Button>

          {[1,2,3,4,14].map(width=>(
            <Button
              key={width}
              active={mode==='width-'+width}
              disabled={!result?.bestByWidth?.[width]}
              onClick={()=>setMode('width-'+width)}
            >
              {width} × ...
              {result?.bestByWidth?.[width]
                ?' · '+result.bestByWidth[width].count
                :''}
            </Button>
          ))}


        </div>

        <div style={{
          ...controls,
          marginTop:10,
          color:'#b6c8dc'
        }}>

          <span role="status">
            {status}
          </span>

          {result&&(
            <span>
              {result.attempts.toLocaleString()}
              {' placements tested · '}
              {result.restarts} starts explored
              {' · '}
              {result.locked??0} locked matching groups
            </span>
          )}

        </div>
      </div>



      <div style={{
        background:'#000',
        border:'1px solid #394d68',
        borderRadius:5,
        flex:'1 1 0',
        minHeight:0,
        boxSizing:'border-box',
        display:'flex',
        flexDirection:'column',
        minWidth:0,
        overflow:'hidden',
        padding:12
      }}>

        {mode==='links'&&result?.lockedAssembly&&(
          <ChainLinks
            key={reset}
            assembly={result.lockedAssembly}
            rows={rows}
          />
        )}

        {mode!=='links'&&frame&&(
          <>

            <div style={{
              ...controls,
              justifyContent:'space-between',
              color:'#e1edf8'
            }}>

              <strong>
                {frame.count} / {rows.length} strips
              </strong>

              <span style={{color:'#98d8af'}}>
                {frame.contacts} exact contacts
                {frame.overview
                  ?' · Zero mismatches within chains'
                  :' · Zero mismatches · Gap-free'}
              </span>

              <span>
                {frame.overview
                  ?frame.chains.length+' separate exact chains'
                  :frame.h+' × '+frame.w+' · '+
                    (frame.rectangle?'Rectangle':'Incomplete rectangle')}
              </span>

            </div>

            {frame.targets?.length>0&&(
              <div style={{
                color:'#abc3d9',
                marginTop:8,
                marginBottom:8
              }}>
                Possible completion sizes:
                {' '}
                {frame.targets.join(' · ')}
              </div>
            )}

            <svg
              viewBox={[
                frame.l-1,
                frame.t-1,
                frame.w+2,
                frame.h+2
              ].join(' ')}
              preserveAspectRatio="xMidYMid meet"
              width="100%"
              role="img"
              aria-label="Exact free-form digit assembly"
              style={{
                flex:1,
                height:0,
                minHeight:0,
                display:'block'
              }}
            >

              {frame.placements.map(p=>{

                const row=rows[p.id];

                return (
                  <g key={p.id}>

                    {Array.from(
                      {length:14},
                      (_,j)=>{

                        const digit=row.digits[
                          p.reversed?13-j:j
                        ];

                        const x=p.x+
                          (p.vertical?0:j);

                        const y=p.y+
                          (p.vertical?j:0);

                        return (
                          <rect
                            key={j}
                            x={0}
                            y={0}
                            width={0.97}
                            height={0.97}
                            fill={COLORS[Number(digit)]}
                            style={{
                              transform:
                                'translate('+
                                x+'px,'+
                                y+'px)',
                              transition:
                                running&&mode==='live'
                                  ?'transform 160ms ease'
                                  :'none'
                            }}
                          >
                            <title>
                              #{row.number} · {row.name}
                            </title>
                          </rect>
                        );
                      }
                    )}

                  </g>
                );
              })}

            </svg>

          </>
        )}

      </div>

      <div style={{
        ...controls,
        marginTop:8,
        flexShrink:0
      }}>

        <Button onClick={onExit}>
          Back to Digits
        </Button>

        <Button active>
          Tiling
        </Button>

      </div>

    </div>
  );
}
