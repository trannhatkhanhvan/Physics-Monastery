
export function scanChainLinks(assembly, strings, minRun=3) {

  const chains=assembly.chains.map((chain,i)=>{

    const digits=Array(chain.w).fill(null);

    for(const p of assembly.placements){
      if(p.y!==chain.y)continue;

      if(p.vertical)
        throw Error('Expected horizontal locked chain.');

      const strip=String(strings[p.id]);

      if(!/^\d{14}$/.test(strip))
        throw Error('Invalid strip.');

      for(let j=0;j<14;j++){

        if(digits[p.x+j]!=null)
          throw Error('Overlapping strips.');

        digits[p.x+j]=strip[p.reversed?13-j:j];
      }
    }

    if(digits.includes(null))
      throw Error('Incomplete locked chain.');

    return {
      id:i+1,
      digits:digits.join(''),
      width:chain.w,
      height:chain.h
    };
  });

  const exact=[];
  const partial=[];

  for(let i=0;i<chains.length;i++){

    for(let j=i+1;j<chains.length;j++){

      const a=chains[i].digits;

      for(const reversed of [false,true]){

        const b=reversed
          ?chains[j].digits.split('').reverse().join('')
          :chains[j].digits;

        for(let shift=1-b.length;shift<a.length;shift++){

          const start=Math.max(0,shift);
          const end=Math.min(a.length,shift+b.length);
          const overlap=end-start;

          let matched=0;
          let runStart=start;
          let run=0;
          let longest=0;
          let bestStart=start;

          for(let x=start;x<end;x++){

            if(a[x]===b[x-shift]){

              matched++;

              if(!run)runStart=x;

              if(++run>longest){
                longest=run;
                bestStart=runStart;
              }

            }else{

              run=0;
            }
          }

          if(matched!==overlap&&longest<minRun)
            continue;

          const item={
            i,j,reversed,shift,start,end,overlap,
            matched,longest,bestStart,
            sequence:a.slice(bestStart,bestStart+longest)
          };

          (matched===overlap?exact:partial).push(item);
        }
      }
    }
  }

  const rank=(u,v)=>
    v.longest-u.longest||
    v.matched/v.overlap-u.matched/u.overlap||
    v.matched-u.matched||
    u.i-v.i||
    u.j-v.j||
    Number(u.reversed)-Number(v.reversed)||
    u.shift-v.shift;

  return {
    chains,
    exact:exact.sort(rank),
    partial:partial.sort(rank)
  };
}
