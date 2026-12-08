/* V2.0 procedural Three.js scene: static board, environment and three character models.
   No gameplay rules or turn logic live in this presentation module. */
(function () {
  'use strict';
  const roleStyle = {
    '研究員': { main: 0xdceef5, accent: 0x4b9fc9, dark: 0x365b70 },
    '工程師': { main: 0x41464a, accent: 0xf28b35, dark: 0x252a2d },
    '場勘': { main: 0x66784b, accent: 0xb5a174, dark: 0x39452d }
  };
  const eventNames = {
    1:'捐贈衣物',2:'不當捐贈',3:'吃多少買多少',4:'食物浪費',6:'化學藥劑',7:'偏鄉志工',8:'舊書送學校',9:'家務平等',
    11:'節約用水',12:'水源污染',13:'隨手關燈',14:'綠能電器',16:'企業裁員',17:'大眾運輸',18:'私人汽機車',20:'過度關懷',
    21:'社區發展',22:'人工草皮',23:'環保購物袋',24:'一次性用品',25:'大眾運輸',26:'過度捕撈',27:'淨灘淨海',29:'拒買野生製品',
    31:'尊重觀點',32:'未查證訊息',33:'分享永續觀念',34:'過度糾正'
  };
  const opportunity = new Set([5,15,28]), destiny = new Set([10,19,30]);
  let scene, camera, renderer, root, boardGroup, playersGroup, resizeObserver, initialized = false;
  let lastPlayers = [];

  function mat(color, roughness=0.8, metalness=0) { return new THREE.MeshStandardMaterial({color, roughness, metalness}); }
  function box(parent, w,h,d, material, x,y,z, bevel=0) {
    const geo = bevel ? new THREE.BoxGeometry(w,h,d,1,1,1) : new THREE.BoxGeometry(w,h,d);
    const mesh = new THREE.Mesh(geo, material); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
  }
  function sphere(parent, r, material, x,y,z, sx=1,sy=1,sz=1) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r,18,14), material); m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.castShadow=true; parent.add(m); return m;
  }
  function cylinder(parent, rt, rb, h, material, x,y,z, seg=12) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material); m.position.set(x,y,z); m.castShadow=true; parent.add(m); return m;
  }
  function labelSprite(text, background='#174e38', foreground='#ffffff', scale=1) {
    const c=document.createElement('canvas'); c.width=512;c.height=128;const ctx=c.getContext('2d');
    ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(8,8,496,112,26);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=5;ctx.stroke();
    ctx.fillStyle=foreground;ctx.font='bold 54px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(text).slice(0,18),256,65,460);
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sprite.scale.set(1.65*scale,.42*scale,1);return sprite;
  }
  function addTree(parent,x,z,size=1) {
    cylinder(parent,.10*size,.16*size,.75*size,mat(0x795637),x,.38*size,z);
    sphere(parent,.52*size,mat(0x4e9b55),x,.95*size,z,1,1.12,1);
    sphere(parent,.34*size,mat(0x79bb61),x-.2*size,1.18*size,z+.03*size);
  }
  function addBush(parent,x,z) {
    const green=[0x4b9850,0x6eae58,0x8ac56b];
    [-.18,0,.18].forEach((dx,i)=>sphere(parent,.22,mat(green[i]),x+dx,.18,z,1.15,.85,1));
  }
  function addUNBuilding(parent) {
    const g=new THREE.Group();g.position.set(-5.15,.05,-4.55);parent.add(g);
    box(g,2.45,1.65,.62,mat(0xdce7ed),0, .85,0);
    box(g,2.7,.16,.78,mat(0x4c7893),0,1.72,0);
    for(let i=0;i<5;i++) box(g,.18,.72,.04,mat(0x4d7188),-1+i*.5,.88,.34);
    box(g,.75,.78,.08,mat(0x2f6687),0,.55,.36);
    const sign=box(g,.9,.52,.08,mat(0x397ba2),0,1.25,.38);sign.material.emissive=new THREE.Color(0x102d44);
    const emblem=sphere(g,.19,mat(0xeaf5f7),0,1.25,.45,1,1,.18);
    // Stylized UN flag mast and blue banner.
    cylinder(g,.025,.025,1.3,mat(0xb8c6cd),1.65,1.1,0);
    box(g,.48,.28,.035,mat(0x3984b5),1.9,1.52,0);
  }
  function createBoard() {
    boardGroup=new THREE.Group();root.add(boardGroup);
    const grass=mat(0x8bc96b);box(boardGroup,13.4,.24,10.1,grass,0,-.22,0);
    const path=mat(0xead9b7);box(boardGroup,11.8,.08,8.25,path,0,-.055,0);
    const tileMaterials={event:mat(0xd8efc8),opportunity:mat(0xe9c9f2),destiny:mat(0xffd5a1),start:mat(0xffd46f),finish:mat(0xffc24c)};
    const tileEdges={event:mat(0x5e9d59),opportunity:mat(0xa86dc1),destiny:mat(0xe38b3c),start:mat(0xb98124),finish:mat(0xb98124)};
    const tileMap={};
    function addTile(pos,x,z,type,title) {
      const tile=new THREE.Group();tile.position.set(x,0,z);boardGroup.add(tile);tileMap[pos]=tile;
      box(tile,1.92,.22,1.02,tileMaterials[type],0,.12,0);
      box(tile,1.96,.055,1.06,tileEdges[type],0,.255,0);
      // inset top face to make each raised platform legible
      box(tile,1.82,.035,.91,tileMaterials[type],0,.29,0);
      const number=labelSprite(pos===35?'終點':pos===0?'起點':String(pos),type==='opportunity'?'#8b56a7':type==='destiny'?'#bd702b':'#28633f','#ffffff',.68);
      number.position.set(-.66,.42,-.30);tile.add(number);
      const name=labelSprite(title,'#ffffff','#24452f',.43);name.position.set(.12,.42,.20);tile.add(name);
      return tile;
    }
    // Seven rows: same serpentine route and space numbers as the provided map.
    const spacingX=2.02, spacingZ=1.12;
    for(let p=1;p<=34;p++) {
      const row=Math.floor((p-1)/5), colInRow=(p-1)%5;
      const col=row%2===0?colInRow:4-colInRow;
      const x=(col-2)*spacingX, z=(3-row)*spacingZ;
      const type=opportunity.has(p)?'opportunity':destiny.has(p)?'destiny':'event';
      const title=opportunity.has(p)?'機會卡':destiny.has(p)?'命運卡':(eventNames[p]||'SDGs 任務');
      addTile(p,x,z,type,title);
    }
    addTile(0,-6.15,3.36,'start','出差起點');
    addTile(35,6.15,-3.36,'finish','任務終點');
    // Small decorative eco-garden around the board, kept static.
    [[-6.2,-3.9],[-5.8,3.9],[5.8,3.9],[6.1,-3.9],[-3.9,4.15],[3.9,4.15]].forEach(([x,z],i)=>addTree(boardGroup,x,z,.8+(i%2)*.15));
    [[-4.7,-4.2],[4.6,-4.2],[-6.4,1.8],[6.4,1.7]].forEach(([x,z])=>addBush(boardGroup,x,z));
    addUNBuilding(boardGroup);
    // Decorative blue water / globe at the rear.
    sphere(boardGroup,.58,mat(0x4e9fce,.45),5.72,1.05,4.35,1,1,.28);
    sphere(boardGroup,.59,mat(0x6ab75e),5.72,1.05,4.32,.56,.95,.18);
    return tileMap;
  }
  let tileMap;
  function createCharacter(player) {
    const style=roleStyle[player.character]||roleStyle['研究員'];
    const group=new THREE.Group();
    const main=mat(style.main),accent=mat(style.accent),dark=mat(style.dark),skin=mat(0xf0c49c),shoe=mat(0x34383b),white=mat(0xf6f6ec),metal=mat(0x9daeb4,.35,.55);
    // Boots and legs: short stylized proportions, no skeletal animation in V2.
    box(group,.25,.20,.34,shoe,-.16,.18,0);box(group,.25,.20,.34,shoe,.16,.18,0);
    box(group,.20,.48,.22,dark,-.16,.48,0);box(group,.20,.48,.22,dark,.16,.48,0);
    // torso / jacket
    box(group,.68,.72,.38,main,0,1.02,0);
    box(group,.70,.13,.40,accent,0,.77,.01);
    box(group,.18,.36,.04,accent,-.20,1.03,.205);
    // arms with cuffs and hands
    const armL=box(group,.18,.55,.20,main,-.48,1.02,0);armL.rotation.z=-.12;
    const armR=box(group,.18,.55,.20,main,.48,1.02,0);armR.rotation.z=.12;
    sphere(group,.12,skin,-.50,.70,.02);sphere(group,.12,skin,.50,.70,.02);
    // neck, head, hair
    cylinder(group,.13,.13,.16,skin,0,1.48,0);
    sphere(group,.34,skin,0,1.83,0,1,.98,.9);
    sphere(group,.35,dark,0,2.05,-.035,1,.55,.94);
    // eyes
    sphere(group,.035,mat(0x26343b),-.12,1.86,.29,.8,1,.55);sphere(group,.035,mat(0x26343b),.12,1.86,.29,.8,1,.55);
    if(player.character==='研究員') {
      // white-blue lab coat, smart glasses, tablet and scanner
      box(group,.68,.72,.045,white,0,1.03,.215);
      box(group,.36,.09,.045,accent,0,1.35,.25);
      box(group,.46,.27,.055,mat(0x315d72),.42,.91,.10);
      box(group,.40,.22,.035,mat(0x74c8e9),.42,.92,.14);
      box(group,.43,.06,.045,metal,0,1.87,.30);
      sphere(group,.10,accent,-.50,.66,.06);
    } else if(player.character==='工程師') {
      // dark workwear, orange safety vest, goggles and tool belt
      box(group,.15,.58,.045,accent,-.22,1.04,.22);box(group,.15,.58,.045,accent,.22,1.04,.22);
      box(group,.72,.12,.43,dark,0,.78,.02);
      box(group,.18,.16,.10,metal,-.22,.78,.27);box(group,.18,.16,.10,metal,.22,.78,.27);
      box(group,.48,.08,.08,accent,0,1.91,.28);
      box(group,.22,.08,.05,metal,.49,.65,.05);
    } else {
      // field jacket, cargo pockets, backpack and positioning beacon
      box(group,.38,.60,.20,accent,0,1.02,-.27);
      box(group,.20,.22,.08,dark,-.25,.88,.22);box(group,.20,.22,.08,dark,.25,.88,.22);
      box(group,.20,.28,.07,accent,-.22,.47,.14);box(group,.20,.28,.07,accent,.22,.47,.14);
      cylinder(group,.07,.07,.22,metal,.52,1.18,.02);
      sphere(group,.09,mat(0x7ed4d9),.52,1.34,.02);
    }
    const name=labelSprite(player.name, '#173f2e','#ffffff',.8);name.position.set(0,2.65,0);group.add(name);
    const job=labelSprite(player.character, '#f6fff0','#24452f',.58);job.position.set(0,2.35,0);group.add(job);
    group.userData.playerId=player.id;
    return group;
  }
  function positionFor(pos, index, total) {
    if(pos>=35) return new THREE.Vector3(6.15,0,-3.36);
    const p=Math.max(0,Math.min(34,pos));
    if(p===0) return new THREE.Vector3(-6.15,0,3.36);
    const row=Math.floor((p-1)/5), c=(p-1)%5, col=row%2===0?c:4-c;
    const x=(col-2)*2.02,z=(3-row)*1.12;
    const offsets=[[-.28,.0],[.28,.0],[0,.25]];
    const o=offsets[index%3];return new THREE.Vector3(x+o[0],0,z+o[1]);
  }
  function updatePlayers(players) {
    if(!playersGroup) return;
    lastPlayers=players||[];while(playersGroup.children.length) playersGroup.remove(playersGroup.children[0]);
    lastPlayers.forEach((p,i)=>{const actor=createCharacter(p);const pos=positionFor(p.position,i,lastPlayers.length);actor.position.set(pos.x,.34,pos.z);playersGroup.add(actor)});
    if(renderer&&scene&&camera)renderer.render(scene,camera);
  }
  function resize() {
    if(!renderer||!camera)return;const host=document.getElementById('scene3d');if(!host)return;
    const w=Math.max(320,host.clientWidth),h=Math.max(300,Math.min(590,w*.59));
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);
  }
  function init() {
    const host=document.getElementById('scene3d');if(!host||initialized)return;
    if(!window.THREE){host.innerHTML='<div class="scene3d-fallback">無法載入 Three.js。請確認網路連線後重新整理；下方文字版格位索引仍可使用。</div>';return;}
    initialized=true;scene=new THREE.Scene();scene.background=new THREE.Color(0xbfe8f8);scene.fog=new THREE.Fog(0xbfe8f8,24,48);
    camera=new THREE.PerspectiveCamera(39,1,.1,100);camera.position.set(12.8,13.5,17.8);camera.lookAt(0,.35,0);
    try { renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); } catch (err) { initialized=false;host.innerHTML='<div class="scene3d-fallback">目前瀏覽器環境無法啟用 WebGL 3D 顯示。請使用支援硬體加速的 Chrome；下方文字版格位索引仍可使用。</div>';return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);root=new THREE.Group();scene.add(root);
    scene.add(new THREE.HemisphereLight(0xe9f8ff,0x66834d,2.1));
    const sun=new THREE.DirectionalLight(0xfff4d7,2.4);sun.position.set(-7,15,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);scene.add(sun);
    const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x9ed37b));ground.rotation.x=-Math.PI/2;ground.position.y=-.38;ground.receiveShadow=true;scene.add(ground);
    tileMap=createBoard();playersGroup=new THREE.Group();root.add(playersGroup);
    resize();if(window.ResizeObserver){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host)}else window.addEventListener('resize',resize);
    renderer.render(scene,camera);
  }
  window.SDGScene3D={init,updatePlayers,resize};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
