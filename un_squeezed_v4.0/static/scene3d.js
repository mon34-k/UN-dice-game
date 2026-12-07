/* V4.0 — Cinematic camera, lighting and event effects layered onto the existing V3 scene. */
(() => {
  'use strict';
  const THREE = window.THREE;
  if (!THREE) { console.error('Three.js 載入失敗，請確認網路可連線至 CDN。'); return; }
  const host = document.getElementById('scene3d');
  if (!host) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9e5f5);
  scene.fog = new THREE.Fog(0xb9e5f5, 28, 65);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  const cameraHome = { position: new THREE.Vector3(0, 20, 23), target: new THREE.Vector3(0, 0, 0) };
  camera.position.copy(cameraHome.position);
  camera.lookAt(cameraHome.target);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = true;
  renderer.info.autoReset = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x79966c, 2.0));
  const sun = new THREE.DirectionalLight(0xfff4d7, 3.0);
  sun.position.set(-10, 22, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  scene.add(sun);
  const fillLight = new THREE.DirectionalLight(0xd7f2ff, 0.85);
  fillLight.position.set(12, 10, -10); scene.add(fillLight);
  const boardGlow = new THREE.PointLight(0x9de8bd, 0.55, 28);
  boardGlow.position.set(0, 5, 0); scene.add(boardGlow);

  const mat = (color, roughness=0.82, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), mat(0x82b978));
  ground.rotation.x = -Math.PI/2; ground.position.y = -0.34; ground.receiveShadow = true; scene.add(ground);
  const boardMat = new THREE.MeshStandardMaterial({map: new THREE.TextureLoader().load('/static/assets/board.png'), roughness: 0.92});
  boardMat.map.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), boardMat);
  board.rotation.x = -Math.PI/2; board.position.y = -0.08; board.receiveShadow = true; board.castShadow = false; scene.add(board);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(18.25, .28, 12.25), mat(0x8b6035));
  rim.position.y = -0.25; rim.receiveShadow = true; rim.castShadow = true; scene.add(rim);

  // Stylized UN-inspired headquarters backdrop, built from simple geometry.
  const building = new THREE.Group();
  const glass = mat(0x8bb9d5, .35, .12), pale = mat(0xe6edf0), dark = mat(0x527b98);
  const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(13, 3.8, 1.25), glass); mainBlock.position.set(0, 1.7, -8.2); building.add(mainBlock);
  for (let i=0;i<17;i++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(.48, 2.65, .06), pale);
    win.position.set(-5.8+i*.72, 1.7, -7.54); building.add(win);
  }
  const tower = new THREE.Mesh(new THREE.BoxGeometry(3.1, 4.6, .55), dark); tower.position.set(0, 2.05, -7.45); building.add(tower);
  const emblem = new THREE.Mesh(new THREE.CircleGeometry(.95, 48), mat(0xd9edf7, .4)); emblem.position.set(0, 2.55, -7.12); building.add(emblem);
  const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(.72, .055, 8, 48), mat(0x4d83a4)); emblemRing.position.set(0,2.55,-7.04); building.add(emblemRing);
  scene.add(building);

  function addTree(x,z,s=1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13*s,.2*s,1.15*s,8), mat(0x795333)); trunk.position.y=.45*s; g.add(trunk);
    [[0,1.35,0,.68],[.35,1.8,0,.5],[-.35,1.72,.05,.48]].forEach(([a,b,c,r])=>{const leaf=new THREE.Mesh(new THREE.SphereGeometry(r*s,12,10),mat(0x3d9854));leaf.position.set(a*s,b*s,c*s);leaf.scale.set(1,1.15,.9);g.add(leaf)});
    g.position.set(x,0,z); g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g);
  }
  addTree(-11,-5,1.5); addTree(11,-5,1.45); addTree(-11,5,1.2); addTree(11,5,1.2);

  const characterGroups = new Map();
  const palette = [0xe58b4f,0x806bb2,0x45a4ae];
  function makeCharacter(character, colorIndex) {
    const group = new THREE.Group();
    const skin = mat(0xf1c69e), boot = mat(0x394b48), white = mat(0xf4f7f7), blue = mat(0x76b8d5), navy=mat(0x344c57), orange=mat(0xe87935), gray=mat(0x515b60), olive=mat(0x71814b), khaki=mat(0xb7a77c), metal=mat(0x9caeb3,.35,.65);
    const isResearch = character === '永續環保大使';
    const isEngineer = character === '聯合國實習生';
    const isSurvey = character === '地球守護者';
    const shirt = isResearch ? white : isEngineer ? gray : (isSurvey ? olive : olive);
    const accent = isResearch ? blue : isEngineer ? orange : khaki;
    const add = (geo, material, x,y,z,sx=1,sy=1,sz=1) => { const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;group.add(m);return m; };
    // Feet, legs, torso, head.
    add(new THREE.BoxGeometry(.3,.18,.43),boot,-.19,.13,.03); add(new THREE.BoxGeometry(.3,.18,.43),boot,.19,.13,.03);
    add(new THREE.CapsuleGeometry(.115,.53,4,8),accent,-.19,.48,0); add(new THREE.CapsuleGeometry(.115,.53,4,8),accent,.19,.48,0);
    add(new THREE.BoxGeometry(.62,.75,.34),shirt,0,1.05,0,.95,1,0.85);
    add(new THREE.BoxGeometry(.66,.12,.36),accent,0,.75,0);
    add(new THREE.SphereGeometry(.29,20,16),skin,0,1.68,0,1,1.08,.9);
    // Hair cap and eyes.
    add(new THREE.SphereGeometry(.295,16,12,0,Math.PI*2,0,Math.PI/2),mat(0x493b32),0,1.83,-.01,1,.7,1);
    add(new THREE.SphereGeometry(.035,10,8),navy,-.1,1.69,.255); add(new THREE.SphereGeometry(.035,10,8),navy,.1,1.69,.255);
    // Arms, hands.
    add(new THREE.CapsuleGeometry(.095,.48,4,8),shirt,-.39,1.06,0,1,1,1).rotation.z=-.18;
    add(new THREE.CapsuleGeometry(.095,.48,4,8),shirt,.39,1.06,0,1,1,1).rotation.z=.18;
    add(new THREE.SphereGeometry(.105,12,10),skin,-.43,.77,.02); add(new THREE.SphereGeometry(.105,12,10),skin,.43,.77,.02);
    // Profession-specific equipment.
    if (isResearch) {
      add(new THREE.BoxGeometry(.28,.34,.07),mat(0x344e62,.3),.22,1.02,.2); // tablet
      add(new THREE.TorusGeometry(.29,.035,8,24),metal,0,1.7,.18,1, .55,1); // smart glasses
      add(new THREE.BoxGeometry(.12,.18,.1),blue,-.39,1.15,.02);
    } else if (isEngineer) {
      add(new THREE.BoxGeometry(.64,.14,.34),orange,0,.78,-.02);
      add(new THREE.BoxGeometry(.13,.3,.14),metal,-.28,.83,.22);
      add(new THREE.BoxGeometry(.13,.3,.14),metal,.28,.83,.22);
      add(new THREE.TorusGeometry(.28,.035,8,24),orange,0,1.71,.16,1,.5,1);
    } else if (isSurvey) {
      add(new THREE.BoxGeometry(.48,.58,.22),khaki,0,1.12,-.23);
      add(new THREE.BoxGeometry(.18,.2,.1),mat(0x4c7182),.22,1.18,.2);
      add(new THREE.BoxGeometry(.18,.2,.1),mat(0x4c7182),-.22,1.18,.2);
    }
    // Soft circular base makes player pieces legible on the board.
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.09,32),mat(palette[colorIndex],.5));base.position.y=.02;base.castShadow=true;group.add(base);
    group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    return group;
  }

  const coords={0:[7.5,18],1:[19,18],2:[33,18],3:[48,18],4:[63,18],5:[79,18],6:[92,29],7:[78,29],8:[62,29],9:[47,29],10:[20,29],11:[9,42],12:[25,42],13:[42,42],14:[59,42],15:[78,42],16:[92,54],17:[78,54],18:[60,54],19:[42,54],20:[20,54],21:[9,66],22:[25,66],23:[42,66],24:[60,66],25:[78,66],26:[92,78],27:[78,78],28:[60,78],29:[42,78],30:[20,78],31:[20,90],32:[40,90],33:[60,90],34:[77,90],35:[91,90]};
  function worldPosition(position, offset=0) {
    const p=coords[Math.max(0,Math.min(35,position))]||[50,50];
    return new THREE.Vector3((p[0]-50)*.18 + offset, .02, (p[1]-50)*.12);
  }
  function updatePlayers(players=[]) {
    players.forEach((p,i)=>{
      let group=characterGroups.get(p.id);
      if(!group){group=makeCharacter(p.character,i);characterGroups.set(p.id,group);scene.add(group);}
      const pos=worldPosition(p.position, (i-(players.length-1)/2)*.62);
      group.position.set(pos.x,pos.y,pos.z);
      group.userData.playerName=p.name;
    });
    for(const [id,g] of characterGroups){if(!players.some(p=>p.id===id)){scene.remove(g);characterGroups.delete(id);}}
  }
  // V3.0 animation layer: retain the V2.0 scene and animate existing character groups.
  const bossFoot = new THREE.Group();
  const bootMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8,.72,2.6),mat(0x29343a,.55));
  bootMesh.position.set(0,.2,0); bossFoot.add(bootMesh);
  const sole = new THREE.Mesh(new THREE.BoxGeometry(1.9,.18,2.7),mat(0x11191d)); sole.position.set(0,-.22,.08); bossFoot.add(sole);
  bossFoot.position.set(13,5,3); bossFoot.rotation.y=-.35; bossFoot.visible=false; scene.add(bossFoot);
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
  const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let cameraBusy=false;
  function cameraTween(position,target,duration=720){
    const fromPos=camera.position.clone(), fromTarget=camera.userData.target?.clone()||new THREE.Vector3(0,0,0);
    const toPos=position.clone(), toTarget=target.clone(), start=performance.now();
    cameraBusy=true;
    return new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/duration),v=ease(t);camera.position.lerpVectors(fromPos,toPos,v);const look=fromTarget.clone().lerp(toTarget,v);camera.lookAt(look);camera.userData.target=look;if(t<1)requestAnimationFrame(tick);else{cameraBusy=false;resolve();}}requestAnimationFrame(tick);});
  }
  async function cameraFront(player){const p=worldPosition(player.position);await cameraTween(new THREE.Vector3(p.x,p.y+4.7,p.z+8.6),new THREE.Vector3(p.x,p.y+1.0,p.z),620);}
  async function cameraSide(player,from,to){const a=worldPosition(from),b=worldPosition(to),mid=a.clone().add(b).multiplyScalar(.5);await cameraTween(new THREE.Vector3(mid.x+10.5,7.2,mid.z+4.8),new THREE.Vector3(mid.x,0.8,mid.z),720);}
  async function cameraHomeShot(){await cameraTween(cameraHome.position,cameraHome.target,760);}
  async function pulseTile(position,color=0xffd166){
    const p=worldPosition(position);const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.055,10,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));
    ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.11,p.z);scene.add(ring);
    const light=new THREE.PointLight(color,2.2,5);light.position.set(p.x,1.2,p.z);scene.add(light);
    const start=performance.now();await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/850);ring.scale.setScalar(1+t*1.8);ring.material.opacity=.95*(1-t);light.intensity=2.2*(1-t);if(t<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});
    scene.remove(ring,light);ring.geometry.dispose();ring.material.dispose();
  }
  const lerp=(a,b,t)=>a+(b-a)*t;
  function getGroup(player){let g=characterGroups.get(player.id);if(!g){g=makeCharacter(player.character,Math.max(0,player.id||0));characterGroups.set(player.id,g);scene.add(g);}return g;}
  async function walkPlayer(player,from,to,pace=170){
    const g=getGroup(player);const direction=to>=from?1:-1;const count=Math.abs(to-from);
    if(!count){g.position.copy(worldPosition(to));return;}
    for(let n=1;n<=count;n++){
      const a=worldPosition(from+(n-1)*direction),b=worldPosition(from+n*direction);
      const start=performance.now();
      await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/pace),v=ease(t);g.position.set(lerp(a.x,b.x,v),.02+Math.sin(v*Math.PI)*.24,lerp(a.z,b.z,v));g.rotation.z=Math.sin(v*Math.PI*2)*.055;if(t<1)requestAnimationFrame(tick);else{g.rotation.z=0;g.position.copy(b);resolve();}}requestAnimationFrame(tick);});
    }
  }
  async function bossKick(player){
    const g=getGroup(player);const original=g.position.clone();bossFoot.visible=true;bossFoot.position.set(original.x+5,4,original.z+1.8);bossFoot.rotation.z=-.2;
    const from=bossFoot.position.clone(),to=new THREE.Vector3(original.x+1.0,.7,original.z+.5),start=performance.now();
    await new Promise(resolve=>{function tick(now){const t=Math.min(1,(now-start)/620),v=ease(t);bossFoot.position.lerpVectors(from,to,v);bossFoot.rotation.z=lerp(-.2,.12,v);if(t<1)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});
    await new Promise(r=>setTimeout(r,180));bossFoot.visible=false;g.rotation.z=-.45;await walkPlayer(player,player.position,0,90);g.rotation.z=0;
  }
  async function animateTurn(beforePlayers,afterPlayers,record){
    afterPlayers.forEach(p=>getGroup(p));
    if(!record){updatePlayers(afterPlayers);return;}
    const actor=afterPlayers.find(p=>p.name===record.player)||afterPlayers[0];
    const start=record.movement?.from??(beforePlayers.find(p=>p.id===actor.id)?.position||0);
    const diceEnd=record.movement?.to??actor.position;
    await cameraFront({...actor,position:start});
    await sleep(180);
    await cameraSide(actor,start,diceEnd);
    await walkPlayer(actor,start,diceEnd,150);
    await pulseTile(diceEnd,record.tile?.type==='opportunity'?0x9fe870:record.tile?.type==='destiny'?0xc9a1ff:0xffd166);
    const tile=record.tile;
    if(tile?.effect?.special==='start'){
      await bossKick({...actor,position:diceEnd});
    } else if(Array.isArray(tile?.effect)) {
      for(const effect of tile.effect){const affected=afterPlayers.find(p=>p.name===tile.other_player&&p.id!==actor.id)||afterPlayers.find(p=>p.id!==actor.id);if(effect.from===diceEnd){await walkPlayer(actor,effect.from,effect.to,130);}else if(affected){await walkPlayer(affected,effect.from,effect.to,130);}}
    } else if(tile?.effect&&Number.isFinite(tile.effect.from)&&Number.isFinite(tile.effect.to)){
      await walkPlayer(actor,tile.effect.from,tile.effect.to,130);
    }
    updatePlayers(afterPlayers);
    if(record.tile?.type==='event'||record.tile?.type==='opportunity'||record.tile?.type==='destiny') await sleep(180);
    await cameraHomeShot();
  }
  function resize(){const w=Math.max(320,host.clientWidth),h=Math.max(260,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  function frame(){requestAnimationFrame(frame);renderer.render(scene,camera);}frame();
  window.update3DPlayers=updatePlayers;
  window.animate3DTurn=animateTurn;
  window.reset3DCamera=cameraHomeShot;
  window.scene3DReady=true;
})();
