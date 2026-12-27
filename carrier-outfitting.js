/* What stands on the carriers' decks: aircraft parked along both edges, tractors, carts and crew, signal flags. Model coordinates are metres, +Z bow, +X port.
 * Build 335: the equipment is Instinct's (assets/ships/deck-equipment.glb), the aircraft are light folded versions of the game's own models
 * (assets/ships/deck-aircraft.glb, scripts/build-deck-aircraft.cjs). All three wheels stand on the deck: folded types along the edge, nose to the bow, the
 * Zeros slanted, nose inwards. The take-off lane stays free (|X| < 8 Enterprise, < 7.7 Kaga), the landing area aft holds no aircraft at all.
 * Build 336: the wide types (Avenger 8.26 m, Kate 7.76 m, Val 7.2 m half span) need more room than that. For them the port row is left out and they take off
 * SHIFT metres to port of the centre line, so every wing tip passes the parked aircraft with more than a metre to spare.
 * Everything here is for the eye only (shipVisualOnly): the solid deck does not change. */
(function(root){
  'use strict';
  const FILES={equipment:'assets/ships/deck-equipment.glb?v=335',aircraft:'assets/ships/deck-aircraft.glb?v=335'};
  const FULL=130,EQUIPMENT=700,FLAGS=1600;   // metres from the camera: full aircraft and equipment, simple equipment, flags

  // Aircraft: [type, z of the main axle, heading, x] per side; heading in degrees from the bow towards the centre line. Without x the outermost wheel
  // stands MARGIN inside the edge of the deck.
  // Equipment: [name, x, z, degrees about Y] per work area. pole: where the flags hang under the yard, foot: height of the bridge roof below it.
  const LAYOUT={
    enterprise:{deck:16.85,edge:13.1,pole:[-11.55,36.85,15.78],foot:29.6,flags:[[0x9d3d36,0xe3d8b0],[0x405f77,0xc4a552],[0xc4a552,0x36495b]],
      port:[['avenger',-7.5],['avenger',5.7],['avenger',25],['corsair',36],['corsair',46.6],['avenger',60.6],['corsair',75],['corsair',85.6],['corsair',96.2],['corsair',106.8],['corsair',117.4]],
      starboard:[['corsair',37.8],['corsair',48.4],['corsair',59.0],['corsair',69.6],['corsair',80.2],['corsair',90.8],['corsair',101.4],['corsair',112.0]],
      areas:[
        [['schlepper_usn',12,-93.2,0],['karren_kurz_beladen',12.05,-95.9,0],['crew_usn_einweiser',12.1,-90.6,-40],['stahlfass_rot',12.6,-97.9,0],['stahlfass_blaugrau',12.6,-98.6,40],['feuerloescher',12.05,-98.2,0],['holzkiste_gross',12.2,-102.2,8],['taurolle',12.2,-104,0]],
        [['karren_lang_beladen',-12.1,-92,180],['karren_lang_leer',-12.1,-95.6,180],['torpedoattrappe',-12.6,-88.4,0],['torpedoattrappe',-12.1,-88.4,0],['holzkiste_klein',-12.3,-85.8,20],['crew_usn_knieend',-12,-98.4,180]],
        [['schlepper_usn',12,-21.5,0],['karren_kurz_beladen',12.05,-24.2,0],['crew_usn_einweiser',12.18,-18.7,-30],['crew_usn_knieend',12.15,-25.95,20],['stahlfass_blaugrau',12.5,-27.35,0],['feuerloescher',12.52,-27.92,0],['holzkiste_klein',12.3,-28.74,15],['radkeile',12.22,-19.73,0],['taurolle',12.2,-29.72,0]],
        [['schlepper_usn',-12,-30,180],['karren_kurz_leer',-12,-27.3,180],['bombenattrappe',-12.6,-33,0],['bombenattrappe',-12.1,-33,0],['bombenattrappe',-11.6,-33,0],['stahlfass_blaugrau',-12.5,-35.2,0],['stahlfass_blaugrau',-12.5,-35.9,70],['stahlfass_rot',-11.85,-35.5,0],['crew_usn_knieend',-12,-24.4,180]],
        [['taurolle',12.2,-61.2,0],['holzkiste_gross',12.2,-59.7,10],['holzkiste_klein',12.3,-58.2,-12],['feuerloescher',12.7,-57.2,0],['karren_lang_beladen',12.1,-55,0],['crew_usn_einweiser',12,-52,-60]]
      ]},
    kaga:{deck:21.2,edge:15.24,pole:[-11.95,32.6,47.1],foot:27.4,flags:[[0xc7c1a2,0xa43d34],[0x3d586b,0xd2bc72],[0x96362e,0xe0d4ac]],
      port:[['zero',-20,70],['zero',-9.4,70],['zero',1.2,70],['kate',23.8,0,12],['zero',46,70],['zero',56.6,70],['kate',75.4,0,12],['zero',89,70],['zero',99.6,70],['zero',110.2,70]],
      starboard:[['kate',-21.3,0,12],['zero',4.2,70],['zero',14.8,70],['zero',25.2,70],['kate',38.4,0,12],['kate',75,0,12],['kate',85.6,0,12],['zero',94,70],['zero',104.6,70],['zero',115.2,70]],
      areas:[
        [['schlepper_ijn',13.2,-95,6],['karren_lang_beladen',13.55,-98.25,10],['crew_ijn_einweiser',13.4,-92.9,-20],['stahlfass_rot',14.4,-90.4,0],['stahlfass_blaugrau',14.4,-89.7,30],['feuerloescher',14.4,-91.1,0],['holzkiste_gross',13.8,-104.8,20]],
        [['schlepper_ijn',13.1,36,6],['karren_lang_beladen',13.45,32.75,10],['crew_ijn_einweiser',13.3,37.98,-20],['crew_ijn_deckhand',11.77,34.3,31],['stahlfass_rot',14.45,29.35,0],['stahlfass_blaugrau',14.43,28.52,0],['feuerloescher',14.53,30.3,0],['holzkiste_gross',13.25,28.44,22],['zurrklampe',14.67,35.35,0],['radkeile',14.16,37.92,0]],
        [['schlepper_ijn',-13.3,-55.3,180],['karren_kurz_beladen',-13.3,-52.6,180],['karren_kurz_beladen',-13.3,-50.2,180],['bombenattrappe',-14.4,-47.6,0],['bombenattrappe',-13.9,-47.6,0],['bombenattrappe',-13.4,-47.6,0],['crew_ijn_deckhand',-12.1,-51.6,-90]],
        [['karren_lang_leer',-13.3,-37.6,180],['torpedoattrappe',-13.1,-33.6,0],['torpedoattrappe',-13.65,-33.6,0],['holzkiste_klein',-14.2,-31,20],['taurolle',-13.4,-40.6,0]]
      ]}
  };
  const MARGIN=.15;
  // Half spans of the player's types; over WIDE metres: starboard row only, take-off SHIFT metres to port.
  const HALF={avenger:8.26,sbd:6.33,corsair:6.25,zero:5.5,val:7.2,kate:7.76},WIDE=7,SHIFT=1.6;
  const wide=kind=>(HALF[kind]||0)>WIDE;

  /* Where every parked aircraft stands: x and z of the main axle, side (+1 port), turn about Y, all in ship coordinates. */
  function parking(kind,measures){
    const s=LAYOUT[kind],spots=[];
    for(const [side,list] of [[1,s.port],[-1,s.starboard]])for(const [type,z,degrees=0,at] of list){
      const m=measures[type],h=degrees*Math.PI/180,out=Math.max(m.track*Math.cos(h),-m.tail*Math.sin(h));
      spots.push({type,side,z,turn:-side*h,x:side*(at??s.edge-MARGIN-out),...m});
    }
    return spots;
  }

  function create(THREE,{load}={}){
    const std=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.12});
    const cloth=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide});
    const box=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,8);
    const parts=new WeakMap(),templates=new Map();
    const point=new THREE.Vector3(),position=new THREE.Vector3(),scale=new THREE.Vector3(),eye=new THREE.Vector3();
    const rotation=new THREE.Quaternion(),matrix=new THREE.Matrix4(),normalMatrix=new THREE.Matrix3();
    const euler=new THREE.Euler(),up=new THREE.Vector3(0,1,0),direction=new THREE.Vector3();
    const color=value=>new THREE.Color(value).convertSRGBToLinear();
    const steel=0x505c61;
    let kit=null,loading=null;

    function batch(){
      const positions=[],normals=[],colors=[];
      const normal=new THREE.Vector3();
      function add(shape,paint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
        position.set(x,y,z);scale.set(sx,sy,sz);rotation.setFromEuler(euler.set(rx,ry,rz));
        append(shape,paint);
      }
      function append(shape,paint){
        const attributes=shape.attributes,index=shape.index,tint=color(paint);
        matrix.compose(position,rotation,scale);normalMatrix.getNormalMatrix(matrix);
        for(let i=0;i<(index?.count??attributes.position.count);i++){
          const k=index?index.getX(i):i;
          point.fromBufferAttribute(attributes.position,k).applyMatrix4(matrix);
          normal.fromBufferAttribute(attributes.normal,k).applyNormalMatrix(normalMatrix);
          positions.push(point.x,point.y,point.z);normals.push(normal.x,normal.y,normal.z);colors.push(tint.r,tint.g,tint.b);
        }
      }
      function beam(paint,a,b,r){
        direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
        scale.set(r,direction.length(),r);rotation.setFromUnitVectors(up,direction.normalize());
        position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
        append(cylinder,paint);
      }
      function finish(){
        const geometry=new THREE.BufferGeometry();
        geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
        geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
        geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        geometry.computeBoundingSphere();
        return geometry;
      }
      return {add,beam,finish};
    }

    /* Both files once, for every ship. Without them the decks stay as delivered. */
    function ready(){
      if(!loading)loading=load?Promise.all(Object.values(FILES).map(load)).then(use):Promise.reject(Error('no loader'));
      return loading;
    }
    function use([equipment,aircraft]){
      const shapes=scene=>{const all={};scene.traverse(o=>{if(o.isMesh)all[o.name]={mesh:o,...o.userData};});return all;};
      kit={equipment:shapes(equipment),aircraft:shapes(aircraft)};
      kit.paint=Object.values(kit.equipment)[0].mesh.material;kit.skin=Object.values(kit.aircraft)[0].mesh.material;
      kit.paint.vertexColors=true;
      return kit;
    }
    const units={Int8Array:127,Uint8Array:255,Uint16Array:65535};
    const value=(a,i,c)=>(c===0?a.getX(i):c===1?a.getY(i):a.getZ(i))/(a.normalized?units[(a.data||a).array.constructor.name]:1);

    /* One work area as one mesh: every item turned into its place, colours and paint kept. */
    function merge(items,suffix,floor){
      const data={position:[],normal:[],uv:[],color:[]},index=[];
      for(const [name,x,z,degrees] of items){
        const geometry=(kit.equipment[name+suffix]||kit.equipment[name]).mesh.geometry,at=geometry.attributes,base=data.position.length/3,a=degrees*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
        for(let i=0;i<at.position.count;i++){
          const px=value(at.position,i,0),pz=value(at.position,i,2),nx=value(at.normal,i,0),nz=value(at.normal,i,2);
          data.position.push(x+c*px+s*pz,floor+value(at.position,i,1),z-s*px+c*pz);
          data.normal.push(c*nx+s*nz,value(at.normal,i,1),c*nz-s*nx);
          data.uv.push(value(at.uv,i,0),value(at.uv,i,1));
          for(let k=0;k<3;k++)data.color.push(value(at.color,i,k));
        }
        for(let i=0;i<geometry.index.count;i++)index.push(base+geometry.index.getX(i));
      }
      const g=new THREE.BufferGeometry();
      for(const k in data)g.setAttribute(k,new THREE.Float32BufferAttribute(data[k],k==='uv'?2:3));
      g.setIndex(index);g.computeBoundingSphere();return g;
    }

    function build(kind){
      const s=LAYOUT[kind],D=s.deck,spots=parking(kind,kit.aircraft);
      const chocks=[];
      for(const p of spots)for(const w of [-1,1])chocks.push(['radkeile',p.x+w*p.track*Math.cos(p.turn),p.z-w*p.track*Math.sin(p.turn),p.turn*180/Math.PI]);
      const areas=s.areas.map(items=>({near:merge(items,'',D),far:merge(items,'_Far',D)}));
      for(const side of [1,-1]){const own=chocks.filter(c=>c[1]*side>0);areas.push({near:merge(own,'',D),far:null,port:side>0});}
      const aircraft=[...new Set(spots.map(p=>p.type))].map(type=>{
        const places=spots.filter(p=>p.type===type).map(p=>({port:p.side>0,at:new THREE.Vector3(p.x,D+1.5,p.z),
          matrix:new THREE.Matrix4().makeRotationY(p.turn).setPosition(p.x,D,p.z)}));
        // instances are culled with the whole ship, not with the one aircraft at the origin
        const forms=['','_Far'].map(suffix=>{const g=kit.aircraft[type+suffix].mesh.geometry.clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,D,40),100);return g;});
        return {type,places,forms};
      });
      return {areas,aircraft,cart:merge([['karren_kurz_beladen',0,0,0]],'',0)};
    }

    function flags(spec){
      const samples=[],vertices=[],colors=[];
      const segments=6;
      spec.flags.forEach((paints,i)=>{
        const height=.70,length=1.65,y=spec.pole[1]-.23-i*1.06;
        function vertex(j,top,paint){
          const u=j/segments;
          samples.push({u,x:spec.pole[0],y:y-(top?0:height*(1-u*.40)),z:spec.pole[2]-.58-u*length});
          vertices.push(0,0,0);colors.push(paint.r,paint.g,paint.b);
        }
        for(let j=0;j<segments;j++){
          const paint=color(paints[Math.floor(j/3)]);
          vertex(j,true,paint);vertex(j,false,paint);vertex(j+1,false,paint);
          vertex(j,true,paint);vertex(j+1,false,paint);vertex(j+1,true,paint);
        }
      });
      const geometry=new THREE.BufferGeometry(),attribute=new THREE.Float32BufferAttribute(vertices,3);
      attribute.setUsage(THREE.DynamicDrawUsage);geometry.setAttribute('position',attribute);
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(...spec.pole),5);
      return {geometry,samples,time:-1};
    }

    function wave(flag,t){
      const step=Math.floor(t*30);
      if(step===flag.time)return;
      flag.time=step;
      const p=flag.geometry.attributes.position;
      flag.samples.forEach(({x,y,z,u},i)=>p.setXYZ(i,x+u*.32*Math.sin(u*8-t*7),y+u*.13*Math.cos(u*7-t*6),z));
      p.needsUpdate=true;flag.geometry.computeVertexNormals();
    }

    function plain(mesh,shadow){
      mesh.userData.shipVisualOnly=true;mesh.userData.shipLoose=true;   // neither solid nor a skin for damage marks
      mesh.castShadow=shadow;mesh.receiveShadow=mesh.material!==cloth;return mesh;
    }
    function install(ship,model,kind){
      const spec=LAYOUT[kind];
      if(!templates.has(kind)){
        const flag=flags(spec),rope=batch(),[x,y,z]=spec.pole;wave(flag,0);
        rope.beam(steel,[x,y,z-.58],[x,spec.foot,z-.58],.025);
        templates.set(kind,{halyard:rope.finish(),flag});
      }
      const template=templates.get(kind),group=new THREE.Group();group.name='carrier-outfitting';
      for(const [name,geometry,material] of [['carrier-flag-halyard',template.halyard,std],['carrier-signal-flags',template.flag.geometry,cloth]]){
        const mesh=plain(new THREE.Mesh(geometry,material),false);mesh.name=name;group.add(mesh);
      }
      model.add(group);parts.set(ship,{group,flag:template.flag,template,kind,deck:spec.deck,filled:false});
      ready().catch(error=>{if(!root.outfittingWarned)console.warn('Deck equipment unavailable:',error.message);root.outfittingWarned=true;});
    }
    /* As soon as the two files are there. */
    function fill(data){
      data.filled=true;
      const t=data.template;t.deck??=build(data.kind);
      const add=(name,mesh,shadow=true)=>{mesh.name=name;data.group.add(plain(mesh,shadow));return mesh;};
      data.areas=t.deck.areas.map((a,i)=>({port:a.port,centre:a.near.boundingSphere.center,near:add('carrier-deck-equipment-'+i,new THREE.Mesh(a.near,kit.paint)),far:a.far?add('carrier-deck-equipment-far-'+i,new THREE.Mesh(a.far,kit.paint),false):null}));
      data.cart=add('carrier-service-cart',new THREE.Mesh(t.deck.cart,kit.paint));data.cart.visible=false;
      data.aircraft=t.deck.aircraft.map(({type,places,forms})=>({places,state:'',forms:forms.map((g,i)=>add('carrier-parked-'+type+(i?'-far':''),new THREE.InstancedMesh(g,kit.skin,places.length)))}));
    }

    /* kind: the type taking off from this deck (own carrier only). */
    function update(ship,cameraPosition,time,crew,kind){
      if(!ship?.visible)return;
      const data=parts.get(ship);
      if(!data)return;
      if(kit&&!data.filled)fill(data);
      const distance=ship.position.distanceTo(cameraPosition);
      const near=distance<FLAGS;for(const o of data.group.children)if(o.material===cloth||o.geometry===data.template.halyard)o.visible=near;
      if(near)wave(data.flag,time);
      if(!data.filled)return;
      // The camera in ship coordinates (the ship may turn and roll).
      data.group.updateWorldMatrix(true,false);eye.copy(cameraPosition).applyMatrix4(matrix.copy(data.group.matrixWorld).invert());
      const clear=wide(kind);
      for(const a of data.areas){const d=eye.distanceTo(a.centre);a.near.visible=d<FULL&&!(a.port&&clear);if(a.far)a.far.visible=d>=FULL&&d<EQUIPMENT;}
      for(const set of data.aircraft){
        let state='';for(const p of set.places)state+=clear&&p.port?'-':eye.distanceToSquared(p.at)<FULL*FULL?'n':'f';
        if(state!==set.state){
          set.state=state;
          set.forms.forEach((mesh,i)=>{let n=0;set.places.forEach((p,k)=>{if(state[k]==='nf'[i])mesh.setMatrixAt(n++,p.matrix);});mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true;});
        }
      }
      data.cart.visible=!!crew&&distance<EQUIPMENT;
      if(data.cart.visible){
        // Player carriers point along +world X. The deck hand walks behind the cart and holds its drawbar.
        data.cart.position.set(-crew.z,data.deck,crew.x+Math.sin(crew.heading)*1.5);
        data.cart.rotation.y=crew.heading+Math.PI/2;
      }
    }

    return {install,update,ready,use};
  }
  root.CarrierOutfitting={create,parking,wide,HALF,SHIFT,LAYOUT,FILES};
  if(typeof module==='object'&&module.exports)module.exports=root.CarrierOutfitting;
})(typeof window==='undefined'?globalThis:window);
