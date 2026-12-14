/* V3.0 animation layer built on the V2.0 procedural Three.js scene.
   Gameplay rules remain in Flask; this module only animates presentation. */
(function () {
  'use strict';
  const roleStyle = {
    '研究員': { main: 0xdceef5, accent: 0x4b9fc9, dark: 0x365b70 },
    '工程師': { main: 0x41464a, accent: 0xf28b35, dark: 0x252a2d },
    '場勘': { main: 0x66784b, accent: 0xb5a174, dark: 0x39452d }
  };
  const eventNames = {1:'捐贈衣物',2:'不當捐贈',3:'吃多少買多少',4:'食物浪費',6:'化學藥劑',7:'偏鄉志工',8:'舊書送學校',9:'家務平等',11:'節約用水',12:'水源污染',13:'隨手關燈',14:'綠能電器',16:'企業裁員',17:'大眾運輸',18:'冷氣開24小時',20:'過度關懷',21:'社區發展',22:'人工草皮',23:'環保購物袋',24:'一次性用品',25:'冷氣節能',26:'過度捕撈',27:'淨灘淨海',29:'拒買野生製品',31:'尊重觀點',32:'未查證訊息',33:'分享永續觀念',34:'過度糾正'};
  const opportunity = new Set([5,15,28]), destiny = new Set([10,19,30]);
  // Character model's lowest shoe point is y=0.09; board tile top is y=0.3075.
  // Keep the actor root at 0.22 so the feet rest on top of every tile during idle and walking.
  const ACTOR_FLOOR_Y = 0.22;
  let scene, camera, renderer, root, boardGroup, playersGroup, diceGroup, bossFoot, initialized = false;
  let cameraTarget = null, cameraMode = 'overview', activeMarker = null, sunLight = null;
  const actors = new Map();
  let lastPlayers = [];
  const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function sphere(parent,r,material,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;}
  function cylinder(parent,rt,rb,h,material,x,y,z,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  function labelSprite(text,background='#174e38',foreground='#fff',scale=1){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=background;ctx.beginPath();ctx.roundRect(8,8,496,112,26);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=5;ctx.stroke();ctx.fillStyle=foreground;ctx.font='bold 54px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(text).slice(0,18),256,65,460);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:true,depthWrite:false}));sprite.scale.set(1.65*scale,.42*scale,1);return sprite;}
  function addTree(parent,x,z,size=1){cylinder(parent,.10*size,.16*size,.75*size,mat(0x795637),x,.38*size,z);sphere(parent,.52*size,mat(0x4e9b55),x,.95*size,z,1,1.12,1);sphere(parent,.34*size,mat(0x79bb61),x-.2*size,1.18*size,z+.03*size);}
  function addBush(parent,x,z){[0x4b9850,0x6eae58,0x8ac56b].forEach((c,i)=>sphere(parent,.22,mat(c),x+(-.18+i*.18),.18,z,1.15,.85,1));}
  // Polished, stylized futuristic city scenery. These props frame the board
  // instead of covering playable tiles or the character movement lanes.
  function addSkyscraper(parent,x,z,height=5.2,width=1.65,color=0x8bc7d8,variant=0){
    const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
    const glass=mat(color,.24,.28),edge=mat(0xd8edf0,.3,.48),darkGlass=mat(0x244c68,.2,.38),glow=mat(0x9deaff,.24,.18),roof=mat(0x456b7b,.35,.42);
    const base=box(g,width*.94,.34,width*.94,mat(0x9aaeb0,.55,.25),0,.17,0);base.scale.y=1;
    const body=box(g,width,height,width*.82,glass,0,.34+height/2,0);
    // Narrow corner columns and horizontal floor bands give the tower depth.
    for(const side of [-1,1]){
      box(g,.10,height+.08,width*.88,edge,side*(width/2-.07),.34+height/2,0);
      box(g,width*.92,.075,.075,edge,0,.42+height*.35,side*(width*.41));
      box(g,width*.92,.075,.075,edge,0,.42+height*.68,side*(width*.41));
    }
    const floors=Math.max(5,Math.floor(height/.48));
    for(let f=0;f<floors;f++){
      const yy=.62+f*(height-.55)/floors;
      for(let c=0;c<3;c++){
        const xx=(c-1)*width*.27;
        box(g,width*.17,.23,.035,(f+c+variant)%4===0?glow:darkGlass,xx,yy,width*.414);
        box(g,.035,.23,width*.035,edge,xx+width*.095,yy,width*.435);
      }
    }
    // A stepped crown and antenna silhouette make each building distinct.
    box(g,width*.72,.22,width*.66,roof,0,.34+height+.10,0);
    if(variant%2===0){box(g,width*.34,.65,width*.34,glass,0,.34+height+.50,0);cylinder(g,.025,.025,.85,edge,width*.20,.34+height+1.12,0);sphere(g,.09,glow,width*.20,.34+height+1.58,0);}
    else {cylinder(g,.035,.035,.8,edge,0,.34+height+.48,0);sphere(g,.14,glow,0,.34+height+.92,0);}
    // Side fins and a luminous entrance.
    box(g,.12,height*.72,.12,edge,-width*.58,.34+height*.48,0);
    box(g,.12,height*.55,.12,edge,width*.58,.34+height*.40,0);
    box(g,width*.26,.62,.045,glow,0,.65,width*.414);
    return g;
  }
  function addMetalTree(parent,x,z,size=1){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(size);parent.add(g);
    const steel=mat(0x9bb8c3,.28,.78),bright=mat(0xd8e8e9,.2,.82),blue=mat(0x4d91a8,.25,.72),leaf=mat(0x69b8c2,.28,.62),light=mat(0xbaf5ff,.2,.25);
    cylinder(g,.16,.23,1.45,steel,0,.73,0,10);
    cylinder(g,.11,.15,.62,bright,0,1.52,0,10);
    const branches=[[-.48,1.68,.02,-.42],[.48,1.78,.02,.42],[-.22,2.02,.02,-.20],[.25,2.10,.02,.24],[0,2.24,0,0]];
    branches.forEach(([bx,by,bz,lean],i)=>{const b=cylinder(g,.055,.09,.82,steel,bx*.5,by,bz,8);b.rotation.z=lean;const joint=sphere(g,.13,bright,bx,by+.36,bz,1,1,1);joint.castShadow=true;const panel=box(g,.34,.12,.48,i%2?blue:leaf,bx*1.18,by+.62,bz);panel.rotation.z=lean*.55;panel.rotation.y=i*.42; sphere(g,.045,light,bx*1.18,by+.70,bz+.06);});
    // Small circular metal canopy leaves, arranged like a mechanical crown.
    for(let i=0;i<6;i++){const a=i*Math.PI/3;const petal=box(g,.23,.08,.43,i%2?leaf:bright,Math.cos(a)*.48,2.28,Math.sin(a)*.48);petal.rotation.y=-a;petal.rotation.z=Math.cos(a)*-.22;}
    const foot=cylinder(g,.29,.34,.16,mat(0x536e78,.4,.68),0,.08,0,10);foot.scale.z=.8;
    return g;
  }
  function addAlienShip(parent,x,y,z,size=1){
    const ship=new THREE.Group();ship.position.set(x,y,z);ship.scale.setScalar(size);parent.add(ship);
    const hull=mat(0x718c9d,.24,.72),rim=mat(0xd4e8ed,.2,.8),glass=mat(0x3f8ea8,.14,.42),glow=mat(0x70f2ff,.18,.25),gold=mat(0xffd36e,.22,.48);
    const saucer=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),hull);saucer.scale.set(2.0,.34,1.45);saucer.position.y=0;saucer.castShadow=true;ship.add(saucer);
    const top=new THREE.Mesh(new THREE.SphereGeometry(.82,28,18,0,Math.PI*2,0,Math.PI/2),glass);top.scale.set(1,.92,.88);top.position.y=.20;top.castShadow=true;ship.add(top);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.62,.095,12,64),rim);ring.rotation.x=Math.PI/2;ring.scale.set(1,.76,1);ring.position.y=-.04;ship.add(ring);
    for(let i=0;i<12;i++){const a=i*Math.PI/6;const lamp=sphere(ship,.105,i%3===0?gold:glow,Math.cos(a)*1.67,-.10,Math.sin(a)*1.18);lamp.material.emissive=new THREE.Color(i%3===0?0x7a3d00:0x087d91);lamp.material.emissiveIntensity=.65;}
    const beamMat=new THREE.MeshBasicMaterial({color:0x83edff,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide});const beam=new THREE.Mesh(new THREE.ConeGeometry(1.12,3.1,32,1,true),beamMat);beam.position.y=-1.72;ship.add(beam);
    const core=sphere(ship,.18,gold,0,-.38,0,1,.65,1);core.material.emissive=new THREE.Color(0x9b5a00);core.material.emissiveIntensity=.4;
    return ship;
  }
  function addUNBuilding(parent){
    const g=new THREE.Group();g.position.set(-5.25,.05,-4.55);parent.add(g);
    box(g,2.8,1.85,.72,mat(0xdce7ed),0,.94,0);box(g,3.0,.18,.86,mat(0x4c7893),0,1.92,0);
    for(let i=0;i<6;i++){box(g,.22,.88,.045,mat(0x4d7188),-1.18+i*.47,.96,.385);box(g,.12,.78,.025,mat(0x8dc2d8),-1.18+i*.47,.96,.415);}
    box(g,.76,.86,.09,mat(0x2f6687),0,.52,.42);box(g,.92,.55,.09,mat(0x397ba2),0,1.32,.44);
    // A simple circular UN-style emblem on the headquarters facade.
    const emblem=sphere(g,.26,mat(0xf2f7f5),0,1.38,.51,1,1,.16);emblem.castShadow=false;
    cylinder(g,.025,.025,1.35,mat(0xb8c6cd),1.82,1.12,0);box(g,.5,.28,.035,mat(0x3984b5),2.08,1.72,0);
    // Rooftop solar panels make the green division visible in the play space.
    for(let i=0;i<3;i++){const panel=box(g,.55,.045,.42,mat(0x245b82,.38,.25),-.68+i*.68,2.055,-.04);panel.rotation.x=-.22;for(let j=0;j<2;j++)box(g,.018,.012,.40,mat(0x9acfe2),-.91+i*.68+j*.23,2.084,-.04);}
    // Flag row outside the headquarters.
    const flagColors=[0xd84b43,0xf0c34e,0x3d8fc1,0x58a66a,0x8c68b4];
    for(let i=0;i<5;i++){const x=-1.65+i*.72;cylinder(g,.018,.018,1.22,mat(0xc6d0d2),x,.62,.9);const flag=box(g,.34,.2,.025,mat(flagColors[i]),x+.16,1.08,.9);flag.castShadow=false;}
  }
  function addWindTurbine(parent,x,z,size=1){const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);cylinder(g,.055*size,.09*size,1.65*size,mat(0xe8eee9),0,.82*size,0);sphere(g,.13*size,mat(0x5c8791),0,1.7*size,0);for(let i=0;i<3;i++){const blade=box(g,.09*size,.92*size,.045*size,mat(0xf5f6e9),0,2.18*size,0);blade.position.y=1.7*size+.53*size;blade.rotation.z=i*Math.PI*2/3;}}
  function addSolarArray(parent,x,z){const g=new THREE.Group();g.position.set(x,.18,z);parent.add(g);for(let i=0;i<3;i++){const leg=box(g,.08,.42,.08,mat(0x778d80),-.72+i*.72,.21,0);leg.rotation.x=-.12;}const panel=box(g,2.25,.08,1.05,mat(0x245a80,.35,.3),0,.48,0);panel.rotation.x=-.18;for(let i=0;i<4;i++)box(g,.025,.012,1.0,mat(0x9bcde1),-.85+i*.56,.53,0);}

  // V5.8 fantasy-adventure environment props.
  function addFantasyCastle(parent,x,z,scale=1){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
    const stone=mat(0x9b9ab5,.82,.08),lightStone=mat(0xc8c0d5,.78,.08),roof=mat(0x514b83,.5,.18),gold=mat(0xe7c46b,.34,.55),windowMat=mat(0x8ce8ff,.25,.18);
    box(g,3.6,2.05,1.15,stone,0,1.03,0);
    box(g,3.85,.22,1.32,lightStone,0,2.12,0);
    for(const side of [-1,1]){
      cylinder(g,.55,.62,3.35,lightStone,side*1.42,2.55,0,8);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(.72,1.35,8),roof);cap.position.set(side*1.42,4.88,0);cap.castShadow=true;g.add(cap);
      sphere(g,.11,gold,side*1.42,5.58,0);
      box(g,.16,.66,.07,windowMat,side*1.42,2.65,.59);
      box(g,.13,.58,.07,windowMat,side*1.42,3.65,.59);
    }
    const keep=cylinder(g,.72,.82,4.35,stone,0,2.25,-.08,8);
    const keepRoof=new THREE.Mesh(new THREE.ConeGeometry(.96,1.65,8),roof);keepRoof.position.set(0,5.25,-.08);keepRoof.castShadow=true;g.add(keepRoof);
    sphere(g,.12,gold,0,6.08,-.08);
    box(g,.62,1.18,.08,mat(0x44345d,.7,.1),0,.62,.62);
    box(g,.22,.9,.08,gold,0,.68,.68);
    // tiny pennants on both towers
    for(const side of [-1,1]){cylinder(g,.025,.025,.95,gold,side*1.42,5.55,.02,8);const flag=box(g,.48,.28,.045,mat(side<0?0x9d5a91:0x3d91a6),side*1.66,5.72,.02);flag.rotation.z=-.08;}
    return g;
  }
  function addEnchantedTree(parent,x,z,size=1){
    const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(size);parent.add(g);
    const bark=mat(0x65452f,.92,.02),leafA=mat(0x287c69,.75,.02),leafB=mat(0x4ca77c,.7,.03),leafC=mat(0x8bcb8c,.62,.04),glow=mat(0xffd778,.25,.28);
    cylinder(g,.17,.26,1.65,bark,0,.82,0,9);
    const branches=[[-.42,1.48,.04],[.42,1.62,.02],[-.22,1.95,0],[.25,2.02,0],[0,2.25,0]];
    branches.forEach(([x1,y1,z1],i)=>{const b=cylinder(g,.055,.10,.78,bark,x1*.48,y1,z1,7);b.rotation.z=x1*.8; sphere(g,.48,i%2?leafB:leafA,x1,y1+.48,z1,1.0,1.12,.9);});
    sphere(g,.58,leafA,0,2.45,0,1.1,1.1,1.0);sphere(g,.34,leafC,-.25,2.68,.12,1,.9,.9);sphere(g,.30,leafB,.30,2.72,-.06,1,.9,.9);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;sphere(g,.07,glow,Math.cos(a)*.48,2.38,Math.sin(a)*.43);}
    return g;
  }
  function addMagicCrystal(parent,x,y,z,size=1,color=0x79d9ef){
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
    const crystalMat=mat(color,.2,.32);crystalMat.emissive=new THREE.Color(color);crystalMat.emissiveIntensity=.32;
    const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.55,0),crystalMat);crystal.scale.set(.72,1.8,.72);crystal.rotation.y=.35;crystal.castShadow=true;g.add(crystal);
    const base=cylinder(g,.34,.42,.22,mat(0x78649b,.4,.28),0,-.48,0,8);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.47,.035,8,32),mat(0xf3d27b,.28,.55));ring.rotation.x=Math.PI/2;ring.position.y=-.34;g.add(ring);
    return g;
  }
  function addMagicPortal(parent,x,z){
    const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
    const stone=mat(0x756b9c,.7,.16),gold=mat(0xf0d17a,.25,.62),portalMat=new THREE.MeshBasicMaterial({color:0x6bd9ed,transparent:true,opacity:.28,side:THREE.DoubleSide});
    cylinder(g,.18,.24,3.0,stone,-1.05,1.5,0,8);cylinder(g,.18,.24,3.0,stone,1.05,1.5,0,8);
    const arch=new THREE.Mesh(new THREE.TorusGeometry(1.05,.19,12,48,Math.PI),gold);arch.position.y=2.95;arch.rotation.z=Math.PI;g.add(arch);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.94,40),portalMat);glow.position.set(0,1.55,-.03);g.add(glow);
    for(const side of [-1,1])sphere(g,.13,gold,side*1.05,3.12,0);
    return g;
  }
  function addFloatingIsland(parent,x,y,z,size=1){
    const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);
    const top=new THREE.Mesh(new THREE.DodecahedronGeometry(1.25,0),mat(0x648f62,.9,.02));top.scale.set(1.35,.42,1.05);top.position.y=.05;top.castShadow=true;g.add(top);
    const rock=new THREE.Mesh(new THREE.ConeGeometry(.82,1.55,7),mat(0x75627e,.92,.04));rock.position.y=-.83;rock.rotation.y=.2;rock.castShadow=true;g.add(rock);
    addMagicCrystal(g,0,.52,0,.58,0x9c8cff);
    return g;
  }

  let tileMap;
  function createBoard(){boardGroup=new THREE.Group();root.add(boardGroup);box(boardGroup,15.2,.24,10.1,mat(0x527c57),0,-.22,0);box(boardGroup,11.8,.08,8.25,mat(0x9b805d),0,-.055,0);const tileMaterials={event:mat(0xd8e8c8),opportunity:mat(0xe4d0fa),destiny:mat(0xf8dfaa),start:mat(0xffdc83),finish:mat(0xffd36e)};const tileEdges={event:mat(0x477b55,.48,.22),opportunity:mat(0x8a69b5,.42,.32),destiny:mat(0xb78343,.42,.3),start:mat(0xb98539,.38,.38),finish:mat(0xb98539,.38,.38)};tileMap={};
    function addTile(pos,x,z,type,title){const tile=new THREE.Group();tile.position.set(x,0,z);boardGroup.add(tile);tileMap[pos]=tile;box(tile,1.92,.22,1.02,tileMaterials[type],0,.12,0);box(tile,1.96,.055,1.06,tileEdges[type],0,.255,0);box(tile,1.82,.035,.91,tileMaterials[type],0,.29,0);const number=labelSprite(pos===35?'終點':pos===0?'起點':String(pos),type==='opportunity'?'#8b56a7':type==='destiny'?'#bd702b':'#28633f','#fff',.68);number.position.set(-.66,.42,-.30);tile.add(number);const name=labelSprite(title,'#fff','#24452f',.43);name.position.set(.12,.42,.20);tile.add(name);}
    for(let p=1;p<=34;p++){const row=Math.floor((p-1)/5),ci=(p-1)%5,col=row%2===0?ci:4-ci,x=(col-2)*2.02,z=(3-row)*1.12,type=opportunity.has(p)?'opportunity':destiny.has(p)?'destiny':'event';addTile(p,x,z,type,opportunity.has(p)?'機會卡':destiny.has(p)?'命運卡':(eventNames[p]||'SDGs 任務'));}
    addTile(0,-6.15,3.36,'start','出差起點');addTile(35,4.04,-3.36,'finish','任務終點');
    // Enchanted forest, ancient castle and magical landmarks frame the board.
    [[-6.2,-3.9,.88],[-5.8,3.9,.82],[5.8,3.9,.92],[6.1,-3.9,.86],[-3.9,4.15,.74],[3.9,4.15,.78],[-8.0,1.9,.98],[8.0,1.9,.98]].forEach(([x,z,size])=>addEnchantedTree(boardGroup,x,z,size));
    [[-4.7,-4.2],[4.6,-4.2],[-6.4,1.8],[6.4,1.7]].forEach(([x,z])=>addBush(boardGroup,x,z));
    addFantasyCastle(boardGroup,-6.15,-7.15,1.05);
    addMagicPortal(boardGroup,5.6,-6.1);
    addFloatingIsland(boardGroup,7.2,4.5,-5.1,.95);
    addFloatingIsland(boardGroup,-8.0,4.0,-2.9,.72);
    [[-7.0,-1.7,1.0,0x7ed7e8],[-5.0,1.2,.72,0xb49aff],[6.8,-1.5,.9,0x8de5c0],[7.6,2.6,.68,0xffcf75],[0.0,-5.3,.72,0x8ddcf4]].forEach(([x,z,size,color])=>addMagicCrystal(boardGroup,x,.55,z,size,color));
    // A small treasure pavilion marks the far side of the quest map.
    const shrine=new THREE.Group();shrine.position.set(5.65,.05,4.35);boardGroup.add(shrine);
    box(shrine,1.55,.42,1.2,mat(0x806346,.8,.08),0,.22,0);box(shrine,1.72,.16,1.34,mat(0xe0bd70,.35,.48),0,.52,0);
    const shrineRoof=new THREE.Mesh(new THREE.ConeGeometry(1.08,.85,4),mat(0x765a91,.55,.18));shrineRoof.position.y=1.0;shrineRoof.rotation.y=Math.PI/4;shrine.add(shrineRoof);
    sphere(shrine,.18,mat(0xffd978,.2,.25),0,.78,.2);
    addMagicCrystal(boardGroup,-7.25,.4,4.55,.9,0x9bd8ff);}
  function createCharacter(player){const s=roleStyle[player.character]||roleStyle['研究員'],g=new THREE.Group(),main=mat(s.main),accent=mat(s.accent),dark=mat(s.dark),skin=mat(0xf0c49c),shoe=mat(0x34383b),white=mat(0xf6f6ec),metal=mat(0x9daeb4,.35,.55);
    const legL=new THREE.Group(),legR=new THREE.Group();legL.position.set(-.16,.66,0);legR.position.set(.16,.66,0);g.add(legL,legR);box(legL,.20,.48,.22,dark,0,-.20,0);box(legL,.25,.20,.34,shoe,0,-.47,0);box(legR,.20,.48,.22,dark,0,-.20,0);box(legR,.25,.20,.34,shoe,0,-.47,0);
    box(g,.68,.72,.38,main,0,1.02,0);box(g,.70,.13,.40,accent,0,.77,.01);box(g,.18,.36,.04,accent,-.20,1.03,.205);
    const armL=new THREE.Group(),armR=new THREE.Group();armL.position.set(-.43,1.25,0);armR.position.set(.43,1.25,0);g.add(armL,armR);box(armL,.18,.55,.20,main,-.05,-.24,0);box(armR,.18,.55,.20,main,.05,-.24,0);sphere(armL,.12,skin,-.05,-.51,.02);sphere(armR,.12,skin,.05,-.51,.02);
    cylinder(g,.13,.13,.16,skin,0,1.48,0);sphere(g,.34,skin,0,1.83,0,1,.98,.9);sphere(g,.35,dark,0,2.05,-.035,1,.55,.94);sphere(g,.035,mat(0x26343b),-.12,1.86,.29,.8,1,.55);sphere(g,.035,mat(0x26343b),.12,1.86,.29,.8,1,.55);
    if(player.character==='研究員'){box(g,.68,.72,.045,white,0,1.03,.215);box(g,.36,.09,.045,accent,0,1.35,.25);box(g,.46,.27,.055,mat(0x315d72),.42,.91,.10);box(g,.40,.22,.035,mat(0x74c8e9),.42,.92,.14);box(g,.43,.06,.045,metal,0,1.87,.30);sphere(g,.10,accent,-.50,.66,.06);}else if(player.character==='工程師'){box(g,.15,.58,.045,accent,-.22,1.04,.22);box(g,.15,.58,.045,accent,.22,1.04,.22);box(g,.72,.12,.43,dark,0,.78,.02);box(g,.18,.16,.10,metal,-.22,.78,.27);box(g,.18,.16,.10,metal,.22,.78,.27);box(g,.48,.08,.08,accent,0,1.91,.28);box(g,.22,.08,.05,metal,.49,.65,.05);}else{box(g,.38,.60,.20,accent,0,1.02,-.27);box(g,.20,.22,.08,dark,-.25,.88,.22);box(g,.20,.22,.08,dark,.25,.88,.22);box(g,.20,.28,.07,accent,-.22,.47,.14);box(g,.20,.28,.07,accent,.22,.47,.14);cylinder(g,.07,.07,.22,metal,.52,1.18,.02);sphere(g,.09,mat(0x7ed4d9),.52,1.34,.02);}
    const name=labelSprite(player.name,'#173f2e','#fff',.8);name.position.set(0,2.65,0);g.add(name);const job=labelSprite(player.character,'#f6fff0','#24452f',.58);job.position.set(0,2.35,0);g.add(job);g.scale.setScalar(.86);g.userData={playerId:player.id,legL,legR,armL,armR,running:false};return g;}
  // Give every player a stable parallel lane. This keeps pieces side-by-side
  // on shared tiles and prevents a moving piece from crossing another player's lane.
  function playerLaneOffset(index,total){
    if(total<=1)return 0;
    if(total===2)return index===0?-.62:.62;
    return [-.62,0,.62][index%3];
  }
  function positionFor(pos,index,total){
    const lane=playerLaneOffset(index,total);
    if(pos>=35)return new THREE.Vector3(4.04+lane,ACTOR_FLOOR_Y,-3.36);
    const p=Math.max(0,Math.min(34,pos));
    if(p===0)return new THREE.Vector3(-6.15+lane,ACTOR_FLOOR_Y,3.36);
    const row=Math.floor((p-1)/5),c=(p-1)%5,col=row%2===0?c:4-c;
    return new THREE.Vector3((col-2)*2.02+lane,ACTOR_FLOOR_Y,(3-row)*1.12);
  }
  function draw(){if(renderer&&scene&&camera)renderer.render(scene,camera);}
  function easeInOut(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
  function moveCamera(position,target,duration=650,mode='custom'){
    if(!camera)return Promise.resolve();
    const fromPos=camera.position.clone(),fromTarget=cameraTarget.clone(),toPos=position.clone(),toTarget=target.clone();
    cameraMode=mode;
    return tween(duration,t=>{const e=easeInOut(t);camera.position.lerpVectors(fromPos,toPos,e);cameraTarget.lerpVectors(fromTarget,toTarget,e);camera.lookAt(cameraTarget);});
  }
  function focusPlayer(playerId,angle='front'){
    const actor=actors.get(String(playerId));if(!actor)return Promise.resolve();
    const center=actor.position.clone().add(new THREE.Vector3(0,1.05,0));
    const offsets={front:new THREE.Vector3(0,3.3,7.8),side:new THREE.Vector3(7.2,3.0,2.0),close:new THREE.Vector3(0,2.5,4.6)};
    return moveCamera(center.clone().add(offsets[angle]||offsets.front),center,560,angle);
  }
  function overviewCamera(duration=700){return moveCamera(new THREE.Vector3(12.8,13.5,17.8),new THREE.Vector3(0,.35,0),duration,'overview');}
  function markTile(position,color=0xffd45e){
    if(activeMarker&&boardGroup)boardGroup.remove(activeMarker);
    const tile=tileMap?.[Math.max(0,Math.min(35,position))];if(!tile)return;
    activeMarker=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(.67,.055,8,48),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));ring.rotation.x=Math.PI/2;ring.position.y=.48;activeMarker.add(ring);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(.72,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.16,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.y=.315;activeMarker.add(glow);activeMarker.position.copy(tile.position);boardGroup.add(activeMarker);
    return tween(420,t=>{ring.scale.setScalar(.85+.25*Math.sin(t*Math.PI));ring.material.opacity=.55+.4*Math.sin(t*Math.PI);});
  }
  function clearTileMarker(){if(activeMarker&&boardGroup)boardGroup.remove(activeMarker);activeMarker=null;draw();}
  function playIntro(){return overviewCamera(900).then(()=>tween(700,t=>{camera.position.y+=Math.sin(t*Math.PI)*.35;camera.lookAt(cameraTarget);}));}
  function playEndCamera(){return moveCamera(new THREE.Vector3(0,18,20),new THREE.Vector3(0,.1,0),1000,'end');}

  function updatePlayers(players){if(!playersGroup)return;lastPlayers=players||[];const keep=new Set(lastPlayers.map(p=>String(p.id)));for(const [id,actor] of actors){if(!keep.has(id)){playersGroup.remove(actor);actors.delete(id);}}lastPlayers.forEach((p,i)=>{const id=String(p.id);let actor=actors.get(id);if(!actor){actor=createCharacter(p);actors.set(id,actor);playersGroup.add(actor);}const pos=positionFor(p.position,i,lastPlayers.length);if(!actor.userData.running)actor.position.copy(pos);});draw();}
  function tween(duration,fn){return new Promise(resolve=>{const start=performance.now();function frame(now){const t=Math.min(1,(now-start)/duration);fn(t);draw();if(t<1)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});}
  async function animatePlayerMove(playerId,from,to,duration=720){const actor=actors.get(String(playerId));if(!actor)return;const idx=Math.max(0,lastPlayers.findIndex(p=>String(p.id)===String(playerId)));const direction=to>=from?1:-1,steps=Math.abs(to-from);if(!steps){actor.position.copy(positionFor(to,idx,lastPlayers.length));draw();return;}actor.userData.running=true;const followOffset=cameraMode==='side'?new THREE.Vector3(7.2,3.0,2.0):new THREE.Vector3(0,3.3,7.8);const stepDuration=Math.max(220,Math.min(420,duration/steps));let previous=actor.position.clone();if(!Number.isFinite(previous.x)||(!previous.x&&!previous.z))previous.copy(positionFor(from,idx,lastPlayers.length));for(let pos=from+direction;direction>0?pos<=to:pos>=to;pos+=direction){const target=positionFor(pos,idx,lastPlayers.length),dx=target.x-previous.x,dz=target.z-previous.z;actor.rotation.y=Math.atan2(dx,dz);await tween(stepDuration,t=>{const eased=t*t*(3-2*t);actor.position.lerpVectors(previous,target,eased);const swing=Math.sin(t*Math.PI*2)*.58;actor.userData.legL.rotation.x=swing;actor.userData.legR.rotation.x=-swing;actor.userData.armL.rotation.x=-swing*.8;actor.userData.armR.rotation.x=swing*.8;const follow=actor.position.clone().add(new THREE.Vector3(0,1.05,0));camera.position.lerp(follow.clone().add(followOffset),.11);cameraTarget.lerp(follow,.13);camera.lookAt(cameraTarget);});actor.position.copy(target);previous=target.clone();}actor.userData.running=false;actor.userData.legL.rotation.x=actor.userData.legR.rotation.x=actor.userData.armL.rotation.x=actor.userData.armR.rotation.x=0;draw();}
  function createDice(){diceGroup=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.82,.82,.82),mat(0xfffdf2,.28));body.castShadow=true;diceGroup.add(body);const dotMat=mat(0x244b37);const faces=[{n:1,p:[0,0,.416],r:[0,0,0]},{n:6,p:[0,0,-.416],r:[0,Math.PI,0]},{n:2,p:[.416,0,0],r:[0,Math.PI/2,0]},{n:5,p:[-.416,0,0],r:[0,-Math.PI/2,0]},{n:3,p:[0,.416,0],r:[-Math.PI/2,0,0]},{n:4,p:[0,-.416,0],r:[Math.PI/2,0,0]}];faces.forEach(f=>{const face=new THREE.Group();face.position.set(...f.p);face.rotation.set(...f.r);for(let i=0;i<f.n;i++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),dotMat);const coords=[[0,0],[-.16,-.16],[.16,.16],[-.16,.16],[.16,-.16],[0,-.16]][i]||[0,0];dot.position.set(coords[0],coords[1],0);face.add(dot);}diceGroup.add(face);});diceGroup.position.set(0,.95,5.15);root.add(diceGroup);}
  function rollDice(value){if(!diceGroup)return Promise.resolve();const target={1:[-Math.PI/2,0,0],2:[0,0,Math.PI/2],3:[0,0,0],4:[Math.PI,0,0],5:[0,0,-Math.PI/2],6:[Math.PI/2,0,0]}[value]||[0,0,0];const start={x:diceGroup.rotation.x,y:diceGroup.rotation.y,z:diceGroup.rotation.z},turns=3+value;return tween(900,t=>{const e=1-Math.pow(1-t,3);diceGroup.rotation.set(start.x+(target[0]+Math.PI*2*turns-start.x)*e,start.y+(target[1]+Math.PI*2*(turns+1)-start.y)*e,start.z+(target[2]+Math.PI*2*(turns-1)-start.z)*e);diceGroup.position.y=.95+Math.sin(t*Math.PI*5)*.28*(1-t);}).then(()=>{diceGroup.rotation.set(...target);diceGroup.position.y=.95;draw();});}
  function createBossFoot(){bossFoot=new THREE.Group();const leg=box(bossFoot,.48,1.5,.48,mat(0x292b2b),0,.75,0);const shoe=box(bossFoot,.82,.34,1.2,mat(0x242629),0,.18,.34);shoe.position.z=.5;sphere(bossFoot,.12,mat(0x4a4a4a),.32,.2,.55);bossFoot.position.set(9,-1.4,0);root.add(bossFoot);}
  async function playKick(playerId,from,to){const actor=actors.get(String(playerId));if(!actor||!bossFoot)return animatePlayerMove(playerId,from,to,650);const start=actor.position.clone();bossFoot.position.set(9,-1.4,start.z);await tween(620,t=>{bossFoot.position.x=9-7.2*Math.sin(Math.PI*t);bossFoot.position.y=-1.4+Math.sin(Math.PI*t)*1.8;});bossFoot.position.set(9,-1.4,0);actor.rotation.z=0;return animatePlayerMove(playerId,from,to,Math.max(280,Math.abs(to-from)*280));}
  function resize(){if(!renderer||!camera)return;const host=document.getElementById('scene3d');if(!host)return;const w=Math.max(320,host.clientWidth),h=Math.max(300,Math.min(590,w*.59));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
  function init(){const host=document.getElementById('scene3d');if(!host||initialized)return;if(!window.THREE){host.innerHTML='<div class="scene3d-fallback">無法載入 Three.js。請確認網路連線後重新整理；下方文字版格位索引仍可使用。</div>';return;}initialized=true;cameraTarget=new THREE.Vector3(0,.35,0);scene=new THREE.Scene();scene.background=new THREE.Color(0x9bb5df);scene.fog=new THREE.Fog(0x9bb5df,26,54);camera=new THREE.PerspectiveCamera(39,1,.1,100);camera.position.set(12.8,13.5,17.8);camera.lookAt(0,.35,0);try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}catch(err){initialized=false;host.innerHTML='<div class="scene3d-fallback">目前瀏覽器環境無法啟用 WebGL 3D 顯示。請使用支援硬體加速的 Chrome；下方文字版格位索引仍可使用。</div>';return;}renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;host.appendChild(renderer.domElement);root=new THREE.Group();scene.add(root);scene.add(new THREE.HemisphereLight(0xe7e2ff,0x47604d,2.25));sunLight=new THREE.DirectionalLight(0xffe1aa,2.65);sunLight.position.set(-7,15,8);sunLight.castShadow=true;sunLight.shadow.mapSize.set(1536,1536);sunLight.shadow.camera.left=-13;sunLight.shadow.camera.right=13;sunLight.shadow.camera.top=13;sunLight.shadow.camera.bottom=-13;sunLight.shadow.bias=-0.00025;scene.add(sunLight);scene.add(new THREE.AmbientLight(0xffffff,.28));const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x527c62));ground.rotation.x=-Math.PI/2;ground.position.y=-.38;ground.receiveShadow=true;scene.add(ground);createBoard();playersGroup=new THREE.Group();root.add(playersGroup);createDice();createBossFoot();resize();if(window.ResizeObserver){new ResizeObserver(resize).observe(host);}else window.addEventListener('resize',resize);draw();}
  window.SDGScene3D={init,updatePlayers,resize,animatePlayerMove,rollDice,playKick,focusPlayer,overviewCamera,playIntro,playEndCamera,markTile,clearTileMarker};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
