"use client";

import { useEffect, useRef, useState } from "react";

const S = Math.SQRT2;
const W = 12;
const H = 7.5;

const PIECES = [
  {
    id: "green",
    color: "#e53935",
    points: [[0,0],[4,0],[2,2]],
    target: [2*S,0],
  },
  {
    id: "orange",
    color: "#fb8c00",
    points: [[0,0],[2,2],[0,2]],
    target: [3*S,3*S],
  },
  {
    id: "yellow",
    color: "#fdd835",
    points: [[0,2],[2,2],[3,3],[2,4],[0,4]],
    target: [2*S,2*S],
  },
  {
    id: "blue",
    color: "#43a047",
    points: [[4,0],[4,4],[2,4],[3,3],[2,2]],
    target: [3*S,3*S],
  },
  {
    id: "pink",
    color: "#1e88e5",
    points: [[0,0],[S,0],[S,S],[0,S]],
    target: [2*S,0],
  },
].map(piece => {
  const center = [
    piece.points.reduce((sum,p) => sum+p[0],0)
      / piece.points.length,
    piece.points.reduce((sum,p) => sum+p[1],0)
      / piece.points.length,
  ];

  return {
    ...piece,
    center,
    local: piece.points.map(([x,y]) => [
      x-center[0],
      y-center[1],
    ]),
  };
});

function rotatePoint(x,y,angle) {
  const t = angle * Math.PI / 180;

  return [
    x*Math.cos(t)-y*Math.sin(t),
    x*Math.sin(t)+y*Math.cos(t),
  ];
}

function poseFromVertex(piece,x,y,angle) {
  const [dx,dy] = rotatePoint(
    piece.local[0][0],
    piece.local[0][1],
    angle
  );

  return {
    x: x-dx,
    y: y-dy,
    angle,
  };
}

function vertices(piece,pose) {
  return piece.local.map(([x,y]) => {
    const [u,v] = rotatePoint(x,y,pose.angle);
    return [u+pose.x,v+pose.y];
  });
}

function initialPoses() {
  const positions = [
    [3,1.65,0],
    [6.3,1.65,90],
    [3,5.25,0],
    [9.25,4.65,0],
    [6.3,5.5,0],
  ];

  return Object.fromEntries(
    PIECES.map((piece,i) => [
      piece.id,
      {
        x: positions[i][0],
        y: positions[i][1],
        angle: positions[i][2],
      },
    ])
  );
}

function solutionPoses(mode) {
  const poses = {};

  if (mode === "four") {
    for (const piece of PIECES) {
      if (piece.id === "pink") {
        poses[piece.id] = {
          x: 9,
          y: H/2,
          angle: 0,
        };
      } else {
        poses[piece.id] = {
          x: 2+piece.center[0],
          y: (H-4)/2+piece.center[1],
          angle: 0,
        };
      }
    }
  } else {
    const left = (W-3*S)/2;
    const top = (H-3*S)/2;

    for (const piece of PIECES) {
      poses[piece.id] = poseFromVertex(
        piece,
        left+piece.target[0],
        top+piece.target[1],
        piece.id === "pink" ? 0 : 135
      );
    }
  }

  return poses;
}

function constrain(piece,pose) {
  const points = vertices(piece,pose);

  const minX = Math.min(...points.map(p=>p[0]));
  const maxX = Math.max(...points.map(p=>p[0]));
  const minY = Math.min(...points.map(p=>p[1]));
  const maxY = Math.max(...points.map(p=>p[1]));

  return {
    ...pose,
    x: pose.x
      + Math.max(0,0.08-minX)
      - Math.max(0,maxX-W+0.08),
    y: pose.y
      + Math.max(0,0.08-minY)
      - Math.max(0,maxY-H+0.08),
  };
}

const buttonStyle = {
  background: "linear-gradient(155deg,#353638,#202123)",
  border: "1px solid rgba(201,165,106,0.55)",
  borderRadius: "6px",
  color: "#ead7a4",
  fontFamily: "inherit",
  fontSize: "0.95rem",
  padding: "10px 14px",
  cursor: "pointer",
};


// ==================================================
// Geometric snapping
// ==================================================

const COLOR_NAMES = {
  green: "red",
  orange: "orange",
  yellow: "yellow",
  blue: "green",
  pink: "blue",
};

const ANGLE_TOLERANCE = 8;
const SNAP_PIXELS = 24;
const EPS = 1e-8;

function shortestAngle(angle) {
  return ((angle+180)%360+360)%360-180;
}

function edges(points) {
  return points.map((a,i)=>[
    a,points[(i+1)%points.length]
  ]);
}


function clockwiseEdgeCycle(piece) {
  const normalize = angle =>
    ((angle%360)+360)%360;

  const directions = edges(piece.local).map(([a,b])=>
    Math.atan2(
      b[1]-a[1],
      b[0]-a[0]
    )*180/Math.PI
  );

  // Use a material edge of the polygon as the
  // reference, never a global horizontal axis.

  const reference = directions[0];

  const offsets = directions
    .map(angle=>normalize(reference-angle))
    .map(angle=>
      Math.abs(angle-360)<1e-7 ? 0 : angle
    )
    .sort((a,b)=>a-b)
    .filter((angle,i,all)=>
      i===0 || Math.abs(angle-all[i-1])>1e-7
    );

  return offsets.map((angle,i)=>
    i===offsets.length-1
      ? 360-angle
      : offsets[i+1]-angle
  );
}



function insideWorkspace(piece,pose) {
  return vertices(piece,pose).every(([x,y])=>
    x>=-EPS && x<=W+EPS &&
    y>=-EPS && y<=H+EPS
  );
}

// The green concave polygon is decomposed into
// three triangles. The other pieces are convex.

function triangles(piece,pose) {
  const p = vertices(piece,pose);

  const indices = piece.id==="blue"
    ? [[0,1,3],[1,2,3],[0,3,4]]
    : Array.from(
        {length:p.length-2},
        (_,i)=>[0,i+1,i+2]
      );

  return indices.map(t=>t.map(i=>p[i]));
}

// Separating-axis theorem for triangle interiors.
// Shared edges and shared vertices are permitted.

function trianglesOverlap(a,b) {
  for (const [u,v] of [...edges(a),...edges(b)]) {
    const dx = v[0]-u[0];
    const dy = v[1]-u[1];
    const length = Math.hypot(dx,dy);

    if (length<EPS) continue;

    const nx = -dy/length;
    const ny = dx/length;

    const pa = a.map(p=>p[0]*nx+p[1]*ny);
    const pb = b.map(p=>p[0]*nx+p[1]*ny);

    const overlap =
      Math.min(Math.max(...pa),Math.max(...pb))
      -Math.max(Math.min(...pa),Math.min(...pb));

    if (overlap<=EPS) return false;
  }

  return true;
}

function overlapsAnother(piece,pose,poses) {
  const moving = triangles(piece,pose);

  for (const other of PIECES) {
    if (other.id===piece.id) continue;

    const fixed = triangles(
      other,poses[other.id]
    );

    for (const a of moving) {
      for (const b of fixed) {
        if (trianglesOverlap(a,b)) return true;
      }
    }
  }

  return false;
}

function snapAngle(angle) {
  const target = Math.round(angle/45)*45;

  return Math.abs(target-angle)<=ANGLE_TOLERANCE
    ? target
    : angle;
}

function snapPosition(piece,raw,poses,tolerance) {
  const rawPoints = vertices(piece,raw);
  const movingEdges = edges(rawPoints);

  let best = null;
  let bestScore = Infinity;

  function consider(candidate,registered) {
    const points = vertices(piece,candidate);

    // Limit the complete rigid transformation,
    // including displacement caused by rotation.

    const displacement = Math.max(
      ...points.map((p,i)=>
        Math.hypot(
          p[0]-rawPoints[i][0],
          p[1]-rawPoints[i][1]
        )
      )
    );

    if (displacement>tolerance+EPS) return;

    // Prefer precise edge registration when the
    // required tangential adjustment is small.

    const score = displacement -
      (registered ? tolerance*0.35 : 0);

    if (score>=bestScore) return;

    if (!insideWorkspace(piece,candidate)) {
      return;
    }

    if (overlapsAnother(piece,candidate,poses)) {
      return;
    }

    best = candidate;
    bestScore = score;
  }

  for (const other of PIECES) {
    if (other.id===piece.id) continue;

    const fixedPoints = vertices(
      other,poses[other.id]
    );

    for (const [a,b] of edges(fixedPoints)) {
      const fx = b[0]-a[0];
      const fy = b[1]-a[1];

      const fixedLength = Math.hypot(fx,fy);

      if (fixedLength<EPS) continue;

      // Unit tangent and normal of the fixed edge.

      const tx = fx/fixedLength;
      const ty = fy/fixedLength;

      const nx = -ty;
      const ny = tx;

      const targetAngle = Math.atan2(
        -fy,-fx
      )*180/Math.PI;

      for (
        let index=0;
        index<movingEdges.length;
        index++
      ) {
        const [c,d] = movingEdges[index];

        const movingLength = Math.hypot(
          d[0]-c[0],
          d[1]-c[1]
        );

        if (movingLength<EPS) continue;

        const movingAngle = Math.atan2(
          d[1]-c[1],
          d[0]-c[0]
        )*180/Math.PI;

        // Opposite directed edge orientations
        // place their local interiors on opposite
        // sides of the shared supporting line.

        const delta = shortestAngle(
          targetAngle-movingAngle
        );

        if (
          Math.abs(delta)>ANGLE_TOLERANCE
        ) continue;

        const rotated = {
          ...raw,
          angle:raw.angle+delta,
        };

        const rotatedPoints = vertices(
          piece,rotated
        );

        const u = rotatedPoints[index];

        const v = rotatedPoints[
          (index+1)%rotatedPoints.length
        ];

        // Perpendicular translation required
        // to establish exact edge collinearity.

        const normalShift =
          (a[0]-u[0])*nx+
          (a[1]-u[1])*ny;

        if (
          Math.abs(normalShift)>tolerance
        ) continue;

        // Project the moving edge onto the
        // stationary edge's tangent coordinate.

        const project = p=>
          (p[0]-a[0])*tx+
          (p[1]-a[1])*ty;

        const low = Math.min(
          project(u),project(v)
        );

        const high = Math.max(
          project(u),project(v)
        );

        function sharedLength(shift) {
          return Math.max(0,
            Math.min(
              fixedLength,high+shift
            )-
            Math.max(0,low+shift)
          );
        }

        // Require a meaningful interval of
        // edge contact, never corner-only contact.

        const minimumContact =
          Math.min(
            fixedLength,movingLength
          )*0.10;

        function align(tangentShift,registered) {
          if (
            sharedLength(tangentShift)
              <minimumContact-EPS
          ) return;

          const candidate = {
            ...rotated,

            x:rotated.x+
              normalShift*nx+
              tangentShift*tx,

            y:rotated.y+
              normalShift*ny+
              tangentShift*ty,
          };

          consider(candidate,registered);
        }

        // First preserve the intended position
        // along the stationary edge exactly.

        align(0,false);

        // Precise endpoint registration is allowed
        // ONLY within an established edge match.
        // It cannot produce a vertex-only snap.

        if (sharedLength(0)<minimumContact-EPS) {
          continue;
        }

        const shifts = [
          -low,
          fixedLength-high,
        ];

        for (const shift of shifts) {
          if (
            Math.abs(shift)<=tolerance*0.5
          ) {
            align(shift,true);
          }
        }
      }
    }
  }

  return best || raw;
}


// ==================================================
// Interactive viewer
// ==================================================

export default function FiveBlockPuzzleViewer() {
  const svgRef = useRef(null);
  const gestureRef = useRef(null);
  const animationRef = useRef(null);
  const lastTapRef = useRef(null);

  const [state,setState] = useState(()=>({
    poses: initialPoses(),
    mode: "manual",
  }));

  const stateRef = useRef(state);
  const {poses,mode} = state;

  const [selected,setSelected] = useState(null);
  const [snap,setSnap] = useState(true);

  const history = useRef({
    past: [],
    future: [],
  });

  const [,refreshHistory] = useState(0);

  const canUndo = history.current.past.length>0;
  const canRedo = history.current.future.length>0;

  function update(next) {
    stateRef.current = next;
    setState(next);
  }

  function remember(before,after) {
    if (
      JSON.stringify(before)===
      JSON.stringify(after)
    ) return;

    history.current.past.push(before);

    if (history.current.past.length>100) {
      history.current.past.shift();
    }

    history.current.future = [];
    refreshHistory(v=>v+1);
  }

  function commit(before,after) {
    remember(before,after);
    update(after);
  }

  function finishAnimation() {
    const animation = animationRef.current;

    if (!animation) return;

    cancelAnimationFrame(animation.frame);
    animationRef.current = null;

    update(animation.target);
  }

  useEffect(()=>{
    return ()=>{
      const animation = animationRef.current;

      if (animation) {
        cancelAnimationFrame(animation.frame);
      }
    };
  },[]);

  function cancelGesture() {
    const drag = gestureRef.current;

    if (!drag) return;

    gestureRef.current = null;
    update(drag.before);

    const svg = svgRef.current;

    if (svg?.hasPointerCapture(drag.pointer)) {
      svg.releasePointerCapture(drag.pointer);
    }
  }

  function undo() {
    cancelGesture();
    finishAnimation();

    if (!history.current.past.length) return;

    history.current.future.push(stateRef.current);
    update(history.current.past.pop());

    setSelected(null);
    lastTapRef.current = null;
    refreshHistory(v=>v+1);
  }

  function redo() {
    cancelGesture();
    finishAnimation();

    if (!history.current.future.length) return;

    history.current.past.push(stateRef.current);
    update(history.current.future.pop());

    setSelected(null);
    lastTapRef.current = null;
    refreshHistory(v=>v+1);
  }

  function animateTo(targetPoses,nextMode,selection=null) {
    cancelGesture();
    finishAnimation();

    const before = stateRef.current;

    const target = {
      poses: targetPoses,
      mode: nextMode,
    };

    remember(before,target);
    setSelected(selection);
    lastTapRef.current = null;

    const animation = {
      target,
      frame:null,
    };

    animationRef.current = animation;

    const start = performance.now();

    function frame(now) {
      if (animationRef.current!==animation) {
        return;
      }

      const t = Math.min(1,(now-start)/650);
      const e = t*t*(3-2*t);

      if (t===1) {
        animationRef.current = null;
        update(target);
        return;
      }

      const next = {};

      for (const piece of PIECES) {
        const a = before.poses[piece.id];
        const b = targetPoses[piece.id];

        next[piece.id] = {
          x: a.x+(b.x-a.x)*e,
          y: a.y+(b.y-a.y)*e,
          angle: a.angle+
            shortestAngle(b.angle-a.angle)*e,
        };
      }

      update({
        poses:next,
        mode:nextMode,
      });

      animation.frame = requestAnimationFrame(frame);
    }

    animation.frame = requestAnimationFrame(frame);
  }

  function svgPoint(event) {
    const svg = svgRef.current;
    const point = svg.createSVGPoint();

    point.x = event.clientX;
    point.y = event.clientY;

    return point.matrixTransform(
      svg.getScreenCTM().inverse()
    );
  }

  function snapTolerance() {
    const matrix = svgRef.current.getScreenCTM();

    const scale = Math.hypot(matrix.a,matrix.b);

    // Keep snapping consistent across screen sizes.
    // Cap the tolerance for very small mobile views.

    return Math.min(
      0.45,SNAP_PIXELS/Math.max(scale,EPS)
    );
  }

  function assistedPose(piece,raw,allPoses,enabled) {
    if (!enabled) return raw;

    return snapPosition(
      piece,raw,allPoses,snapTolerance()
    );
  }

  function startGesture(event,piece,type) {
    if (
      event.button!==0 ||
      gestureRef.current
    ) return;

    event.preventDefault();
    event.stopPropagation();

    finishAnimation();

    const before = stateRef.current;
    const pose = before.poses[piece.id];
    const p = svgPoint(event);

    gestureRef.current = {
      type,
      piece,
      before,
      pointer:event.pointerId,
      startX:p.x,
      startY:p.y,
      clientX:event.clientX,
      clientY:event.clientY,
      startAngle:Math.atan2(
        p.y-pose.y,p.x-pose.x
      )*180/Math.PI,
      handleOffset: type==="rotate" && handle
        ? [handle.x-pose.x,handle.y-pose.y]
        : null,
      moved:false,
    };

    setSelected(piece.id);

    svgRef.current.setPointerCapture(
      event.pointerId
    );
  }

  function moveGesture(event) {
    const drag = gestureRef.current;

    if (
      !drag ||
      event.pointerId!==drag.pointer
    ) return;

    if (
      !drag.moved &&
      Math.hypot(
        event.clientX-drag.clientX,
        event.clientY-drag.clientY
      )<3
    ) return;

    const piece = drag.piece;
    const original = drag.before.poses[piece.id];
    const p = svgPoint(event);

    let raw;

    if (drag.type==="rotate") {
      const angle = Math.atan2(
        p.y-original.y,p.x-original.x
      )*180/Math.PI;

      let targetAngle = original.angle+
        shortestAngle(angle-drag.startAngle);

      if (snap && !event.altKey) {
        targetAngle = snapAngle(targetAngle);
      }

      raw = {
        ...original,
        angle:targetAngle,
      };
    } else {
      raw = {
        ...original,
        x:original.x+p.x-drag.startX,
        y:original.y+p.y-drag.startY,
      };
    }

    raw = constrain(piece,raw);

    const next = assistedPose(
      piece,
      raw,
      drag.before.poses,
      snap && !event.altKey
    );

    drag.moved = true;

    update({
      mode:"manual",
      poses:{
        ...drag.before.poses,
        [piece.id]:next,
      },
    });
  }

  function rotatePiece(id,delta) {
    cancelGesture();
    finishAnimation();

    const before = stateRef.current;
    const piece = PIECES.find(p=>p.id===id);
    const pose = before.poses[id];

    const raw = constrain(piece,{
      ...pose,
      angle:pose.angle+delta,
    });

    const next = assistedPose(
      piece,raw,before.poses,snap
    );

    commit(before,{
      mode:"manual",
      poses:{
        ...before.poses,
        [id]:next,
      },
    });

    setSelected(id);
  }

  function advanceClockwise(id) {
    cancelGesture();
    finishAnimation();

    const before = stateRef.current;
    const piece = PIECES.find(p=>p.id===id);
    const pose = before.poses[id];

    const cycle = clockwiseEdgeCycle(piece);

    const index =
      (pose.edgeStep ?? 0)%cycle.length;

    const delta = cycle[index];

    // Preserve the center exactly.
    // Do not apply snapping or translation.

    const target = {
      ...before.poses,
      [id]: {
        ...pose,
        angle: pose.angle+delta,
        edgeStep: (index+1)%cycle.length,
      },
    };

    animateTo(target,"manual",id);
  }

  function endGesture(event) {
    const drag = gestureRef.current;

    if (
      !drag ||
      event.pointerId!==drag.pointer
    ) return;

    gestureRef.current = null;

    if (event.type==="pointercancel") {
      update(drag.before);
      return;
    }

    if (drag.moved) {
      lastTapRef.current = null;
      remember(drag.before,stateRef.current);
      return;
    }

    // Two quick clicks or taps on the same piece
    // rotate it by 45 degrees.

    if (
      drag.type==="translate" &&
      event.type==="pointerup"
    ) {
      const now = performance.now();
      const previous = lastTapRef.current;

      if (
        previous &&
        previous.id===drag.piece.id &&
        now-previous.time<320
      ) {
        lastTapRef.current = null;
        advanceClockwise(drag.piece.id);
      } else {
        lastTapRef.current = {
          id:drag.piece.id,
          time:now,
        };
      }
    }
  }

  function keyboardMove(event,piece) {
    const key = event.key.toLowerCase();

    if (key==="r") {
      event.preventDefault();

      rotatePiece(
        piece.id,event.shiftKey ? -45 : 45
      );

      return;
    }

    const direction = {
      ArrowLeft:[-1,0],
      ArrowRight:[1,0],
      ArrowUp:[0,-1],
      ArrowDown:[0,1],
    }[event.key];

    if (!direction) return;

    event.preventDefault();

    cancelGesture();
    finishAnimation();

    const before = stateRef.current;
    const pose = before.poses[piece.id];
    const step = event.shiftKey ? 0.25 : 0.05;

    const next = constrain(piece,{
      ...pose,
      x:pose.x+direction[0]*step,
      y:pose.y+direction[1]*step,
    });

    commit(before,{
      mode:"manual",
      poses:{
        ...before.poses,
        [piece.id]:next,
      },
    });

    setSelected(piece.id);
  }

  const selectedPiece = PIECES.find(
    p=>p.id===selected
  );

  const drawOrder = [
    ...PIECES.filter(p=>p.id!==selected),
    ...PIECES.filter(p=>p.id===selected),
  ];

  let handle = null;

  if (selectedPiece) {
    const pose = poses[selected];
    const points = vertices(selectedPiece,pose);

    const top = Math.min(...points.map(p=>p[1]));
    const bottom = Math.max(...points.map(p=>p[1]));

    handle = {
      x:pose.x,
      y:top>0.65
        ? top-0.40
        : Math.min(H-0.20,bottom+0.40),
      cx:pose.x,
      cy:pose.y,
    };

    const drag = gestureRef.current;

    if (
      drag?.type==="rotate" &&
      drag.handleOffset
    ) {
      const delta = pose.angle-
        drag.before.poses[selected].angle;

      const [x,y] = rotatePoint(
        drag.handleOffset[0],
        drag.handleOffset[1],
        delta
      );

      handle.x = pose.x+x;
      handle.y = pose.y+y;
    }
  }

  function controlStyle(enabled=true,active=false) {
    return {
      ...buttonStyle,
      opacity:enabled ? 1 : 0.4,
      background:active
        ? "#50452e"
        : buttonStyle.background,
    };
  }

  return (
    <div style={{
      margin:"20px 0",
      border:"1px solid rgba(201,165,106,0.35)",
      borderRadius:"10px",
      overflow:"hidden",
      background:"#18191b",
      color:"#eee8dc",
    }}>

      <div style={{
        display:"flex",
        flexWrap:"wrap",
        gap:"10px",
        padding:"14px",
        borderBottom:"1px solid #41413e",
      }}>
        <button
          type="button"
          style={controlStyle()}
          onClick={()=>animateTo(
            initialPoses(),"manual"
          )}
        >
          Reset
        </button>

        <button
          type="button"
          disabled={!canUndo}
          style={controlStyle(canUndo)}
          onClick={undo}
        >
          ↶ Undo
        </button>

        <button
          type="button"
          disabled={!canRedo}
          style={controlStyle(canRedo)}
          onClick={redo}
        >
          Redo ↷
        </button>

        <button
          type="button"
          disabled={!selected}
          style={controlStyle(Boolean(selected))}
          onClick={()=>rotatePiece(selected,-45)}
        >
          ↶ Rotate 45°
        </button>

        <button
          type="button"
          disabled={!selected}
          style={controlStyle(Boolean(selected))}
          onClick={()=>rotatePiece(selected,45)}
        >
          Rotate 45° ↷
        </button>

        <label style={{
          display:"flex",
          alignItems:"center",
          gap:"8px",
          marginLeft:"auto",
          cursor:"pointer",
          color:"#d8d0c0",
        }}>
          <input
            type="checkbox"
            checked={snap}
            onChange={event=>
              setSnap(event.target.checked)
            }
            style={{accentColor:"#c9a56a"}}
          />

          Snap edges
        </label>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        aria-label="Interactive five block geometric puzzle"
        onPointerMove={moveGesture}
        onPointerUp={endGesture}
        onPointerCancel={endGesture}
        onLostPointerCapture={endGesture}
        onPointerDown={event=>{
          if (event.target===event.currentTarget) {
            setSelected(null);
            lastTapRef.current = null;
          }
        }}
        style={{
          display:"block",
          width:"100%",
          touchAction:"none",
          userSelect:"none",
          WebkitTapHighlightColor:"transparent",
          background:"#191b1d",
          overflow:"hidden",
        }}
      >
        {drawOrder.map(piece=>{
          const pose = poses[piece.id];
          const active = selected===piece.id;

          return (
            <g
              key={piece.id}
              transform={
                `translate(${pose.x} ${pose.y}) `+
                `rotate(${pose.angle})`
              }
              onPointerDown={event=>
                startGesture(event,piece,"translate")
              }
              onFocus={()=>setSelected(piece.id)}
              onKeyDown={event=>
                keyboardMove(event,piece)
              }
              tabIndex={0}
              aria-label={
                `${COLOR_NAMES[piece.id]} puzzle piece`
              }
              style={{
                cursor:"grab",
                outline:"none",
                WebkitTapHighlightColor:"transparent",
              }}
            >
              <polygon
                points={piece.local
                  .map(p=>p.join(","))
                  .join(" ")}
                fill={piece.color}
                stroke={active ? "#fff4dc" : "#252525"}
                strokeWidth={active ? 0.022 : 0.012}
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {handle && selectedPiece ? (
          <g>
            <line
              x1={handle.cx}
              y1={handle.cy}
              x2={handle.x}
              y2={handle.y}
              stroke="#ead7a4"
              strokeWidth={0.014}
              strokeDasharray="0.07 0.06"
              pointerEvents="none"
            />

            <circle
              cx={handle.cx}
              cy={handle.cy}
              r={0.035}
              fill="#ead7a4"
              pointerEvents="none"
            />

            <g
              transform={
                `translate(${handle.x} ${handle.y})`
              }
              onPointerDown={event=>
                startGesture(
                  event,selectedPiece,"rotate"
                )
              }
              style={{cursor:"grab"}}
            >
              <circle
                r={0.24}
                fill="transparent"
              />

              <circle
                r={0.17}
                fill="#252525"
                stroke="#ead7a4"
                strokeWidth={0.022}
              />

              <path
                d="M0.07 -0.04
                   A0.085 0.085 0 1 0 0.055 0.067
                   M0.01 -0.04
                   H0.085
                   V-0.115"
                fill="none"
                stroke="#ead7a4"
                strokeWidth={0.021}
                strokeLinecap="round"
                strokeLinejoin="round"
                pointerEvents="none"
              />
            </g>
          </g>
        ) : null}
      </svg>

      <div style={{
        display:"flex",
        justifyContent:"center",
        alignItems:"center",
        flexWrap:"wrap",
        gap:"10px",
        padding:"14px",
        borderTop:"1px solid #41413e",
      }}>
        <button
          type="button"
          style={controlStyle(true,mode==="four")}
          aria-pressed={mode==="four"}
          onClick={()=>animateTo(
            solutionPoses("four"),"four"
          )}
        >
          Four-piece solution
        </button>

        <button
          type="button"
          style={controlStyle(true,mode==="five")}
          aria-pressed={mode==="five"}
          onClick={()=>animateTo(
            solutionPoses("five"),"five"
          )}
        >
          Five-piece solution
        </button>
      </div>

      <div
        style={{
          textAlign:"center",
          padding:"10px 16px 16px",
          color:"#bfb6a5",
          fontSize:"0.9rem",
          lineHeight:1.5,
        }}
        aria-live="polite"
      >
        {mode==="four"
          ? "Four pieces form one square; the blue piece forms the second."
          : mode==="five"
            ? "All five pieces form one larger square."
            : "Drag to move. Double-click to rotate clockwise to the next side, or drag the circular handle to rotate freely."}
      </div>
    </div>
  );
}
