import React, { useEffect, useRef, useState } from 'react';
import $ from 'jquery';
import 'jquery.ripples';

// Input state management
const useInputState = () => {
  const [input, setInput] = useState({
    keys: Array(230).fill(false),
    mouse: {
      left: false,
      right: false,
      middle: false,
      x: window.innerWidth / 2,
      y: window.innerHeight / 2
    }
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      setInput(prev => {
        const newKeys = [...prev.keys];
        newKeys[event.keyCode] = true;
        return { ...prev, keys: newKeys };
      });
    };

    const handleKeyUp = (event) => {
      setInput(prev => {
        const newKeys = [...prev.keys];
        newKeys[event.keyCode] = false;
        return { ...prev, keys: newKeys };
      });
    };

    const handleMouseDown = (event) => {
      setInput(prev => {
        const newMouse = { ...prev.mouse };
        if (event.button === 0) newMouse.left = true;
        if (event.button === 1) newMouse.middle = true;
        if (event.button === 2) newMouse.right = true;
        return { ...prev, mouse: newMouse };
      });
    };

    const handleMouseUp = (event) => {
      setInput(prev => {
        const newMouse = { ...prev.mouse };
        if (event.button === 0) newMouse.left = false;
        if (event.button === 1) newMouse.middle = false;
        if (event.button === 2) newMouse.right = false;
        return { ...prev, mouse: newMouse };
      });
    };

    const handleMouseMove = (event) => {
      setInput(prev => ({
        ...prev,
        mouse: {
          ...prev.mouse,
          x: event.clientX,
          y: event.clientY
        }
      }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return input;
};

// Segment class converted to functional approach
class Segment {
  constructor(parent, size, angle, range, stiffness) {
    this.isSegment = true;
    this.parent = parent;
    if (typeof parent.children === 'object') {
      parent.children.push(this);
    }
    this.children = [];
    this.size = size;
    this.relAngle = angle;
    this.defAngle = angle;
    this.absAngle = parent.absAngle + angle;
    this.range = range;
    this.stiffness = stiffness;
    this.updateRelative(false, true);
  }

  updateRelative(iter, flex) {
    this.relAngle = this.relAngle - 2 * Math.PI * Math.floor((this.relAngle - this.defAngle) / (2 * Math.PI) + 1/2);
    if (flex) {
      this.relAngle = Math.min(
        this.defAngle + this.range / 2,
        Math.max(
          this.defAngle - this.range / 2,
          (this.relAngle - this.defAngle) / this.stiffness + this.defAngle
        )
      );
    }
    this.absAngle = this.parent.absAngle + this.relAngle;
    this.x = this.parent.x + Math.cos(this.absAngle) * this.size;
    this.y = this.parent.y + Math.sin(this.absAngle) * this.size;
    if (iter) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].updateRelative(iter, flex);
      }
    }
  }

  draw(ctx, iter) {
    ctx.beginPath();
    ctx.moveTo(this.parent.x, this.parent.y);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();
    if (iter) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].draw(ctx, true);
      }
    }
  }

  follow(ctx, iter) {
    const x = this.parent.x;
    const y = this.parent.y;
    let dist = Math.sqrt((this.x - x) ** 2 + (this.y - y) ** 2);
    if (dist === 0) dist = 0.0001;
    this.x = x + this.size * (this.x - x) / dist;
    this.y = y + this.size * (this.y - y) / dist;
    this.absAngle = Math.atan2(this.y - y, this.x - x);
    this.relAngle = this.absAngle - this.parent.absAngle;
    this.updateRelative(false, true);
    if (iter) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].follow(ctx, true);
      }
    }
  }
}

// LimbSystem class
class LimbSystem {
  constructor(end, length, speed, creature) {
    this.end = end;
    this.length = Math.max(1, length);
    this.creature = creature;
    this.speed = speed;
    creature.systems.push(this);
    this.nodes = [];
    let node = end;
    for (let i = 0; i < length; i++) {
      this.nodes.unshift(node);
      node = node.parent;
      if (!node.isSegment) {
        this.length = i + 1;
        break;
      }
    }
    this.hip = this.nodes[0].parent;
  }

  moveTo(x, y) {
    this.nodes[0].updateRelative(true, true);
    let dist = Math.sqrt((x - this.end.x) ** 2 + (y - this.end.y) ** 2);
    let len = Math.max(0, dist - this.speed);
    for (let i = this.nodes.length - 1; i >= 0; i--) {
      const node = this.nodes[i];
      const ang = Math.atan2(node.y - y, node.x - x);
      node.x = x + len * Math.cos(ang);
      node.y = y + len * Math.sin(ang);
      x = node.x;
      y = node.y;
      len = node.size;
    }
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      node.absAngle = Math.atan2(node.y - node.parent.y, node.x - node.parent.x);
      node.relAngle = node.absAngle - node.parent.absAngle;
      for (let ii = 0; ii < node.children.length; ii++) {
        const childNode = node.children[ii];
        if (!this.nodes.includes(childNode)) {
          childNode.updateRelative(true, false);
        }
      }
    }
  }

  update(input) {
    this.moveTo(input.mouse.x, input.mouse.y);
  }
}

// LegSystem class
class LegSystem extends LimbSystem {
  constructor(end, length, speed, creature) {
    super(end, length, speed, creature);
    this.goalX = end.x;
    this.goalY = end.y;
    this.step = 0;
    this.forwardness = 0;

    this.reach = 0.9 * Math.sqrt((this.end.x - this.hip.x) ** 2 + (this.end.y - this.hip.y) ** 2);
    let relAngle = this.creature.absAngle - Math.atan2(this.end.y - this.hip.y, this.end.x - this.hip.x);
    relAngle -= 2 * Math.PI * Math.floor(relAngle / (2 * Math.PI) + 1/2);
    this.swing = -relAngle + (2 * (relAngle < 0) - 1) * Math.PI / 2;
    this.swingOffset = this.creature.absAngle - this.hip.absAngle;
  }

  update(input) {
    this.moveTo(this.goalX, this.goalY);
    if (this.step === 0) {
      const dist = Math.sqrt((this.end.x - this.goalX) ** 2 + (this.end.y - this.goalY) ** 2);
      if (dist > 1) {
        this.step = 1;
        this.goalX = this.hip.x + 
          this.reach * Math.cos(this.swing + this.hip.absAngle + this.swingOffset) + 
          (2 * Math.random() - 1) * this.reach / 2;
        this.goalY = this.hip.y + 
          this.reach * Math.sin(this.swing + this.hip.absAngle + this.swingOffset) + 
          (2 * Math.random() - 1) * this.reach / 2;
      }
    } else if (this.step === 1) {
      const theta = Math.atan2(this.end.y - this.hip.y, this.end.x - this.hip.x) - this.hip.absAngle;
      const dist = Math.sqrt((this.end.x - this.hip.x) ** 2 + (this.end.y - this.hip.y) ** 2);
      const forwardness2 = dist * Math.cos(theta);
      const dF = this.forwardness - forwardness2;
      this.forwardness = forwardness2;
      if (dF * dF < 1) {
        this.step = 0;
        this.goalX = this.hip.x + (this.end.x - this.hip.x);
        this.goalY = this.hip.y + (this.end.y - this.hip.y);
      }
    }
  }
}

// Creature class
class Creature {
  constructor(x, y, angle, fAccel, fFric, fRes, fThresh, rAccel, rFric, rRes, rThresh) {
    this.x = x;
    this.y = y;
    this.absAngle = angle;
    this.fSpeed = 0;
    this.fAccel = fAccel;
    this.fFric = fFric;
    this.fRes = fRes;
    this.fThresh = fThresh;
    this.rSpeed = 0;
    this.rAccel = rAccel;
    this.rFric = rFric;
    this.rRes = rRes;
    this.rThresh = rThresh;
    this.children = [];
    this.systems = [];
  }

  follow(ctx, x, y) {
    const dist = Math.sqrt((this.x - x) ** 2 + (this.y - y) ** 2);
    const angle = Math.atan2(y - this.y, x - this.x);
    let accel = this.fAccel;
    
    if (this.systems.length > 0) {
      let sum = 0;
      for (let i = 0; i < this.systems.length; i++) {
        sum += this.systems[i].step === 0 ? 1 : 0;
      }
      accel *= sum / this.systems.length;
    }
    
    this.fSpeed += accel * (dist > this.fThresh);
    this.fSpeed *= 1 - this.fRes;
    const speed = Math.max(0, this.fSpeed - this.fFric);

    let dif = this.absAngle - angle;
    dif -= 2 * Math.PI * Math.floor(dif / (2 * Math.PI) + 1/2);
    if (Math.abs(dif) > this.rThresh && dist > this.fThresh) {
      this.rSpeed -= this.rAccel * (2 * (dif > 0) - 1);
    }
    this.rSpeed *= 1 - this.rRes;
    if (Math.abs(this.rSpeed) > this.rFric) {
      this.rSpeed -= this.rFric * (2 * (this.rSpeed > 0) - 1);
    } else {
      this.rSpeed = 0;
    }

    this.absAngle += this.rSpeed;
    this.absAngle -= 2 * Math.PI * Math.floor(this.absAngle / (2 * Math.PI) + 1/2);
    this.x += speed * Math.cos(this.absAngle);
    this.y += speed * Math.sin(this.absAngle);
    this.absAngle += Math.PI;
    
    for (let i = 0; i < this.children.length; i++) {
      this.children[i].follow(ctx, true, true);
    }
    for (let i = 0; i < this.systems.length; i++) {
      this.systems[i].update({ mouse: { x, y } });
    }
    this.absAngle -= Math.PI;
    this.draw(ctx, true);
  }

  draw(ctx, iter) {
    const r = 4;
    ctx.beginPath();
    ctx.arc(
      this.x,
      this.y,
      r,
      Math.PI / 4 + this.absAngle,
      7 * Math.PI / 4 + this.absAngle
    );
    ctx.moveTo(
      this.x + r * Math.cos(7 * Math.PI / 4 + this.absAngle),
      this.y + r * Math.sin(7 * Math.PI / 4 + this.absAngle)
    );
    ctx.lineTo(
      this.x + r * Math.cos(this.absAngle) * Math.SQRT2,
      this.y + r * Math.sin(this.absAngle) * Math.SQRT2
    );
    ctx.lineTo(
      this.x + r * Math.cos(Math.PI / 4 + this.absAngle),
      this.y + r * Math.sin(Math.PI / 4 + this.absAngle)
    );
    ctx.stroke();
    if (iter) {
      for (let i = 0; i < this.children.length; i++) {
        this.children[i].draw(ctx, true);
      }
    }
  }
}

// Setup functions
const setupLizard = (critterRef, ctx, size, legs, tail) => {
  const s = size;
  critterRef.current = new Creature(
    window.innerWidth / 2,
    window.innerHeight / 2,
    0,
    s * 10,
    s * 2,
    0.5,
    16,
    0.5,
    0.085,
    0.5,
    0.3
  );
  
  let spinal = critterRef.current;
  
  // Neck
  for (let i = 0; i < 6; i++) {
    spinal = new Segment(spinal, s * 4, 0, (3.1415 * 2) / 3, 1.1);
    for (let ii = -1; ii <= 1; ii += 2) {
      let node = new Segment(spinal, s * 3, ii, 0.1, 2);
      for (let iii = 0; iii < 3; iii++) {
        node = new Segment(node, s * 0.1, -ii * 0.1, 0.1, 2);
      }
    }
  }
  
  // Torso & legs
  for (let i = 0; i < legs; i++) {
    if (i > 0) {
      for (let ii = 0; ii < 6; ii++) {
        spinal = new Segment(spinal, s * 4, 0, 1.571, 1.5);
        for (let iii = -1; iii <= 1; iii += 2) {
          let node = new Segment(spinal, s * 3, iii * 1.571, 0.1, 1.5);
          for (let iv = 0; iv < 3; iv++) {
            node = new Segment(node, s * 3, -iii * 0.3, 0.1, 2);
          }
        }
      }
    }
    for (let ii = -1; ii <= 1; ii += 2) {
      let node = new Segment(spinal, s * 12, ii * 0.785, 0, 8); // Hip
      node = new Segment(node, s * 16, -ii * 0.785, 6.28, 1); // Humerus
      node = new Segment(node, s * 16, ii * 1.571, 3.1415, 2); // Forearm
      for (let iii = 0; iii < 4; iii++) {
        new Segment(node, s * 4, (iii / 3 - 0.5) * 1.571, 0.1, 4);
      }
      new LegSystem(node, 3, s * 12, critterRef.current);
    }
  }
  
  // Tail
  for (let i = 0; i < tail; i++) {
    spinal = new Segment(spinal, s * 4, 0, (3.1415 * 2) / 3, 1.1);
    for (let ii = -1; ii <= 1; ii += 2) {
      let node = new Segment(spinal, s * 3, ii, 0.1, 2);
      for (let iii = 0; iii < 3; iii++) {
        node = new Segment(node, s * 3 * (tail - i) / tail, -ii * 0.1, 0.1, 2);
      }
    }
  }
};

const ReptileInteractiveCursor = () => {
  const canvasRef = useRef(null);
  const critterRef = useRef(null);
  const animationRef = useRef(null);
  const input = useInputState();
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = 'white';
    
    // Initialize ripples
    try {
      if (window.jQuery && typeof $(canvas).ripples === 'function') {
        $('#hero').ripples({
          resolution: 512,
          dropRadius: 20,
          perturbance: 0.03,
        });
      }
    } catch (e) {
      console.warn('Ripples init failed', e);
    }
    
    // Resize canvas
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Setup creature
    const legNum = Math.floor(1 + Math.random() * 12);
    setupLizard(critterRef, ctx, 8 / Math.sqrt(legNum), legNum, Math.floor(4 + Math.random() * legNum * 8));
    
    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (critterRef.current) {
        critterRef.current.follow(ctx, input.mouse.x, input.mouse.y);
      }
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [input]);
  
  return (
    <div>
      <div id="hero">
        <div className="innerwater"></div>
        <canvas 
          ref={canvasRef} 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 12,
            pointerEvents: 'none'
          }}
        />
      </div>
      <p>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Reprehenderit, 
        quas! Quisquam, voluptatum. Quisquam, voluptatum. Quisquam, voluptatum. 
        Quisquam, voluptatum. Quisquam, voluptatum. Quisquam, voluptatum. 
        Quisquam, voluptatum. Quisquam, voluptatum. Quisquam, voluptatum. 
        Quisquam, voluptatum. Quisquam, voluptatum. Quisquam, voluptatum.
      </p>
      
      <style jsx>{`
        * { 
          box-sizing: border-box; 
          margin: 0; 
          padding: 0; 
        }
        
        #hero {
          width: 100%;
          height: 50vh;
          background-color: aqua !important;
          position: relative;
          overflow: hidden;
        }
        
        .innerwater {
          height: 100%;
          width: 100%;
          position: absolute;
          background: url("https://placehold.co/1200x600/aqua/white?text=Reptile+Background") center / cover no-repeat;
          z-index: 5;
        }
        
        body { 
          font-family: system-ui, Arial, sans-serif; 
          background: #111; 
          color: #eee; 
          line-height: 1.6; 
          padding: 20px; 
        }
        
        p { 
          max-width: 900px; 
          margin: 20px 0; 
        }
      `}</style>
    </div>
  );
};

export default ReptileInteractiveCursor;